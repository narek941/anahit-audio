#!/usr/bin/env python3
"""
Universal Audio Story Pipeline
Works for any story — Anahit, new series, whatever comes next.

Usage:
  python3 story_pipeline.py --story-dir ./anahit --episode 1
  python3 story_pipeline.py --story-dir ./my_new_story --episode 1
  python3 story_pipeline.py --story-dir ./anahit --list-voices

Each story lives in its own folder:
  my_story/
    config.py        ← VOICE_IDS, VOICE_SETTINGS, EPISODES (you write this)
    ep01/music.mp3   ← Suno music for episode 1 (you drop this in)
    ep02/music.mp3
    ...
"""

import os
import sys
import re
import shutil
import argparse
import subprocess
import importlib.util
from pathlib import Path

try:
    import requests
except ImportError:
    print("❌  pip3 install requests --break-system-packages")
    sys.exit(1)

# ══════════════════════════════════════════════════════════════════════════════
#  CONFIGURATION  (loaded from story config.py at runtime)
# ══════════════════════════════════════════════════════════════════════════════

def _load_api_key():
    """Read ELEVENLABS_API_KEY from the environment, or from a .env file
    in the Anahit-Audio folder (never hard-code it in this script)."""
    key = os.environ.get("ELEVENLABS_API_KEY")
    if key:
        return key.strip()
    for env_file in (Path(__file__).resolve().parent / ".env",
                     Path(__file__).resolve().parent.parent / ".env"):
        if env_file.exists():
            for line in env_file.read_text().splitlines():
                if line.strip().startswith("ELEVENLABS_API_KEY="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
    print("❌  ELEVENLABS_API_KEY is not set.")
    print("    Add it to Anahit-Audio/.env as  ELEVENLABS_API_KEY=sk_...  or export it.")
    sys.exit(1)


ELEVENLABS_API_KEY = _load_api_key()
ELEVENLABS_BASE    = "https://api.elevenlabs.io/v1"
MODEL_ID           = "eleven_v3"


def load_story_config(story_dir: Path):
    """Import VOICE_IDS, VOICE_SETTINGS, EPISODES from story_dir/config.py."""
    config_path = story_dir / "config.py"
    if not config_path.exists():
        print(f"❌  No config.py found in {story_dir}")
        print(f"    Copy story_template/config.py there and fill it in.")
        sys.exit(1)
    spec = importlib.util.spec_from_file_location("story_config", config_path)
    mod  = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


# ══════════════════════════════════════════════════════════════════════════════
#  HELPERS
# ══════════════════════════════════════════════════════════════════════════════

def el_headers():
    return {"xi-api-key": ELEVENLABS_API_KEY, "Content-Type": "application/json"}


def list_voices():
    r = requests.get(f"{ELEVENLABS_BASE}/voices", headers={"xi-api-key": ELEVENLABS_API_KEY})
    r.raise_for_status()
    voices = r.json()["voices"]
    print(f"\n{'─'*80}")
    print(f"  {'Voice ID':<36}  {'Name':<22}  Labels")
    for v in sorted(voices, key=lambda x: x["name"]):
        labels = ", ".join(f"{k}={val}" for k, val in v.get("labels", {}).items())
        print(f"  {v['voice_id']:<36}  {v['name']:<22}  {labels}")
    print(f"{'─'*80}\n")


def split_sentences(text):
    parts = re.split(r'(?<=[։\.!\?])\s+', text.strip())
    result = []
    for part in parts:
        if len(part) > 200:
            result.extend(re.split(r',\s+', part))
        else:
            result.append(part)
    return [p.strip() for p in result if p.strip()]


def generate_voice_line(character, text, out_path, voice_ids, voice_settings):
    voice_id  = voice_ids[character]
    settings  = voice_settings.get(character, {"stability": 0.50, "similarity_boost": 0.88})
    sentences = split_sentences(text)
    tmp_dir   = out_path.parent / f"_tmp_{out_path.stem}"
    tmp_dir.mkdir(exist_ok=True)

    part_files = []
    for i, sentence in enumerate(sentences):
        part_path = tmp_dir / f"part_{i:02d}.mp3"
        if part_path.exists():
            part_files.append(str(part_path))
            continue
        r = requests.post(
            f"{ELEVENLABS_BASE}/text-to-speech/{voice_id}",
            headers=el_headers(),
            json={"text": sentence, "model_id": MODEL_ID, "voice_settings": settings},
            stream=True,
        )
        r.raise_for_status()
        with open(part_path, "wb") as f:
            for chunk in r.iter_content(chunk_size=4096):
                f.write(chunk)
        part_files.append(str(part_path))

    if len(part_files) == 1:
        shutil.copy(part_files[0], out_path)
    else:
        concat_txt = tmp_dir / "concat.txt"
        with open(concat_txt, "w") as f:
            for p in part_files:
                f.write(f"file '{p}'\n")
        run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(concat_txt),
                    "-c", "copy", str(out_path)], "concat sentences")

    duration = get_duration(out_path)
    print(f"    ✅  [{character:10}] {out_path.name}  ({len(sentences)} parts, {duration:.1f}s)")
    return duration


def generate_sfx(description, out_path, duration_sec=5):
    r = requests.post(
        f"{ELEVENLABS_BASE}/sound-generation",
        headers=el_headers(),
        json={
            "text": description,
            "duration_seconds": min(duration_sec, 30),
            "prompt_influence": 0.4,
        },
    )
    r.raise_for_status()
    with open(out_path, "wb") as f:
        f.write(r.content)
    duration = get_duration(out_path)
    print(f"    🔊  {out_path.stem}  ({duration:.1f}s)")
    return duration


def apply_reverb(in_path, out_path):
    run_ffmpeg(
        ["-i", str(in_path),
         "-af", "aecho=0.8:0.7:60|120:0.4|0.3",
         str(out_path)],
        "reverb"
    )


# Suno songs are mastered much louder than ElevenLabs TTS output. Without this,
# every music_insert / outro song jumps up in volume compared to the narration.
DIALOGUE_TARGET_LUFS = -18.0


def normalize_loudness(in_path, out_path, target_lufs=DIALOGUE_TARGET_LUFS):
    run_ffmpeg(
        ["-i", str(in_path),
         "-af", f"loudnorm=I={target_lufs}:TP=-1.5:LRA=11",
         "-ar", "44100", "-b:a", "192k",
         str(out_path)],
        "loudness normalize"
    )


def make_silence(duration_sec, out_path):
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error",
         "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
         "-t", str(duration_sec), "-q:a", "9", "-acodec", "libmp3lame", str(out_path)],
        check=True,
    )


def get_duration(path):
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True,
    )
    return float(r.stdout.strip())


def run_ffmpeg(args, label="ffmpeg"):
    result = subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error"] + args,
        capture_output=True,
    )
    if result.returncode != 0:
        print(f"\n❌  {label} failed:\n{result.stderr.decode()}")
        sys.exit(1)


# ══════════════════════════════════════════════════════════════════════════════
#  MAIN PIPELINE
# ══════════════════════════════════════════════════════════════════════════════

def run_episode(ep_number, story_dir: Path, config):
    episodes      = config.EPISODES
    voice_ids     = config.VOICE_IDS
    voice_settings = config.VOICE_SETTINGS
    story_name    = getattr(config, "STORY_NAME", story_dir.name)

    ep = episodes.get(ep_number)
    if not ep:
        print(f"❌  Episode {ep_number} not found in config.py")
        sys.exit(1)

    ep_dir    = story_dir / f"ep{ep_number:02d}"
    lines_dir = ep_dir / "lines"
    lines_dir.mkdir(parents=True, exist_ok=True)

    music_intro_sec = ep.get("music_intro_sec", 4)
    music_vol       = ep.get("music_volume", 0.12)

    print(f"\n{'═'*62}")
    print(f"  🎙️  {story_name} — Episode {ep_number}: {ep.get('title_hy', ep.get('title_en', ''))}")
    print(f"  📁  {ep_dir}")
    print(f"{'═'*62}\n")

    # ── Step 1: Voice lines ───────────────────────────────────────────────────
    print("  Step 1 / 4 — Generating voice lines\n")
    audio_parts     = []
    line_timestamps = {}
    current_time    = music_intro_sec

    if music_intro_sec > 0:
        intro_sil = lines_dir / "intro_silence.mp3"
        make_silence(music_intro_sec, intro_sil)
        audio_parts.append(str(intro_sil))

    for i, line in enumerate(ep["voice_lines"]):
        line_timestamps[i] = current_time

        if line.get("type") == "music_break":
            dur   = line.get("duration_sec", 5)
            label = line.get("label", "music break")
            sil   = lines_dir / f"break_{i:03d}.mp3"
            make_silence(dur, sil)
            audio_parts.append(str(sil))
            current_time += dur
            print(f"    🎵  [{label}]  {dur}s music-only break")
            continue

        if line.get("type") == "music_insert":
            filename    = line.get("filename", f"song_insert_{i:03d}.mp3")
            insert_path = ep_dir / filename
            label       = line.get("label", filename)
            if not insert_path.exists():
                print(f"\n  ⏸️  Waiting for song insert: {filename}")
                print(f"      Drop it into: {ep_dir}")
                input("  Press Enter when the file is ready...")
                if not insert_path.exists():
                    print(f"  ⚠️   {filename} still not found — skipping.")
                    continue
            norm_path = ep_dir / f"_norm_{filename}"
            if not norm_path.exists():
                normalize_loudness(insert_path, norm_path)
            dur = get_duration(norm_path)
            audio_parts.append(str(norm_path))
            current_time += dur
            print(f"    🎼  [{label}]  {dur:.1f}s inserted from {filename} (loudness-matched to dialogue)")
            continue

        char       = line["character"]
        pause      = line.get("pause_after", 1.0)
        voice_file = lines_dir / f"line_{i:03d}_{char.lower()}.mp3"

        if not voice_file.exists():
            duration = generate_voice_line(char, line["text"], voice_file, voice_ids, voice_settings)
        else:
            duration = get_duration(voice_file)
            print(f"    ⏭️  [{char:10}] {voice_file.name} already exists ({duration:.1f}s)")

        if line.get("reverb"):
            reverb_file = voice_file.with_stem(voice_file.stem + "_reverb")
            if not reverb_file.exists():
                apply_reverb(voice_file, reverb_file)
            voice_file = reverb_file

        current_time += duration
        audio_parts.append(str(voice_file))
        if pause > 0:
            sil = lines_dir / f"sil_{i:03d}.mp3"
            make_silence(pause, sil)
            audio_parts.append(str(sil))
            current_time += pause

    # ── Step 2: SFX ──────────────────────────────────────────────────────────
    sfx_list = ep.get("sfx", [])
    if sfx_list:
        print(f"\n  Step 2 / 4 — Generating SFX\n")
        for sfx in sfx_list:
            sfx_path = lines_dir / f"sfx_{sfx['name']}.mp3"
            if sfx_path.exists():
                print(f"    ⏭️  {sfx['name']} already exists — skipping")
            else:
                generate_sfx(sfx["description"], sfx_path, sfx.get("duration_sec", 5))
            after_line = sfx.get("start_after_line", 0)
            offset     = sfx.get("start_offset_sec", 0)
            sfx["abs_time_sec"] = max(0.0, line_timestamps.get(after_line, 0) + offset)
            sfx["path"]         = str(sfx_path)
    else:
        print(f"\n  Step 2 / 4 — No SFX for this episode\n")

    # ── Step 3: Assemble voice track ─────────────────────────────────────────
    print(f"\n  Step 3 / 4 — Assembling voice track")
    concat_txt = ep_dir / "concat.txt"
    voices_mp3 = ep_dir / "voices.mp3"
    with open(concat_txt, "w") as f:
        for p in audio_parts:
            f.write(f"file '{p}'\n")
    run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(concat_txt),
                "-c", "copy", str(voices_mp3)], "concat voices")

    story_duration = get_duration(voices_mp3)
    mins, secs = int(story_duration // 60), int(story_duration % 60)
    print(f"    ✅  Voice track ready — {mins}:{secs:02d}\n")

    # ── Step 4: Music + final mix ─────────────────────────────────────────────
    print(f"  Step 4 / 4 — Final mix")
    music_src    = ep_dir / "music.mp3"
    music_looped = ep_dir / "music_looped.mp3"
    title_en     = ep.get("title_en", f"Episode_{ep_number:02d}")
    final_mp3    = ep_dir / f"{ep_number:02d}_{story_name}_{title_en}.mp3"

    if not music_src.exists():
        print(f"\n  ⏸️  music.mp3 not found.")
        print(f"  📋  Suno prompt:\n      {ep.get('music_prompt', '(no prompt defined)')}\n")
        print(f"  👉  Generate in Suno → download → save as:")
        print(f"      {music_src}\n")
        input("  Press Enter when music.mp3 is ready...")
        if not music_src.exists():
            print(f"\n  ❌  music.mp3 not found. Exiting.")
            sys.exit(1)

    music_duration = get_duration(music_src)
    loop_txt       = ep_dir / "music_loop.txt"
    loops          = max(1, int(story_duration / music_duration) + 2)
    with open(loop_txt, "w") as f:
        for _ in range(loops):
            f.write(f"file '{music_src}'\n")
    run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(loop_txt),
                "-t", str(story_duration + 5),
                "-ar", "44100", "-ac", "2", "-b:a", "192k",
                str(music_looped)], "loop music")

    # amix volume fix: pre-multiply all inputs by n_total so amix /N cancels out
    fade_start    = max(0, story_duration - 4)
    n_total       = 2 + len(sfx_list)
    ffmpeg_inputs = ["-i", str(voices_mp3), "-i", str(music_looped)]
    filter_parts  = []

    filter_parts.append(f"[0:a]volume={n_total}[voice_norm]")
    filter_parts.append(
        f"[1:a]volume={music_vol * n_total:.4f},"
        f"afade=t=out:st={fade_start:.1f}:d=4[bg]"
    )
    mix_labels = ["[voice_norm]", "[bg]"]

    for j, sfx in enumerate(sfx_list):
        idx      = j + 2
        label    = f"[sfx{j}]"
        delay_ms = int(sfx["abs_time_sec"] * 1000)
        vol      = sfx.get("volume", 0.4) * n_total
        filter_parts.append(
            f"[{idx}:a]volume={vol:.4f},adelay={delay_ms}|{delay_ms}{label}"
        )
        mix_labels.append(label)
        ffmpeg_inputs += ["-i", sfx["path"]]

    n = len(mix_labels)
    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={n}:duration=first:dropout_transition=0[out]"
    )
    run_ffmpeg(
        ffmpeg_inputs + [
            "-filter_complex", ";".join(filter_parts),
            "-map", "[out]",
            "-ar", "44100", "-b:a", "192k",
            str(final_mp3)
        ],
        "final mix"
    )

    # Optional outro song
    song_outro = ep_dir / "song_outro.mp3"
    if song_outro.exists():
        song_outro_norm = ep_dir / "_norm_song_outro.mp3"
        if not song_outro_norm.exists():
            normalize_loudness(song_outro, song_outro_norm)
        story_mp3  = ep_dir / "story_only.mp3"
        final_mp3.rename(story_mp3)
        outro_list = ep_dir / "outro_concat.txt"
        with open(outro_list, "w") as f:
            f.write(f"file '{story_mp3}'\n")
            f.write(f"file '{song_outro_norm}'\n")
        run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(outro_list),
                    "-ar", "44100", "-b:a", "192k", str(final_mp3)], "append outro")
        print(f"    🎵  Outro appended (loudness-matched to dialogue)")

    total_dur  = get_duration(final_mp3)
    size_mb    = final_mp3.stat().st_size / 1_000_000
    total_mins = int(total_dur // 60)
    total_secs = int(total_dur % 60)
    print(f"\n{'═'*62}")
    print(f"  🎉  DONE!")
    print(f"  📄  {final_mp3.name}")
    print(f"  ⏱️   {total_mins}:{total_secs:02d}  |  {size_mb:.1f} MB  |  192 kbps")
    print(f"  🔊  {len(sfx_list)} SFX mixed in")
    print(f"{'═'*62}\n")


# ══════════════════════════════════════════════════════════════════════════════
#  FULL VERSION  (every story's episodes concatenated into one continuous file)
# ══════════════════════════════════════════════════════════════════════════════

def build_full_version(story_dir: Path, config):
    episodes   = config.EPISODES
    story_name = getattr(config, "STORY_NAME", story_dir.name)
    gap_sec    = 2.0

    print(f"\n{'═'*62}")
    print(f"  🎬  Building full version — {story_name}")
    print(f"{'═'*62}\n")

    parts = []
    for n in sorted(episodes.keys()):
        ep      = episodes[n]
        ep_dir  = story_dir / f"ep{n:02d}"
        title_en = ep.get("title_en", f"Episode_{n:02d}")
        final_mp3 = ep_dir / f"{n:02d}_{story_name}_{title_en}.mp3"
        if not final_mp3.exists():
            print(f"  ❌  Episode {n} not generated yet: {final_mp3}")
            print(f"      Run:  python3 story_pipeline.py --story-dir {story_dir} --episode {n}")
            sys.exit(1)
        parts.append(final_mp3)
        print(f"    ✅  Episode {n}: {final_mp3.name}")

    gap_file = story_dir / "_full_gap_silence.mp3"
    make_silence(gap_sec, gap_file)

    concat_txt = story_dir / "_full_concat.txt"
    with open(concat_txt, "w") as f:
        for i, p in enumerate(parts):
            if i > 0:
                f.write(f"file '{gap_file}'\n")
            f.write(f"file '{p}'\n")

    full_mp3 = story_dir / f"{story_name}_FULL.mp3"
    run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(concat_txt),
                "-ar", "44100", "-b:a", "192k", str(full_mp3)], "build full version")

    total_dur  = get_duration(full_mp3)
    size_mb    = full_mp3.stat().st_size / 1_000_000
    total_mins = int(total_dur // 60)
    total_secs = int(total_dur % 60)
    print(f"\n{'═'*62}")
    print(f"  🎉  FULL VERSION DONE!")
    print(f"  📄  {full_mp3.name}")
    print(f"  ⏱️   {total_mins}:{total_secs:02d}  |  {size_mb:.1f} MB  |  192 kbps")
    print(f"  📚  {len(parts)} episodes concatenated ({gap_sec}s gap between each)")
    print(f"{'═'*62}\n")


# ══════════════════════════════════════════════════════════════════════════════
#  ENTRY POINT
# ══════════════════════════════════════════════════════════════════════════════

def main():
    parser = argparse.ArgumentParser(description="Universal Audio Story Pipeline")
    parser.add_argument("--story-dir", required=True,
                        help="Path to story folder containing config.py")
    parser.add_argument("--episode", type=int, default=1,
                        help="Episode number to generate")
    parser.add_argument("--full", action="store_true",
                        help="Concatenate all generated episodes into one <STORY_NAME>_FULL.mp3")
    parser.add_argument("--list-voices", action="store_true",
                        help="List all ElevenLabs voices and exit")
    args = parser.parse_args()

    story_dir = Path(args.story_dir).resolve()

    if args.list_voices:
        list_voices()
        return

    try:
        subprocess.run(["ffmpeg", "-version"], capture_output=True, check=True)
    except FileNotFoundError:
        print("❌  ffmpeg not found.  brew install ffmpeg\n")
        sys.exit(1)

    config = load_story_config(story_dir)

    if args.full:
        build_full_version(story_dir, config)
        return

    run_episode(args.episode, story_dir, config)


if __name__ == "__main__":
    main()
