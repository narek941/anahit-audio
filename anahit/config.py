# ══════════════════════════════════════════════════════════════════════════════
#  ANAHIT — config.py
#  Migrated to the shared story_pipeline.py format for structural parity with
#  every other story in this project (see ../sasuntsi_davit/config.py).
#  Ages 4–8 | 8 Episodes | Armenian (Eastern)
#  Run: python3 story_pipeline.py --story-dir ./anahit --episode 1
# ══════════════════════════════════════════════════════════════════════════════

STORY_NAME = "Anahit"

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
