# ══════════════════════════════════════════════════════════════════════════════
#  STORY CONFIG — fill this in for every new story
#  Then run:  python3 story_pipeline.py --story-dir ./YOUR_STORY_FOLDER --episode 1
# ══════════════════════════════════════════════════════════════════════════════

# Story display name used in output filenames
STORY_NAME = "MyStory"   # e.g. "Anahit", "Davit", "Tigran"


# ── VOICES ───────────────────────────────────────────────────────────────────
# Get voice IDs from ElevenLabs → Voice Library → click any voice → copy ID
# Or run:  python3 story_pipeline.py --story-dir . --list-voices
#
# HOW TO PICK VOICES (paste these into ElevenLabs voice search):
#
#   Narrator:  "warm, calm, storytelling male voice, gentle and wise, Armenian fairy tale"
#   Hero:      "young male voice, brave, emotional, Armenian accent, adventurous"
#   Heroine:   "young female voice, warm and intelligent, clear, Armenian fairy tale"
#   Villain:   "dark, menacing, older male, gravelly voice, villain"
#   Elder:     "older male, calm and wise, slow speech, mentor figure"

VOICE_IDS = {
    "Narrator": "PASTE_VOICE_ID_HERE",
    "Hero":     "PASTE_VOICE_ID_HERE",
    "Heroine":  "PASTE_VOICE_ID_HERE",
    "Villain":  "PASTE_VOICE_ID_HERE",
    "Elder":    "PASTE_VOICE_ID_HERE",
    # Add/rename any characters you need
}

# ── VOICE SETTINGS ───────────────────────────────────────────────────────────
# stability:        0.0–1.0  (higher = more consistent, lower = more expressive)
# similarity_boost: 0.0–1.0  (how closely it stays to the original voice)
# style:            0.0–1.0  (higher = more dramatic/stylised delivery)

VOICE_SETTINGS = {
    "Narrator": {"stability": 0.50, "similarity_boost": 0.90, "style": 0.40, "use_speaker_boost": True},
    "Hero":     {"stability": 0.50, "similarity_boost": 0.88, "style": 0.45, "use_speaker_boost": True},
    "Heroine":  {"stability": 0.50, "similarity_boost": 0.88, "style": 0.35, "use_speaker_boost": True},
    "Villain":  {"stability": 0.45, "similarity_boost": 0.88, "style": 0.55, "use_speaker_boost": True},
    "Elder":    {"stability": 0.65, "similarity_boost": 0.88, "style": 0.20, "use_speaker_boost": True},
}


# ── EPISODES ─────────────────────────────────────────────────────────────────
# Each episode is a dict keyed by episode number (integer).
#
# music_intro_sec   → seconds of music-only before first voice line
# music_volume      → background music level (0.0–1.0, usually 0.10–0.15)
# music_prompt      → shown when music.mp3 is missing (paste into Suno)
#
# sfx[]:
#   name              → short filename-safe label
#   description       → plain English description for ElevenLabs Sound Generation
#   duration_sec      → how long to generate (max 30)
#   start_after_line  → which voice_line index to base timing on (0 = first line)
#   start_offset_sec  → seconds AFTER that line starts to trigger SFX
#                       (negative = starts before, e.g. -20 = 20s before that line)
#   volume            → 0.0–1.0
#
# voice_lines[]:
#   character  → must match a key in VOICE_IDS
#   text       → what the character says (write in your story language)
#   pause_after → seconds of silence after this line
#   reverb     → True to apply cave/dungeon echo (optional)
#
#   Special types:
#   {"type": "music_break", "duration_sec": 10, "label": "chase scene"}
#       → silence in voice track so background music plays alone
#   {"type": "music_insert", "filename": "song.mp3", "label": "opening song"}
#       → splice in a manually provided MP3 (you drop the file in the ep folder)

EPISODES = {

    1: {
        "number": 1,
        "title_en": "The_Beginning",
        "title_hy": "Սկիզբ",            # or title in your language
        "music_intro_sec": 10,
        "music_volume": 0.12,
        "music_prompt": (
            # Paste this into Suno when generating music.mp3 for this episode.
            # Describe mood, instruments, tempo, no vocals.
            "Armenian folk adventure, light kanun and duduk, cheerful morning mood, "
            "no vocals, instrumental only, cinematic opening"
        ),
        "sfx": [
            # Example SFX entry — delete or replace with your own:
            {
                "name": "forest_birds",
                "description": "peaceful forest birds chirping at dawn, gentle nature ambience",
                "duration_sec": 10,
                "start_after_line": 0,   # triggers relative to line 0 (first line)
                "start_offset_sec": 5,   # 5 seconds into that line
                "volume": 0.35,
            },
        ],
        "voice_lines": [
            # Replace with your actual story lines:
            {
                "character": "Narrator",
                "text": "Once upon a time, in a land far away...",
                "pause_after": 2.0,
            },
            {
                "character": "Hero",
                "text": "I will find the treasure, no matter what!",
                "pause_after": 1.0,
            },
            # Add more lines...
        ],
    },

    2: {
        "number": 2,
        "title_en": "The_Challenge",
        "title_hy": "Մարտahrew",
        "music_intro_sec": 8,
        "music_volume": 0.12,
        "music_prompt": (
            "Armenian folk adventure, slightly more tense, mystery mood, "
            "no vocals, instrumental only"
        ),
        "sfx": [],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": "Episode 2 content goes here...",
                "pause_after": 2.0,
            },
        ],
    },

    # Add more episodes as needed...
}
