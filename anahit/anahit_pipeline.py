#!/usr/bin/env python3
"""
Anahit Audio Story Pipeline v2
Full production: voices + SFX (ElevenLabs) + background music (manual drop).

Drop these files into each episode folder before running:
  music.mp3   — Suno background track (required)

Usage:
  python3 anahit_pipeline.py --episode 1
  python3 anahit_pipeline.py --list-voices
"""

import os
import sys
import re
import shutil
import argparse
import subprocess
from pathlib import Path

try:
    import requests
except ImportError:
    print("❌  pip3 install requests --break-system-packages")
    sys.exit(1)

# ══════════════════════════════════════════════════════════════════════════════
#  CONFIGURATION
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

VOICE_IDS = {
    "Narrator": "ZgxJnM9hv3oIk9QIwkXK",
    "Vachagan": "eOslaqOK9wMAMnu33xAR",
    "Anahit":   "ufh1hQz0jNPiLTTBZ8Nq",
    "King":     "BBfN7Spa3cqLPH1xAS22",  # deep authoritative older male
    "Minister": "N585cRNFDoW9KLHQVbzK",  # middle-aged male / minor characters
    "Master":   "N585cRNFDoW9KLHQVbzK",  # warm elder artisan (shares voice, different settings)
    "Villain":  "M5E055lOUxMi0kJpGyE9",  # bad guys / antagonists
}

VOICE_SETTINGS = {
    "Narrator": {"stability": 0.50, "similarity_boost": 0.90, "style": 0.40, "use_speaker_boost": True},
    "Vachagan": {"stability": 0.50, "similarity_boost": 0.88, "style": 0.45, "use_speaker_boost": True},
    "Anahit":   {"stability": 0.50, "similarity_boost": 0.88, "style": 0.35, "use_speaker_boost": True},
    "King":     {"stability": 0.70, "similarity_boost": 0.90, "style": 0.30, "use_speaker_boost": True},
    "Minister": {"stability": 0.55, "similarity_boost": 0.88, "style": 0.45, "use_speaker_boost": True},
    "Master":   {"stability": 0.65, "similarity_boost": 0.88, "style": 0.10, "use_speaker_boost": True},
    "Villain":  {"stability": 0.45, "similarity_boost": 0.88, "style": 0.55, "use_speaker_boost": True},
}

OUTPUT_DIR = Path(__file__).parent
MODEL_ID   = "eleven_v3"

# ══════════════════════════════════════════════════════════════════════════════
#  EPISODE DATA
# ══════════════════════════════════════════════════════════════════════════════
# SFX placement:
#   start_after_line  → index of voice line after which timing starts (0-based)
#   start_offset_sec  → seconds after that line begins to place SFX
#   duration_sec      → how long to generate (max 30s)
#   volume            → 0.0–1.0 mix level

EPISODES = {

    1: {
        "number": 1,
        "title_en": "The_Secret_of_the_Spring",
        "title_hy": "Աղբյուրի Գաղտնիքը",
        "music_intro_sec": 4,       # seconds of music-only before first voice line
        "music_volume": 0.12,       # background music level throughout
        "music_prompt": (           # shown when music.mp3 is missing
            "Cinematic Armenian folk background music, cheerful and magical, "
            "light kanon plucking, bright string ensemble, morning forest atmosphere, "
            "playful flute, uplifting and warm, no duduk, no lyrics, instrumental only"
        ),
        "sfx": [
            {
                "name": "horse_galloping",
                "description": "distant horse galloping through a forest, rhythmic hoofbeats gradually fading",
                "duration_sec": 7,
                "start_after_line": 1,   # during second narrator paragraph (riding scene)
                "start_offset_sec": 8,
                "volume": 0.35,
            },
            {
                "name": "spring_water",
                "description": "clear gentle spring water bubbling over rocks, peaceful natural sound",
                "duration_sec": 12,
                "start_after_line": 1,   # near end of narrator line 1, when spring is heard
                "start_offset_sec": 36,
                "volume": 0.40,
            },
            {
                "name": "horse_snort",
                "description": "horse stopping abruptly, single snort and shuffling hooves",
                "duration_sec": 3,
                "start_after_line": 1,
                "start_offset_sec": 42,
                "volume": 0.50,
            },
            {
                "name": "wind_leaves",
                "description": "gentle wind rustling through forest leaves, soft summer breeze",
                "duration_sec": 6,
                "start_after_line": 4,   # after Anahit's first line
                "start_offset_sec": 0,
                "volume": 0.38,
            },
        ],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": (
                    "Լինում է, չի լինում, հեռու մի երկրում, որտեղ սպիտակափառ սարերը "
                    "համբուրում են կապույտ երկնքին, իսկ հովիտները ծածկված են գունավոր "
                    "գորգ հիշեցնող ծաղիկներով, ապրում էր մի արքայազն՝ Վաչագանը։ Նա "
                    "քաջ էր, բարի և սիրված բոլորի կողմից։ Սակայն Վաչագանի սիրտը մի "
                    "տեսակ տխուր էր։ Նա զգում էր, որ իր կյանքում մի կարևոր բան "
                    "պակասում է, մի գանձ, որը ոչ ոսկով կարելի է գնել, ոչ էլ "
                    "թագավորական գահով ստանալ։"
                ),
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": (
                    "Մի պայծառ առավոտ, երբ ցողը դեռ չէր իջել կանաչ խոտերի վրայից, "
                    "Վաչագանը հեծնեց իր արագավազ ձին ու ուղղվեց դեպի անտառի "
                    "խորքերը։ Նա երկար թափառեց, մինչև որ արևը բարձրացավ "
                    "երկնակամարի կենտրոնում։ Շոգն ու հոգնությունը սկսեցին նեղել "
                    "նրան։ Հանկարծ, թփերի հետևից նա լսեց մի կախարդական ձայն՝ ջրի "
                    "զուլալ կարկաչ։ Վաչագանը մոտեցավ աղբյուրին և կանգ առավ։ "
                    "Այնտեղ նա տեսավ մի աղջկա, որն այնքան գեղեցիկ էր ու պայծառ, "
                    "որ թվում էր, թե հենց ինքն է աղբյուրի ոգին։ Դա Անահիտն էր։"
                ),
                "pause_after": 2.0,
            },
            {
                "character": "Vachagan",
                "text": (
                    "Ո՜վ տեր Աստված... արդյո՞ք սա երազ է, թե՞ իրականություն։ "
                    "Ես երբեք այսպիսի լույս չեմ տեսել մարդու դեմքին։"
                ),
                "pause_after": 1.0,
            },
            {
                "character": "Vachagan",
                "text": (
                    "Բարի օր, չնաշխարհիկ օրիորդ։ Ես երկար ճանապարհ եմ անցել և "
                    "շատ ծարավ եմ։ Քո աղբյուրի ջուրը պարզ է ու սառնորակ, "
                    "կթույլատրե՞ս մի կում խմել։"
                ),
                "pause_after": 1.0,
            },
            {
                "character": "Anahit",
                "text": (
                    "Բարով ես եկել, ճամփորդ։ Աղբյուրը Աստծունն է, ջուրը՝ "
                    "բոլորինը։ Ահա՛, խմիր և զովացիր։"
                ),
                "pause_after": 2.0,
            },
            {
                "character": "Narrator",
                "text": (
                    "Վաչագանը խմեց։ Ջուրն ավելի քաղցր էր, քան երբևէ համտեսած "
                    "ցանկացած ջուր։ Նա հիացած նայեց Անահիտին։"
                ),
                "pause_after": 1.5,
            },
            {
                "character": "Vachagan",
                "text": (
                    "Օրիորդ, քո միտքն ավելի պարզ է թվում, քան այս ջուրը։ Դու "
                    "սովորական գյուղացի չես։ Ո՞վ ես դու և ի՞նչն է քեզ այդքան "
                    "ուժեղ դարձնում։"
                ),
                "pause_after": 1.0,
            },
            {
                "character": "Anahit",
                "text": (
                    "Ես Անահիտն եմ։ Հովվի դուստր եմ և արհեստավորի քույր։ Գիտես, "
                    "ճամփորդ, ես ջուրը տալիս եմ բոլորին, բայց սիրտս ու հարգանքս "
                    "միայն նրան, ով գիտի աշխատանքի արժեքը և ով իր ձեռքերով "
                    "կարողանում է բարիք ստեղծել։"
                ),
                "pause_after": 3.0,
            },
            {
                "character": "Narrator",
                "text": (
                    "Այդ խոսքերը խորը բույն դրեցին Վաչագանի սրտում, ինչպես "
                    "աղբյուրի ջուրն է բույն դնում հողի մեջ։ Նա հեծավ ձին ու "
                    "վերադարձավ տուն, բայց այլևս նույն արքայազնը չէր, ով "
                    "մեկնել էր այդ առավոտ։"
                ),
                "pause_after": 0,
            },
        ],
    },

    2: {
        "number": 2,
        "title_en": "Anahits_Wise_Condition",
        "title_hy": "Անահիտի Իմաստուն Պայմանը",
        "music_intro_sec": 4,
        "music_volume": 0.12,
        "music_prompt": (
            "Armenian royal palace ambiance, grand kanun and orchestral strings, "
            "transitioning into a humble village melody, wise and steady, "
            "mid-tempo, traditional folk instruments, cinematic, no vocals, instrumental only"
        ),
        "sfx": [
            {
                "name": "palace_door_creak",
                "description": "heavy wooden palace door opening slowly with a long creak",
                "duration_sec": 4,
                "start_after_line": 0,   # during opening narrator, palace arrival
                "start_offset_sec": 12,
                "volume": 0.45,
            },
            {
                "name": "courtier_murmur",
                "description": "crowd of courtiers murmuring quietly in a grand hall, boots on stone",
                "duration_sec": 8,
                "start_after_line": 0,
                "start_offset_sec": 16,
                "volume": 0.30,
            },
            {
                "name": "village_wind",
                "description": "gentle village breeze, open countryside, distant birds",
                "duration_sec": 10,
                "start_after_line": 4,   # narrator transition to village scene
                "start_offset_sec": 6,
                "volume": 0.35,
            },
            {
                "name": "sheep_bleat",
                "description": "a few sheep bleating softly in a peaceful village setting",
                "duration_sec": 5,
                "start_after_line": 4,
                "start_offset_sec": 10,
                "volume": 0.30,
            },
            {
                "name": "weaving_loom",
                "description": "rhythmic weaving loom sound, wooden clacking of a handloom at work",
                "duration_sec": 8,
                "start_after_line": 9,   # during Vachagan's vow — he will learn a trade
                "start_offset_sec": 8,
                "volume": 0.30,
            },
        ],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": (
                    "Վաչագանը վերադարձավ պալատ, բայց նրա սիրտը մնաց անտառի "
                    "աղբյուրի մոտ՝ Անահիտի հետ։ Ամեն օր, ամեն գիշեր նա "
                    "մտածում էր նրա խոսքերի մասին. «Սիրտս ու հարգանքս՝ նրան, ով "
                    "գիտի աշխատանքի արժեքը»։ Մի առավոտ արքայազնը ծնկաչոք "
                    "մտավ հոր՝ Թագավորի առաջ։"
                ),
                "pause_after": 2.0,
            },
            {
                "character": "King",
                "text": (
                    "Որդի՛ս, ի՞նչն է քեզ այդպես տխրեցրել։ Թագավորի "
                    "արցունքը թույլ բան չէ. ասա՛ ինձ, ի՞նչ ես ուզում։"
                ),
                "pause_after": 1.0,
            },
            {
                "character": "Vachagan",
                "text": (
                    "Հայրի՛կ, ես գտել եմ աղջկա, որին ամբողջ կյանքս "
                    "ուզում եմ կողքին ունենալ։ Նա Անահիտն է, հովվի դուստրը "
                    "անտառի լանջին ապրող գյուղից։ Խնդրում եմ, "
                    "հրամայի՛ր ուղարկել պատվիրակ՝ առաջարկ տանելու։"
                ),
                "pause_after": 1.5,
            },
            {
                "character": "King",
                "text": (
                    "Գյուղացի՞ աղջիկ... Ներիր, Վաչագան, "
                    "բայց արքայազնն ու հովվի դուստրը... Դե լա՛վ, "
                    "թող գնան Նախարարն ու պատվիրակները, լսենք, "
                    "ինչ կպատասխանի Անահիտն ու նրա ընտանիքը։"
                ),
                "pause_after": 1.5,
            },
            {
                "character": "Narrator",
                "text": (
                    "Թագավորի պատվիրակները՝ Նախարարի գլխավորությամբ, "
                    "ճամփա ընկան դեպի գյուղ։ Նրանք ոսկե նվերներ "
                    "բերեցին ու ձեռ ու ոտք ծամով խոսեցին Անահիտի ծնողների հետ։ "
                    "Ծնողները, ուրախ ու շփոթած, կանչեցին աղջկան։"
                ),
                "pause_after": 2.0,
            },
            {
                "character": "Anahit",
                "text": (
                    "Բարի մարդիկ, ձեր բերած ոսկին շատ է ու "
                    "փայլուն, և ձեր արքայազնն անկասկած բարի մարդ է։ "
                    "Սակայն ես կամուսնանամ նրա հետ, ով ունի "
                    "արհեստ ու գիտի, թե ինչ է արժե ձեռքի ոսկին — "
                    "ոչ թե ժառանգած ոսկին, այլ վաստակածը։"
                ),
                "pause_after": 1.5,
            },
            {
                "character": "Minister",
                "text": (
                    "Արհեստո՞ւ... Օրիո՛րդ, ձեր խոսքերն անհարիր են։ "
                    "Արքայազնը պետք չէ, որ ձեռք կեղտոտի արհեստով, "
                    "ինչ-ինչ գյուղական բաների համար։"
                ),
                "pause_after": 1.0,
            },
            {
                "character": "Anahit",
                "text": (
                    "Ո՛չ, Նախարար։ Ես ոչ մի արհամարհանք ձեռքի "
                    "արհեստի մեջ չեմ տեսնում, ընդհակառակը. "
                    "մարդ, ով գիտի ստեղծել ինչ-որ բան "
                    "ոչնչից, ով կարող է ապրել ու ունենալ "
                    "արժանապատվություն ցանկացած պայմաններում, "
                    "հենց նա է ամուր հիմք, ոչ թե թագ կրող դատարկ անոթ։ "
                    "Ես պատրաստ եմ սպասել այնքան, մինչ Վաչագանն "
                    "ինքը ընտրի ու սովորի արհեստ։"
                ),
                "pause_after": 3.0,
            },
            {
                "character": "Narrator",
                "text": (
                    "Պալատում լռություն տիրեց, երբ Նախարարը "
                    "վերադարձավ ու ամեն ինչ պատմեց Թագավորին ու Վաչագանին։ "
                    "Արքայազնն ուղղակի նստած լսեց, ու նրա "
                    "դեմքին մի տեսակ ժպիտ բացվեց, որ ոչ ոք "
                    "նրա վրա նախկինում չէր տեսել։"
                ),
                "pause_after": 2.0,
            },
            {
                "character": "Vachagan",
                "text": (
                    "Հայրի՛կ, մի՛ բարկացիր Անահիտի վրա. "
                    "նա ճիշտ է։ Ես ուզում եմ սովորել արհեստ, "
                    "իրական արհեստ, ոչ թե թագ կրելու հմտություն, "
                    "այլ ձեռքերով ստեղծելու ունակություն։ "
                    "Կտամ ժամանակը, կվաստակեմ Անահիտի հարգանքը "
                    "ոչ թե ժառանգությամբ, այլ աշխատանքով։"
                ),
                "pause_after": 2.0,
            },
            {
                "character": "Narrator",
                "text": (
                    "Եվ արքայազնը մի կողմ դրեց իր ծիրանեգույն "
                    "թիկնոցն ու սկսեց սովորել արհեստ. ամեն "
                    "օր, ամեն ժամ, ինչպես հասարակ մի "
                    "փոքր աշակերտ, ով ամենևին ու ամենեռանդ "
                    "ուզում է ճշմարտությամբ ապրել։"
                ),
                "pause_after": 0,
            },
        ],
    },

    3: {
        "number": 3,
        "title_en": "The_Song_of_the_Golden_Threads",
        "title_hy": "Ոսկե Թելերի Երգը",
        # 30s loom-only intro before narrator starts (music_intro_sec creates silence
        # in the voice track so background music plays alone for this duration)
        "music_intro_sec": 30,
        "music_volume": 0.14,
        "music_prompt": (
            "Upbeat Armenian children's folk-pop, rhythmic weaving loom percussion "
            "thump-clack pattern, bright kanun and playful duduk, educational and joyful, "
            "Disney-style working montage energy, no vocals, instrumental only, "
            "energy builds slowly from quiet to full brightness over 90 seconds, "
            "then drops to rhythmic hum, then grand orchestral duduk swell at the end"
        ),
        "sfx": [
            {
                "name": "loom_thump_clack",
                "description": "wooden weaving loom rhythmic thump-clack sound, steady workshop rhythm",
                "duration_sec": 20,
                "start_after_line": 0,
                "start_offset_sec": -28,   # starts 2s into the 30s intro (abs ~2s)
                "volume": 0.50,
            },
            {
                "name": "scissors_cutting_wool",
                "description": "scissors cutting through thick wool threads, crisp snipping sound",
                "duration_sec": 3,
                "start_after_line": 0,     # narrator line 0, offset 18s into it (abs ~48s)
                "start_offset_sec": 18,
                "volume": 0.35,
            },
            {
                "name": "silk_threads_rustle",
                "description": "silk and wool threads rustling softly, delicate fabric texture sound",
                "duration_sec": 4,
                "start_after_line": 0,
                "start_offset_sec": 22,    # abs ~52s
                "volume": 0.25,
            },
            {
                "name": "strings_swell",
                "description": "soft orchestral strings swelling gently, warm and triumphant",
                "duration_sec": 12,
                "start_after_line": 6,     # during closing narrator, near mastery reveal
                "start_offset_sec": 6,
                "volume": 0.40,
            },
        ],
        "voice_lines": [
            # ── Narration: Vachagan begins learning ──────────────────────────
            {
                "character": "Narrator",
                "text": (
                    "Վաչագանը վերադարձավ պալատ, բայց այս անգամ նա չգնաց "
                    "որսի կամ զվարճությունների։ Նա հավաքեց երկրի ամենահմուտ "
                    "վարպետներին և ասաց, որ ուզում է սովորել ամենադժվար "
                    "արհեստը՝ գորգագործությունը։"
                ),
                "pause_after": 1.5,
            },
            # ── Narration: days pass, heart sings ────────────────────────────
            {
                "character": "Narrator",
                "text": (
                    "Օրերն անցնում էին։ Արքայազնը մոռացել էր իր մետաքսե "
                    "հագուստները։ Նա նստում էր հաստոցի մոտ վաղ առավոտից "
                    "մինչև ուշ գիշեր։ Նրա մատները սկզբում ցավում էին, բայց "
                    "նրա սիրտը երգում էր, որովհետև ամեն մի հանգույցի հետ "
                    "նա ավելի էր մոտենում Անահիտին։ Նա սովորեց տեսնել "
                    "թելերի գույների մեջ սարերի ծաղիկները և երկնքի կապույտը։"
                ),
                "pause_after": 2.5,
            },
            # ── Song montage: user drops song_montage.mp3 into ep03/ ─────────
            # Script will pause and wait for this file if it doesn't exist yet.
            {
                "type": "music_insert",
                "filename": "song_montage.mp3",
                "label": "Weaving Song montage",
            },
            # ── Dialogue: Vachagan & Master ───────────────────────────────────
            {
                "character": "Vachagan",
                "text": (
                    "Վարպե՛տ, նայիր այս թելին։ Սա պարզապես բուրդ չէ, "
                    "սա արևի շող է։ Ես ուզում եմ, որ իմ հյուսած գորգը "
                    "պատմություն պատմի։"
                ),
                "pause_after": 1.0,
            },
            {
                "character": "Master",
                "text": (
                    "Ապրե՛ս, տղաս։ Տեսնում եմ՝ քո ձեռքերն արդեն "
                    "լսում են քո մտքին։ Արհեստը սովորում են ոչ թե "
                    "աչքերով, այլ համբերությամբ։"
                ),
                "pause_after": 2.0,
            },
            # ── Narrator close ────────────────────────────────────────────────
            {
                "character": "Narrator",
                "text": (
                    "Եվ այսպես արքայազնը հյուսեց։ Օր օրի հետևից։ "
                    "Թել թելի հետևից։ Մինչև այն օրը, երբ նա բարձրացրեց "
                    "իր ավարտած գորգը — և այն այնքան գեղեցիկ էր, "
                    "որ նույնիսկ ծեր վարպետի աչքերը լցվեցին արցունքներով։"
                ),
                "pause_after": 0,
            },
        ],
    },

    4: {
        "number": 4,
        "title_en": "The_Royal_Weaver_and_the_Dark_Trap",
        "title_hy": "Թագավորական Գորգագործն ու Մութ Ծուղակը",
        "music_intro_sec": 45,      # horse traveling intro — narrator starts at 0:45
        "music_volume": 0.13,
        "music_prompt": (
            "Armenian cinematic suspense, low and dark duduk drone, "
            "tense rhythmic percussion, mysterious cello melodies, "
            "traditional folk instruments, child-safe villain atmosphere, "
            "no vocals, instrumental only. Opens with traveling folk melody, "
            "transitions to dark suspense at 1:00, dungeon atmosphere from 2:15, "
            "cliffhanger ending — do not resolve."
        ),
        "sfx": [
            {
                "name": "horse_trotting_gravel",
                "description": "horse trotting steadily on a gravel path, rhythmic hoofbeats, countryside road",
                "duration_sec": 20,
                "start_after_line": 0,
                "start_offset_sec": -43,
                "volume": 0.45,
            },
            {
                "name": "horse_stops",
                "description": "horse slowing to a stop, single snort and shuffling hooves on gravel",
                "duration_sec": 4,
                "start_after_line": 0,
                "start_offset_sec": -2,
                "volume": 0.50,
            },
            {
                "name": "sudden_wind_gust",
                "description": "sudden heavy cold wind gust through rocky mountains, ominous danger whoosh",
                "duration_sec": 6,
                "start_after_line": 0,
                "start_offset_sec": 15,
                "volume": 0.55,
            },
            {
                "name": "metal_chains_rattle",
                "description": "heavy metal prisoner chains clinking and rattling loudly",
                "duration_sec": 5,
                "start_after_line": 1,
                "start_offset_sec": 18,
                "volume": 0.50,
            },
            {
                "name": "stone_door_slam",
                "description": "massive heavy stone dungeon door slamming shut with deep cavernous echo",
                "duration_sec": 5,
                "start_after_line": 1,
                "start_offset_sec": 48,
                "volume": 0.60,
            },
            {
                "name": "water_drip_cavern",
                "description": "slow single water drops dripping in a dark underground cavern, eerie silence",
                "duration_sec": 12,
                "start_after_line": 4,
                "start_offset_sec": 3,
                "volume": 0.45,
            },
        ],
        "voice_lines": [
            # ── Traveling narration (no reverb) ───────────────────────────────
            {
                "character": "Narrator",
                "text": (
                    "Անցան տարիներ։ Վաչագանն ու Անահիտը ապրում էին երջանիկ, "
                    "բայց արքայազնը երբեք չէր մոռանում Անահիտի իմաստուն խոսքերը։ "
                    "Նա ցանկանում էր սեփական աչքերով տեսնել, թե ինչպես են ապրում "
                    "իր ժողովրդի մարդիկ։ Մի օր նա հագավ հասարակ գյուղացու հագուստ, "
                    "թաքցրեց իր ինքնությունը և միայնակ ճանապարհ ընկավ՝ շրջելու երկրով մեկ։"
                ),
                "pause_after": 2.0,
            },
            {
                "character": "Narrator",
                "text": (
                    "Նա անցավ բազմաթիվ սարերով ու ձորերով, մինչև հասավ մի մութ ու "
                    "խորհրդավոր վայր։ Հանկարծ երկինքը մթնեց, սառը քամին սկսեց սուլել "
                    "ծառերի միջով։ Ժայռերի հետևից դուրս եկան զինված ավազակներ և "
                    "շրջապատեցին նրան։ Նրանք դաժան էին ու անգութ, և նույնիսկ չէին "
                    "կասկածում, որ իրենց դիմաց կանգնած է հենց թագավորը։ Նրանք "
                    "շղթայեցին Վաչագանին և տարան մի խորը ստորգետնյա բանտ, որտեղ "
                    "ոչ մի լույս չէր թափանցում։"
                ),
                "pause_after": 1.5,
            },

            # ── Dungeon scene — reverb on all lines below ─────────────────────

            {
                "character": "Villain",
                "text": (
                    "Դե՛, տեսնենք, ո՞վ ես դու, օտարական։ "
                    "Եթե անպետք մեկն ես, այստեղից ողջ դուրս գալու հույս չունես։ "
                    "Մեզ աշխատող ձեռքեր են պետք, ոչ թե դատարկախոս մարդիկ։"
                ),
                "pause_after": 1.0,
                "reverb": False,
            },
            {
                "character": "Vachagan",
                "text": (
                    "Մի՛ շտապիր, անծանոթ։ Ես սովորական մարդ չեմ։ "
                    "Ես հմուտ գորգագործ եմ։ Իմ ձեռքերը կարող են հյուսել այնպիսի "
                    "գորգեր, որոնց նմանը աշխարհում չկա։ Եթե ինձ թել ու գործիք տաք, "
                    "ես կհյուսեմ մի կախարդական գորգ։ Տարեք այն թագուհի Անահիտին, "
                    "և նա ձեզ հազար ոսկի կտա դրա դիմաց։"
                ),
                "pause_after": 1.0,
                "reverb": False,
            },
            {
                "character": "Villain",
                "text": (
                    "Հազա՞ր ոսկի... Լավ, կփորձես։ "
                    "Բայց հիշի՛ր, եթե մեզ խաբես, այս մութ բանտը "
                    "կդառնա քո հավերժական տունը։"
                ),
                "pause_after": 2.5,
                "reverb": False,
            },
            {
                "character": "Narrator",
                "text": (
                    "Վաչագանը մնաց խավարի մեջ, բայց նրա սրտում դեռ հույս կար։ "
                    "Նա գիտեր, որ իր ամենամեծ ուժը ոչ թե թագն էր, այլ իր "
                    "արհեստն ու աշխատասեր ձեռքերը..."
                ),
                "pause_after": 0,
                "reverb": False,
            },
        ],
    },
    5: {
        "number": 5,
        "title_en": "The_Language_of_Secret_Patterns",
        "title_hy": "Գաղտնի Նախշերի Լեզուն",
        "music_intro_sec": 30,      # dripping water + chain intro before narrator
        "music_volume": 0.11,
        "music_prompt": (
            "Armenian ambient folk, rhythmic weaving loom percussion thump-clack "
            "steady and hypnotic, low duduk drone transitioning into a hopeful and "
            "mysterious kanun melody, atmospheric and cinematic, no vocals, "
            "instrumental only. Begins very quiet and low (dungeon atmosphere), "
            "builds gradually from 1:30 through the weaving montage, ends with a "
            "single ringing kanun note that fades to silence."
        ),
        "sfx": [
            {
                "name": "water_drip_dungeon",
                "description": "slow water dripping in a dark damp dungeon, echoing drip sounds",
                "duration_sec": 15,
                "start_after_line": 0,
                "start_offset_sec": -28,    # abs ~2s — opens the episode during intro
                "volume": 0.40,
            },
            {
                "name": "chain_clink_faint",
                "description": "faint metal chain clink, prisoner in dungeon, single quiet sound",
                "duration_sec": 3,
                "start_after_line": 0,
                "start_offset_sec": -23,    # abs ~7s
                "volume": 0.35,
            },
            {
                "name": "loom_moved_into_room",
                "description": "heavy wooden loom being dragged and placed on a stone floor, creaking wood",
                "duration_sec": 5,
                "start_after_line": 1,
                "start_offset_sec": 5,      # roughly at 1:00 — loom arrives
                "volume": 0.45,
            },
            {
                "name": "weaving_loom_rhythm",
                "description": "rhythmic weaving loom thump-clack sound, steady workshop weaving",
                "duration_sec": 20,
                "start_after_line": 2,      # music_break line (montage begins)
                "start_offset_sec": 2,
                "volume": 0.40,
            },
            {
                "name": "dungeon_door_creak",
                "description": "heavy dungeon door creaking open slowly, old iron hinges",
                "duration_sec": 4,
                "start_after_line": 3,      # just before villain enters
                "start_offset_sec": -3,
                "volume": 0.50,
            },
            {
                "name": "iron_key_lock",
                "description": "heavy iron key turning in an old lock, metal clicking, door shuts",
                "duration_sec": 4,
                "start_after_line": 5,      # villain exits after his second line
                "start_offset_sec": 2,
                "volume": 0.50,
            },
            {
                "name": "silk_needle_zzt",
                "description": "weaving needle pulling silk thread through fabric, sharp zzt sound",
                "duration_sec": 3,
                "start_after_line": 6,      # during narrator's intimate close
                "start_offset_sec": 10,
                "volume": 0.35,
            },
        ],
        "voice_lines": [
            # ── Dungeon narration (reverb throughout) ─────────────────────────
            {
                "character": "Narrator",
                   "text": (
        "Մութ ու խոնավ բանտում օրերն անցնում էին դանդաղ։ "
        "Վաչագանը նստած էր սառը քարերին, շղթայված ու մենակ։ "
        "Բայց նրա միտքը պայծառ էր։ Նա հասկացել էր, որ իր թշնամիները "
        "կարդալ ու գրել չգիտեին։ Նրանք տեսնում էին միայն մի պարզ գյուղացի, "
        "բայց չէին տեսնում նրա հոգու ուժը։"
    ),
                "pause_after": 1.5,
                "reverb": False,
            },
            {
                "character": "Narrator",
                 "text": (
        "Երբ չարագործները բերեցին հաստոցն ու գունզգույն թելերը, "
        "Վաչագանի աչքերը փայլեցին։ Նա հիշեց Անահիտի խոսքերը. "
        "«Արհեստը մարդու ձեռքի գանձ է»։ Նա սկսեց հյուսել իր "
        "կյանքի ամենակարևոր գորգը։ Յուրաքանչյուր թելը մի նոր հույս էր, "
        "իսկ յուրաքանչյուր նախշը մի գաղտնի բառ, "
        "որը պետք էր պատմել նրա գտնվելու վայրի մասին։"
    ),
                "pause_after": 1.5,
                "reverb": False,
            },
            # ── Weaving montage — music rises ─────────────────────────────────
            {
                "type": "music_break",
                "label": "weaving montage",
                "duration_sec": 10,
            },
            # ── Villain enters ────────────────────────────────────────────────
            {
                "character": "Villain",
                 "text": (
        "Այդ ի՞նչ ես հյուսում, գե՛րուկ։ "
        "Այս նախշերն այնքան բարդ են, որ աչքերս ցավում են նայելիս։"
    ),
                "pause_after": 1.0,
                "reverb": False,
            },
            {
                "character": "Vachagan",
                "text": (
        "Սա սովորական գորգ չէ, վարպե՛տ։ Սա արքայական նախշ է։ "
        "Տարե՛ք այս գորգը պալատ՝ Անահիտ թագուհուն։ "
        "Նա գիտի գեղեցկության արժեքը։ Եթե նա տեսնի սա, "
        "դուք այնքան ոսկի կտաք, որ ամբողջ կյանքում հարուստ կլինեք։"
    ),
                "pause_after": 1.0,
                "reverb": False,
            },
            {
                "character": "Villain",
                "text": (
        "Լա՛վ, հյուսի՛ր։ Բայց հիշի՛ր՝ մենք հետևում ենք քեզ։ "
        "Եթե մի սխալ քայլ անես, բանտի դռները քո առջև այլևս չեն բացվի։"
    ),
                "pause_after": 2.0,
                "reverb": False,
            },
            # ── Intimate close — NO reverb ─────────────────────────────────────
            {
                "character": "Narrator",
                "text": (
        "Վաչագանը մնաց մենակ իր թելերի հետ։ "
        "Նա նախշերի մեջ թաքցրեց իր անունը, իր տեղը և իր սերը։ "
        "Նա գիտեր՝ Անահիտը կկարդա, Անահիտը կհասկանա։"
    ),
                "pause_after": 0,
                "reverb": False,    # intimate moment — no reverb
            },
        ],
    },
   6: {
    "number": 6,
    "title_en": "The_Queen_Who_Could_Read",
    "title_hy": "Կարդացող Թագուհին",
    "music_intro_sec": 20,
    "music_volume": 0.13,
    "music_prompt": (
        "Armenian royal palace folk music, gentle kanun and duduk melody, "
        "warm and searching, female royal energy, hopeful mood building to "
        "urgent then triumphant resolution, no vocals, instrumental only. "
        "Opens with soft palace atmosphere, grows tense and urgent at the "
        "discovery moment around 1:30, resolves with a bright hopeful fanfare."
    ),
    "sfx": [
        {
            "name": "palace_ambience_torches",
            "description": "quiet palace hall ambience, soft torch crackling, distant stone footsteps",
            "duration_sec": 14,
            "start_after_line": 0,
            "start_offset_sec": -18,
            "volume": 0.30,
        },
        {
            "name": "door_knock_heavy",
            "description": "three heavy formal knocks on large wooden palace doors",
            "duration_sec": 3,
            "start_after_line": 0,
            "start_offset_sec": 8,
            "volume": 0.55,
        },
        {
            "name": "rug_unrolled_stone_floor",
            "description": "large heavy carpet being unrolled across a stone palace floor, fabric swoosh and thud",
            "duration_sec": 4,
            "start_after_line": 1,
            "start_offset_sec": 2,
            "volume": 0.40,
        },
        {
            "name": "horses_galloping_urgent",
            "description": "group of horses galloping urgently away on a dirt road, rescue mission departure",
            "duration_sec": 10,
            "start_after_line": 6,
            "start_offset_sec": 3,
            "volume": 0.50,
        },
    ],
    "voice_lines": [
        {
            "character": "Narrator",
            "text": (
                "Պալատը հանդարտ էր ու ծանր՝ առանց Վաչագանի։ "
                "Անահիտը ամեն օր սպասում էր՝ հույս ունենալով, "
                "որ ամեն ինչ կարգին կլինի։ "
                "Մի օր պալատի մեծ դռան մոտ կանգ առան անծանոթ ձիավորներ՝ "
                "ձեռքերում մի ծանր ծալած գորգ բռնած։"
            ),
            "pause_after": 2.0,
        },
        {
            "character": "Villain",
            "text": (
                "Մե՛ծ թագուհի, մենք ճանապարհին գտանք այս հրաշք գորգը։ "
                "Աղքատ մի վարպետ ուզում էր վաճառել, "
                "և մենք որոշեցինք բերել ու ընծայել քեզ։"
            ),
            "pause_after": 1.5,
        },
        {
            "character": "Anahit",
            "text": "Շնորհակալ եմ... Ի՜նչ անսովոր գործ է...",
            "pause_after": 2.0,
        },
        {
            "character": "Narrator",
            "text": (
                "Անահիտը ծռվեց գորգի վրա։ "
                "Նրա մատները դանդաղ շոշափեցին յուրաքանչյուր նախշ, "
                "յուրաքանչյուր գիծ ու գույն։ "
                "Հանկարծ նրա սիրտը թռավ՝ նա ճանաչեց Վաչագանի "
                "ձեռքի եզակի ոճը։ "
                "Եվ նախշերի մեջ կարդաց. «Ողջ եմ։ Լեռան բանտ։ "
                "Հյուսիսային ճանապարհ, երրորդ ձոր»։"
            ),
            "pause_after": 2.5,
        },
        {
            "character": "Anahit",
            "text": (
                "Շնորհակալ ենք ընծայի համար։ "
                "Ճանապարհից հոգնած կլինեք՝ "
                "գնացե՛ք հանգստացեք ու կերե՛ք։"
            ),
            "pause_after": 2.0,
        },
        {
            "character": "Narrator",
            "text": (
                "Հենց որ անծանոթները հեռացան, "
                "Անահիտը կանչեց իր ամենավստահ ռազմիկին։"
            ),
            "pause_after": 1.0,
        },
        {
            "character": "Anahit",
            "text": (
                "Տիգրա՛ն, հավաքի՛ր տասներկու ռազմիկ։ "
                "Ձիով ուղղվե՛ք դեպի հյուսիս՝ "
                "քարե կիրճից հետո երրորդ ձոր։ "
                "Վաչագանն այնտեղ է։ "
                "Բեր նրան ողջ ու առողջ տուն։"
            ),
            "pause_after": 2.5,
        },
        {
            "character": "Narrator",
            "text": (
                "Ու այդպես գորգը դարձավ նամակ, "
                "իսկ արհեստը՝ կամուրջ երկու սրտերի միջև։ "
                "Որովհետև իսկական սերը ճանապարհ է գտնում, "
                "նույնիսկ քարե պատերի ու կողպված դռների միջով։"
            ),
            "pause_after": 0,
        },
    ],
},

7: {
    "number": 7,
    "title_en": "The_Rescue",
    "title_hy": "Ազատումը",

    "voice_lines": [
        {
            "character": "Narrator",
            "text": (
                "Տիգրանն իր տասներկու ռազմիկներով ճանապարհ ընկավ դեպի հյուսիս։ "
                "Երեք օր ու երեք գիշեր հեծան լեռներով, ձորերով ու անտառներով, "
                "մինչև հասան երրորդ ձոր՝ ժայռոտ, մութ ու լռակյաց։"
            ),
            "pause_after": 2.0,
        },
        {
            "character": "Narrator",
            "text": (
                "Ձորի խորքում, ժայռի ստորոտին, նրանք նկատեցին մի ցածր, ծանր դուռ։ "
                "Դռան մոտ կանգնած էին երկու զինված պահապաններ՝ "
                "նրանք չէին սպասում, որ որևէ մեկը կգտնի այդ թաքուն վայրը։"
            ),
            "pause_after": 1.5,
        },
        {
            "character": "Villain",
            "text": "Ո՞ւր եք գնում, անծանոթներ։ Ետ դարձեք — այստեղ ձեր ճանապարհը չէ։",
            "pause_after": 1.0,
        },
        {
            "character": "Narrator",
            "text": (
                "Տիգրանը ձեռքը բարձրացրեց — ռազմիկները արագ ու լուռ շրջապատեցին ելքը բոլոր կողմերից։"
            ),
            "pause_after": 1.0,
        },
        {
            "character": "Minister",
            "text": "Թագուհի Անահիտի անունից — ազատեք նրան անմիջապես, կամ կրեք հետևանքները։",
            "pause_after": 1.5,
        },
        {
            "character": "Narrator",
            "text": (
                "Ավազակները դիմադրեցին, բայց տասներկու հմուտ ռազմիկների դեմ երկար չկարողացան կանգնել։ "
                "Փայտե ծանր դուռը ճռճռաց ու բացվեց — ներսից դուրս եկավ խոնավ ու մութ խավարը։"
            ),
            "pause_after": 2.0,
        },
        {
            "character": "Vachagan",
            "text": "Տիգրա՛ն... դու գտար ինձ...",
            "pause_after": 1.5,
        },
        {
            "character": "Minister",
            "text": "Թագուհին ուղարկեց մեզ։ Նա կարդաց քո գորգը, Վաչագա՛ն։",
            "pause_after": 2.0,
        },
        {
            "character": "Narrator",
            "text": (
                "Վաչագանը նայեց իր ձեռքերով — նուրբ ու ուժեղ, աշխատած ու հոգնած ձեռքեր։ "
                "Հենց այս ձեռքերն էին փրկել իր կյանքը։"
            ),
            "pause_after": 0,
        },
    ],
},
8: {
    "number": 8,
    "title_en": "The_Return",
    "title_hy": "Վերադարձ",

    "voice_lines": [
        {
            "character": "Narrator",
            "text": (
                "Արևածագի առավոտում պալատում։ "
                "Անահիտը կանգնած էր բարձր պատշգամբում, "
                "հայացքը ուղղված դեպի հյուսիսային ճանապարհը։ "
                "Ամեն ձայն, ամեն քամի շշուկ — ամեն ինչ հույս էր բերում։"
            ),
            "pause_after": 2.0,
        },
        {
            "character": "Narrator",
            "text": (
                "Հեռվում փոշու ամպ բարձրացավ, "
                "ապա ձիերի ոտնաձայն լսվեց — "
                "և նրանց մեջ, սպիտակ ձի հեծած, Վաչագանը։"
            ),
            "pause_after": 1.5,
        },
        {
            "character": "Anahit",
            "text": "Վաչագա՛ն!",
            "pause_after": 2.5,
        },
        {
            "character": "Narrator",
            "text": (
                "Վաչագանը իջավ ձիուց — նիհար էր ու գունատ, "
                "բայց նրա աչքերը դեռ կրակ էին։ "
                "Անահիտը ամուր բռնեց նրա ձեռքը։"
            ),
            "pause_after": 2.0,
        },
        {
            "character": "Anahit",
            "text": (
                "Այս ձեռքերը... "
                "այս ձեռքերը արդեն ամբողջ թագավորության ոսկուց արժեն։"
            ),
            "pause_after": 1.5,
        },
        {
            "character": "Vachagan",
            "text": (
                "Ո՛չ, Անահիտ։ Քո ուսուցումն է ինձ փրկել։ "
                "Արվեստը, որ դու ինձ սովորեցրիր, ամենահզոր զենքն էր — "
                "ոչ սուրը, ոչ ոսկին, այլ արվեստը։"
            ),
            "pause_after": 2.0,
        },
        {
            "character": "Narrator",
            "text": (
                "Այդ օրից Վաչագանը հոգ տարավ, որ թագավորության բոլոր երեխաները "
                "սովորեն կարդալ, գրել և ստեղծել։ "
                "Որովհետև արվեստը զարդ չէ — "
                "արվեստը մարդու ձայնն է, երբ բառերը չեն բավականացնում։"
            ),
            "pause_after": 2.0,
        },
        {
            "character": "Narrator",
            "text": (
                "Եվ նրանք ապրեցին երջանիկ՝ "
                "հյուսելով իրենց կյանքը ինչպես մի մեծ գորգ — սիրով, համբերությամբ ու իմաստությամբ։"
            ),
            "pause_after": 0,
        },
    ],
}
}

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


def generate_voice_line(character, text, out_path):
    voice_id  = VOICE_IDS[character]
    settings  = VOICE_SETTINGS.get(character, {"stability": 0.50, "similarity_boost": 0.88})
    sentences = split_sentences(text)
    tmp_dir   = out_path.parent / f"_tmp_{out_path.stem}"
    tmp_dir.mkdir(exist_ok=True)

    part_files = []
    for i, sentence in enumerate(sentences):
        part_path = tmp_dir / f"part_{i:02d}.mp3"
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
    print(f"    ✅  [{character:8}] {out_path.name}  ({len(sentences)} parts, {duration:.1f}s)")
    return duration


def generate_sfx(description, out_path, duration_sec=5):
    """Generate a sound effect using ElevenLabs Sound Generation."""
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
    """Apply cave/dungeon reverb using ffmpeg aecho filter."""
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

def run_episode(ep_number):
    ep = EPISODES.get(ep_number)
    if not ep:
        print(f"❌  Episode {ep_number} not found.")
        sys.exit(1)

    ep_dir    = OUTPUT_DIR / f"ep{ep_number:02d}"
    lines_dir = ep_dir / "lines"
    lines_dir.mkdir(parents=True, exist_ok=True)

    music_intro_sec = ep.get("music_intro_sec", 4)
    music_vol       = ep.get("music_volume", 0.12)

    print(f"\n{'═'*62}")
    print(f"  🎙️  Anahit — Episode {ep_number}: {ep['title_hy']}")
    print(f"  📁  {ep_dir}")
    print(f"{'═'*62}\n")

    # ── Step 1: Voice lines (track timestamps) ────────────────────────────────
    print("  Step 1 / 4 — Generating voice lines\n")
    audio_parts    = []
    line_timestamps = {}   # {line_index: abs_start_sec_in_final_audio}
    current_time   = music_intro_sec   # offset by music intro

    # Prepend music-intro silence so voices start after the intro
    if music_intro_sec > 0:
        intro_sil = lines_dir / "intro_silence.mp3"
        make_silence(music_intro_sec, intro_sil)
        audio_parts.append(str(intro_sil))

    for i, line in enumerate(ep["voice_lines"]):
        line_timestamps[i] = current_time

        # ── Music-only break (silence → background music plays alone) ─────
        if line.get("type") == "music_break":
            dur   = line.get("duration_sec", 5)
            label = line.get("label", "music break")
            sil   = lines_dir / f"break_{i:03d}.mp3"
            make_silence(dur, sil)
            audio_parts.append(str(sil))
            current_time += dur
            print(f"    🎵  [{label}]  {dur}s music-only break")
            continue

        # ── Manual song insert (drop a file → it plays mid-story) ──────────
        if line.get("type") == "music_insert":
            filename    = line.get("filename", f"song_insert_{i:03d}.mp3")
            insert_path = ep_dir / filename
            label       = line.get("label", filename)
            if not insert_path.exists():
                print(f"\n  ⏸️  Waiting for song insert: {filename}")
                print(f"      Drop it into: {ep_dir}")
                input("  Press Enter when the file is ready...")
                if not insert_path.exists():
                    print(f"  ⚠️   {filename} still not found — skipping this insert.")
                    continue
            norm_path = ep_dir / f"_norm_{filename}"
            if not norm_path.exists():
                normalize_loudness(insert_path, norm_path)
            dur = get_duration(norm_path)
            audio_parts.append(str(norm_path))
            current_time += dur
            print(f"    🎼  [{label}]  {dur:.1f}s inserted from {filename} (loudness-matched to dialogue)")
            continue

        char  = line["character"]
        pause = line.get("pause_after", 1.0)
        voice_file = lines_dir / f"line_{i:03d}_{char.lower()}.mp3"

        duration = generate_voice_line(char, line["text"], voice_file)

        # Optional dungeon/cave reverb post-processing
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

    # ── Step 2: Generate SFX ─────────────────────────────────────────────────
    sfx_list = ep.get("sfx", [])
    if sfx_list:
        print(f"\n  Step 2 / 4 — Generating SFX sounds\n")
        for sfx in sfx_list:
            sfx_path = lines_dir / f"sfx_{sfx['name']}.mp3"
            if sfx_path.exists():
                print(f"    ⏭️  {sfx['name']} already exists — skipping")
            else:
                generate_sfx(sfx["description"], sfx_path, sfx.get("duration_sec", 5))

            # Compute absolute timestamp (negative offset = during intro)
            after_line = sfx.get("start_after_line", 0)
            offset     = sfx.get("start_offset_sec", 0)
            sfx["abs_time_sec"] = max(0.0, line_timestamps.get(after_line, 0) + offset)
            sfx["path"]         = str(sfx_path)
    else:
        print(f"\n  Step 2 / 4 — No SFX defined for this episode\n")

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
    print(f"    ✅  Voice track ready — {mins}:{secs:02d} (voices start at {music_intro_sec}s)\n")

    # ── Step 4: Wait for Suno music drop-in ──────────────────────────────────
    print(f"  Step 4 / 4 — Final mix")
    music_src    = ep_dir / "music.mp3"
    music_looped = ep_dir / "music_looped.mp3"
    final_mp3    = ep_dir / f"{ep_number:02d}_Anahit_{ep['title_en']}.mp3"

    if not music_src.exists():
        print(f"\n  ⏸️  Waiting for background music.")
        print(f"  📋  Suno prompt:\n      {ep['music_prompt']}\n")
        print(f"  👉  Generate in Suno → download MP3 → save to:")
        print(f"      {music_src}\n")
        input("  Press Enter when music.mp3 is ready...")
        if not music_src.exists():
            print(f"\n  ❌  music.mp3 not found. Exiting.")
            sys.exit(1)

    # Loop music to cover full story (re-encode to ensure consistent format)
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

    # ── Build ffmpeg mix command with voices + music + SFX ───────────────────
    # ffmpeg 4.x amix normalizes by dividing each input by N (number of inputs).
    # Fix: pre-multiply every input volume by n_total so the division cancels out,
    # giving voice = 1.0, music = music_vol, SFX = their individual volumes.
    fade_start   = max(0, story_duration - 4)
    n_total      = 2 + len(sfx_list)   # voice + music + all SFX
    ffmpeg_inputs = ["-i", str(voices_mp3), "-i", str(music_looped)]
    filter_parts  = []

    # Voice: boost by n_total → after amix /n_total = 1.0 (full)
    filter_parts.append(f"[0:a]volume={n_total}[voice_norm]")

    # Music: scale so effective level = music_vol after amix normalization
    filter_parts.append(
        f"[1:a]volume={music_vol * n_total:.4f},"
        f"afade=t=out:st={fade_start:.1f}:d=4[bg]"
    )
    mix_labels = ["[voice_norm]", "[bg]"]

    # SFX: same pre-multiplication so effective level = sfx volume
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
    filter_graph = ";".join(filter_parts)

    run_ffmpeg(
        ffmpeg_inputs + [
            "-filter_complex", filter_graph,
            "-map", "[out]",
            "-ar", "44100", "-b:a", "192k",
            str(final_mp3)
        ],
        "final mix"
    )

    # Append outro song if present
    song_outro = ep_dir / "song_outro.mp3"
    if song_outro.exists():
        song_outro_norm = ep_dir / "_norm_song_outro.mp3"
        if not song_outro_norm.exists():
            normalize_loudness(song_outro, song_outro_norm)
        story_mp3 = ep_dir / "story_only.mp3"
        final_mp3.rename(story_mp3)
        outro_list = ep_dir / "outro_concat.txt"
        with open(outro_list, "w") as f:
            f.write(f"file '{story_mp3}'\n")
            f.write(f"file '{song_outro_norm}'\n")
        run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(outro_list),
                    "-ar", "44100", "-b:a", "192k", str(final_mp3)], "append outro")
        outro_dur = get_duration(song_outro_norm)
        print(f"    🎵  Outro appended ({outro_dur:.0f}s, loudness-matched to dialogue)")

    total_dur  = get_duration(final_mp3)
    size_mb    = final_mp3.stat().st_size / 1_000_000
    total_mins = int(total_dur // 60)
    total_secs = int(total_dur % 60)
    print(f"\n{'═'*62}")
    print(f"  🎉  DONE!")
    print(f"  📄  {final_mp3.name}")
    print(f"  ⏱️   {total_mins}:{total_secs:02d} total  |  {size_mb:.1f} MB  |  192 kbps")
    print(f"  🔊  {len(sfx_list)} SFX mixed in")
    print(f"{'═'*62}\n")


# ══════════════════════════════════════════════════════════════════════════════
#  ENTRY POINT
# ══════════════════════════════════════════════════════════════════════════════

def main():
    parser = argparse.ArgumentParser(description="Anahit Audio Story Generator")
    parser.add_argument("--list-voices", action="store_true")
    parser.add_argument("--episode", type=int, default=1)
    args = parser.parse_args()

    if args.list_voices:
        list_voices()
        return

    try:
        subprocess.run(["ffmpeg", "-version"], capture_output=True, check=True)
    except FileNotFoundError:
        print("❌  ffmpeg not found. Install:  brew install ffmpeg\n")
        sys.exit(1)

    run_episode(args.episode)


if __name__ == "__main__":
    main()
