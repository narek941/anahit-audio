# ══════════════════════════════════════════════════════════════════════════════
#  SASUNTSI DAVIT — config.py
#  Based on Hovhannes Tumanyan's «Sasuntsi Davit», staged in the operatic
#  tradition of Haro Stepanyan's opera "Sasuntsi Davit" (Yerevan, 1969)
#  Ages 4–8 | 8 Episodes | Armenian (Eastern)
#  Run: python3 story_pipeline.py --story-dir ./sasuntsi_davit --episode 1
# ══════════════════════════════════════════════════════════════════════════════

STORY_NAME = "Sasuntsi_Davit"

# ── VOICE SEARCH PROMPTS (paste into ElevenLabs Voice Library search) ────────
#
#  Narrator:   "warm calm Armenian male storytelling voice, wise and gentle,
#               fairy tale narrator for children ages 4-8, clear and soothing"
#
#  Davit:      "young brave male voice, energetic and emotional, Armenian accent,
#               age 15-18, adventurous hero, strong and confident"
#
#  Melik:      "dark menacing older male voice, commanding and cruel villain,
#               deep and threatening, Arabic or Middle Eastern accent"
#
#  Uncle:      "older Armenian male voice, cautious and worried, gentle but
#               fearful, wise grandfather type, slow speech"
#
#  Khande:     "young warm female voice, kind and gentle, Armenian or Middle
#               Eastern, age 17-20, soft and caring"
#
#  Messenger:  "male herald voice, arrogant and self-important, announcing tone,
#               nasal, serving a powerful master"

VOICE_IDS = {
    "Narrator":  "Cmqnney5svFebDMl5Y9L",
    "Davit":     "8ZYhGJrsDOe4C8yzEEhP",
    "Melik":     "cPoqAvGWCPfCfyPMwe4z",
    "Uncle":     "LxiqOV1uxBCgYTeitAHf",
    "Khande":    "USEQXnsXRJlw2k9LUzG4",
    "Messenger": "QEj0heL4nQHjaGrihlr0",
}

VOICE_SETTINGS = {
    "Narrator":  {"stability": 0.50, "similarity_boost": 0.90, "style": 0.38, "use_speaker_boost": True},
    "Davit":     {"stability": 0.45, "similarity_boost": 0.88, "style": 0.55, "use_speaker_boost": True},
    "Melik":     {"stability": 0.45, "similarity_boost": 0.88, "style": 0.62, "use_speaker_boost": True},
    "Uncle":     {"stability": 0.65, "similarity_boost": 0.88, "style": 0.22, "use_speaker_boost": True},
    "Khande":    {"stability": 0.52, "similarity_boost": 0.88, "style": 0.30, "use_speaker_boost": True},
    "Messenger": {"stability": 0.55, "similarity_boost": 0.88, "style": 0.52, "use_speaker_boost": True},
}


# ── REUSABLE SFX DEFINITIONS ─────────────────────────────────────────────────

def _sfx(name, desc, dur, line, offset, vol):
    return {
        "name": name,
        "description": desc,
        "duration_sec": dur,
        "start_after_line": line,
        "start_offset_sec": offset,
        "volume": vol,
    }


EPISODES = {

    # ── EPISODE 1 ─────────────────────────────────────────────────────────────
    # Sasuntsi Davit — introducing the hero, his people, his supernatural strength
    1: {
        "number": 1,
        "title_en": "Sasuni_Yerekhane",
        "title_hy": "Սասնա Երեխան",
        "music_intro_sec": 15,
        "music_volume": 0.12,
        "music_prompt": (
            "Overture in the style of Haro Stepanyan's opera 'Sasuntsi Davit', Act I prologue, "
            "orchestral fanfare rising out of solo duduk, sweeping strings, dramatic duduk and kanun "
            "motifs, child of destiny born in the highlands, heroic and epic opening overture, "
            "instrumental, cinematic, no vocals"
        ),
        "sfx": [
            _sfx("mountain_wind",
                 "cold majestic wind blowing through high mountain peaks, wild and powerful",
                 10, 0, 2, 0.28),
            _sfx("morning_birds",
                 "peaceful birds singing at dawn in Armenian highland village, gentle nature sounds",
                 10, 3, 0, 0.22),
            _sfx("angel_descent",
                 "shimmering ethereal wind chime and bright celestial tone, angel descending from "
                 "the sky, mystical and awe-inspiring",
                 8, 4, 0, 0.30),
            _sfx("eagle_cry",
                 "single eagle cry echoing across a mountain valley, distant and free",
                 6, 8, 1, 0.24),
        ],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": "Վաղուց-վաղուց, Հայաստանի բարձր լեռներում, կար մի վայր, որ Սասուն էր կոչվում։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Սասունցիները ամենաքաջ ժողովուրդն էին աշխարհում։ Ոչ ոքի ծառա չէին, ոչ ոքի առջև գլուխ չէին խոնարհում։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ազատ էին, ինչպես արծիվները՝ Սասնա երկնքում։",
                "pause_after": 3.0,
            },
            {
                "character": "Narrator",
                "text": "Սասնա ամրոցում, Սանասար ու Բաղդասար հերոսների տոհմից, ապրում էր Մհեր անունով մի քաջ ասպետ, հզոր ու բարեսիրտ։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Բայց տարիներն անցան, ու Առյուծ-Մհերը ծերացավ։ Մի գիշեր, աստղազարդ երկնքից, նրա մոտ իջավ մի հրեշտակ՝ կրակե թևերով։",
                "pause_after": 2.0,
            },
            {
                "type": "music_insert",
                "filename": "mheri_ktaky_aria.mp3",
                "label": "Մհերի Կտակը — The Legacy of Mher (prophecy aria)",
            },
            {
                "character": "Narrator",
                "text": "Ինչպես հրեշտակն էր կանխագուշակել, այդ ազատ ժողովրդի մեջ ծնվեց Մհերի որդին։ Նրա անունն էր Դավիթ։ Սասունցի Դավիթ։",
                "pause_after": 3.0,
            },
            {
                "character": "Narrator",
                "text": "Դավիթը սովորական երեխա չէր։ Արդեն փոքրուց այնպիսի ուժ ուներ, ինչպիսին մեծ մարդն անգամ չուներ։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ասում էին, որ Դավիթը Մհեր հերոսի որդին է։ Եվ Մհերի ուժը, Մհերի քաջությունը անցել էր Դավիթին։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Փոքրիկ Դավիթը խաղում էր լեռների լանջին, ու երբեմն, առանց նկատելու, մի քարաժայռ էր տեղից շարժում, ասես խաղալիք լիներ։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Ես Դավիթն եմ։ Սասունցի եմ։ Եվ Սասունը ոչ ոքի ծառա չէ, ոչ ոքի ծառա չի լինի։",
                "pause_after": 2.0,
            },
            {
                "character": "Narrator",
                "text": "Ու Դավիթը մեծացավ Սասնա լեռների առջև, ուժեղ ու կտրիճ, պատրաստ մեծ գործեր անելու։",
                "pause_after": 3.0,
            },
        ],
    },

    # ── EPISODE 2 ─────────────────────────────────────────────────────────────
    # Msra Melik's messenger arrives demanding tribute — the people tremble with fear
    2: {
        "number": 2,
        "title_en": "Meliki_Namane",
        "title_hy": "Մելիքի Նամակը",
        "music_intro_sec": 10,
        "music_volume": 0.11,
        "music_prompt": (
            "Villain's motif in the style of Haro Stepanyan's opera 'Sasuntsi Davit', dark and ominous "
            "operatic brass, threatening symphonic elements, slow heavy dhol drums accentuating fear, "
            "a looming villainous shadow over the village, dramatic Armenian orchestral tension, "
            "instrumental only"
        ),
        "sfx": [
            _sfx("messenger_horse",
                 "single horse galloping on stone road, slowing to a stop, messenger arriving",
                 8, 0, -5, 0.35),
            _sfx("crowd_murmur_fear",
                 "Armenian village crowd murmuring anxiously, fearful whispers, worried people",
                 8, 3, 2, 0.25),
            _sfx("scroll_unroll",
                 "parchment scroll unrolling crisply, official decree being read aloud",
                 4, 1, 0, 0.20),
        ],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": "Մի օր Սասունում ամեն ինչ հանդարտ էր, երբ հեռվից ձիավոր մոտեցավ գյուղին։",
                "pause_after": 2.5,
            },
            {
                "character": "Messenger",
                "text": "Սասունցինե՛ր, լսե՛ք Մսրա Մելիքի հրամանը։ Ձեր երկիրը Մելիքինն է։ Ամեն տարի կուղարկեք ոսկի ու արծաթ, ցորեն ու անասուն, թե չէ՝ կգա Մելիքի բանակը։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ժողովուրդն ամաչեց։ Ոչ ոք ձայն չհանեց։ Մելիքի անունից ամենքի սիրտը դողաց։",
                "pause_after": 2.5,
            },
            {
                "character": "Uncle",
                "text": "Ա՜յ Աստված, ի՞նչ անենք հիմա։ Մելիքը շատ մեծ բանակ ունի։ Ավելի լավ է տանք, ինչ ուզում է, թե չէ՝ կոչնչանանք բոլորս։",
                "pause_after": 2.5,
            },
            {
                "character": "Uncle",
                "text": "Դավի՛թ ջան, նստի՛ր տեղդ։ Ծեր ենք, մի ձևով դուրս կգանք այս բանից։ Ի՞նչ կարող ենք անել Մելիքի դեմ։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Բայց Դավիթը լսեց ու ճակատը կնճռոտեց։ Ո՛չ, Սասունը ծառա չէ ու ծառա չի լինի։",
                "pause_after": 2.0,
            },
            {
                "character": "Davit",
                "text": "Ի՞նչ ասաց այդ մարդը։ Սասունցիները ոչ ոքի բան չեն տա։ Ես կերթամ Մսրա Մելիքի մոտ և կասեմ այն, ինչ կա։",
                "pause_after": 2.5,
            },
            {
                "character": "Messenger",
                "text": "Մի՞թե այս պատանին կհամարձակվի Մելիքի աչքերին նայել։ Զգու՛յշ եղիր, փոքրի՛կ, Մելիքի բարկությունը կրակի պես է այրում։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Բոլորն ապշեցին Դավիթի խոսքից։ Ի՞նչ ասաց այս պատանին։ Միայնակ Մելիքի դեմ կռվի՞ է ուզում գնալ։",
                "pause_after": 3.0,
            },
        ],
    },

    # ── EPISODE 3 ─────────────────────────────────────────────────────────────
    # Davit refuses, argues with his uncle, and takes his father Mher's sword
    3: {
        "number": 3,
        "title_en": "Davit_Konum_E",
        "title_hy": "Դավիթը Կռվի Է Գնում",
        "music_intro_sec": 8,
        "music_volume": 0.12,
        "music_prompt": (
            "Hero's departure aria in the style of Haro Stepanyan's opera 'Sasuntsi Davit', stirring "
            "opera march, building symphonic theme of hero's awakening, passionate strings, "
            "triumphant zurna and horns, dynamic, powerful build-up to courage, rhythmic and martial, "
            "instrumental only"
        ),
        "sfx": [
            _sfx("sword_unsheathing",
                 "heavy sword slowly drawn from ancient stone scabbard, deep metallic ring, epic",
                 5, 5, 1, 0.45),
            _sfx("crowd_cheer_village",
                 "small Armenian village crowd cheering and calling out with hope and pride",
                 8, 7, 0, 0.32),
            _sfx("footsteps_departure",
                 "single set of determined footsteps walking away down a mountain path, fading",
                 8, 9, 0, 0.22),
        ],
        "voice_lines": [
            {
                "character": "Uncle",
                "text": "Դավի՛թ, բա՛վ է։ Դու պատանի ես։ Մելիքը հազար ձիավոր ունի, մենք ի՞նչ ենք անելու։ Ավելի լավ է տանը նստենք։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Քեռի Թորոս, Սասունը ոչ ոքի բան չի տա։ Ես կերթամ Մելիքի մոտ ու կասեմ՝ սասունցիները ազատ են։",
                "pause_after": 2.5,
            },
            {
                "character": "Uncle",
                "text": "Ո՞ւր ես գնում, Դավի՛թ ջան։ Կորած կմնաս այնտեղ։ Մելիքի բանակը հարյուր հազար մարդ ունի։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Քեռի Թորոս, ես Մհեր հերոսի որդին եմ, Սասունցու զավակ եմ։ Ոչ ոքից չե՛մ վախենում։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Դավիթը գնաց Մհերի գերեզմանի մոտ ու կանչեց հայրական սուրը՝ Կայծակին։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Թուր Կայծակին, Սասնա լավագույն սուրը, փայլատակեց Դավիթի ձեռքում ու ամբողջ Սասունը լուսավորեց։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Հա՛յ Կայծակ, ես եմ՝ Դավիթը, Մհերի որդին։ Եկ ինձ հետ, կռվենք Սասնա ազատության համար։",
                "pause_after": 3.0,
            },
            {
                "character": "Narrator",
                "text": "Դավիթը հեծավ իր Քուռկիկ Ջալալի կոչվող ձին, հայրենի ձին, արագ ինչպես քամին ու հավատարիմ ինչպես եղբայր։",
                "pause_after": 2.5,
            },
            {
                "character": "Uncle",
                "text": "Գնա՛, Դավի՛թ ջան, Աստված քեզ հետ։ Իմ սիրտը քեզ հետ է, թեև աչքերս լալիս են։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ժողովուրդը ճանապարհ բացեց Դավիթի համար։ «Կռվի՛ր, Դավի՛թ, Սասնա համա՛ր»,— կոչեցին ամեն կողմից։",
                "pause_after": 3.0,
            },
        ],
    },

    # ── EPISODE 4 ─────────────────────────────────────────────────────────────
    # The long journey to Msra — Davit arrives at Melik's great city
    4: {
        "number": 4,
        "title_en": "Erkark_Janapar",
        "title_hy": "Երկար Ճանապարհ",
        "music_intro_sec": 12,
        "music_volume": 0.11,
        "music_prompt": (
            "Journey interlude in the style of Haro Stepanyan's opera 'Sasuntsi Davit', symphonic "
            "travel theme, rhythmic orchestral movement, sweeping string sections, solitary poetic "
            "duduk and majestic kanun, steady adventurous progression across wide landscape, "
            "cinematic opera orchestration, instrumental only"
        ),
        "sfx": [
            _sfx("travel_wind",
                 "wind across open desert plains, distant and lonely, long journey atmosphere",
                 10, 0, 3, 0.22),
            _sfx("horse_gallop_steady",
                 "steady horse gallop over rocky mountain trail, continuing for a long distance",
                 10, 1, 0, 0.26),
            _sfx("city_gates_opening",
                 "enormous ancient wooden gates slowly creaking open, grand city entrance",
                 5, 5, 0, 0.40),
        ],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": "Դավիթը ճանապարհ ընկավ դեպի Մսրա Մելիքի երկիր։ Լեռներ, գետեր ու դաշտեր անցավ, բայց հետ չկանգնեց։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Նա անցավ Վանա ծովի ափերով, ապա՝ անապատի տաք ավազներով, ուր ոչ մի ստվեր չկար հանգստանալու։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ճանապարհը երկար ու ծանր էր, բայց Դավիթը կանգ չառավ. Հայաստանը թիկունքում էր, ազատությունը՝ առջևում։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ու ապա հեռվում երևաց մի հսկա քաղաք. բարձր պարիսպներ, ոսկե գմբեթներ՝ Մսրա Մելիքի մայրաքաղաքը։",
                "pause_after": 2.0,
            },
            {
                "character": "Davit",
                "text": "Ահա Մելիքի քաղաքը։ Միայն Դավիթն ու մեկ Թուր Կայծակին, բայց Սասնա ուժն ու ճշմարտությունն ինձ հետ են։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Դռան պահակները ծիծաղեցին, երբ Դավիթին տեսան։ Երիտասարդ, կտրիճ, բայց տեսքով՝ հասարակ մի հայ պատանի։",
                "pause_after": 2.5,
            },
            {
                "character": "Messenger",
                "text": "Նայեցե՛ք, մի մենակ պատանի եկել է մեր մեծ քաղաքի դռների առջև։ Ետ դարձի՛ր, փոքրի՛կ, մինչև ուշ չէ։",
                "pause_after": 2.0,
            },
            {
                "character": "Narrator",
                "text": "Ու դռները բացվեցին, ու Դավիթը ոտք դրեց Մելիքի քաղաք՝ քաջ ու ազնիվ մտադրությամբ։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Հենց այդ ժամանակ, քաղաքի բարձր պատուհանից, Մելիքի դուստրը՝ Խանդութ Խաթունը, նայեց ներքև ու տեսավ Դավիթին։",
                "pause_after": 2.5,
            },
            {
                "character": "Khande",
                "text": "Ո՞վ է այս պատանին, որ մենակ, հպարտ մտավ այս մեր մեծ քաղաքը։ Ո՛չ վախ ունի, ո՛չ կաշկանդվածություն։ Ի՜նչ աչքեր ունի, ի՜նչ ուժ ունի։",
                "pause_after": 2.5,
            },
        ],
    },

    # ── EPISODE 5 ─────────────────────────────────────────────────────────────
    # Khande secretly warns Davit of her father's trap — unlikely alliance
    5: {
        "number": 5,
        "title_en": "Khanden",
        "title_hy": "Խանդութ Խաթունը",
        "music_intro_sec": 10,
        "music_volume": 0.10,
        "music_prompt": (
            "Night duet in the style of Haro Stepanyan's opera 'Sasuntsi Davit', soft operatic "
            "romance, lyric dynamic strings, gentle harp and delicate kanun dialogue, mysterious "
            "night-time aria style, warm acoustic landscape for two young hearts, emotional and "
            "deep harmony, instrumental only"
        ),
        "sfx": [
            _sfx("courtyard_fountain",
                 "gentle fountain water flowing in stone courtyard, peaceful garden ambience",
                 10, 0, 2, 0.20),
            _sfx("night_crickets",
                 "nighttime crickets and cicadas in warm southern night, secret meeting outside",
                 8, 4, 0, 0.18),
            _sfx("silk_footsteps",
                 "soft footsteps on stone, someone approaching quietly and carefully at night",
                 5, 2, -3, 0.18),
        ],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": "Խանդութ Խաթունը Մելիքի դուստրն էր, բայց բոլորովին նման չէր հորը։ Նա բարի էր, ազնիվ ու ատում էր անարդարությունը։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Երբ Դավիթը քաղաք մտավ, Խանդութ Խաթունը գաղտնի նրա մոտ եկավ ու ասաց. ",
                "pause_after": 2.0,
            },
            {
                "character": "Khande",
                "text": "Դու հայ ես, ես գիտեմ։ Ու գիտեմ, թե ինչ ես ուզում։ Բայց վտանգ կա, հա՛յ պատանի. հայրս արդեն ծուղակ է պատրաստել քեզ համար։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Ի՞նչ գիտես իմ մասին, Խանդո՛ւթ Խաթուն, ու ինչո՞ւ ես ինձ ասում այս կարևոր բանը։",
                "pause_after": 2.5,
            },
            {
                "character": "Khande",
                "text": "Որովհետև ես կողմ չեմ ստին ու բռնությանը։ Հայ ժողովուրդը ճիշտ է, Դավի՛թ, ու նրա բաժինը ծառայությունը չէ։ Զգո՛ւյշ եղիր վաղ առավոտյան՝ ծուղակն ուրիշ կողմից կգա։",
                "pause_after": 2.5,
            },
            {
                "character": "Khande",
                "text": "Ես տեսել եմ շատ ասպետների, որ եկել են այս քաղաք ու հպարտությամբ գնացել, բայց քո աչքերում ես տեսնում եմ ճշմարիտ ուժ, ոչ միայն զենքի, այլև սրտի։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Շնորհակա՛լ եմ, Խանդո՛ւթ Խաթուն։ Դու ազնիվ ու քաջ ես, Մելիքի դստեր պատիվ ունես, բայց Մելիքի ճամփով չես գնում։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Այդ գիշեր Խանդութ Խաթունը ճշմարտությունն ասաց, ու Դավիթը սրտով հիշեց նրա բոլոր բառերը։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Եվ Դավիթը Թուր Կայծակին ձեռքին, պատրաստ ու զգոն, սպասեց Մելիքի առաջին հարձակմանը։",
                "pause_after": 3.0,
            },
        ],
    },

    # ── EPISODE 6 ─────────────────────────────────────────────────────────────
    # Davit defeats wave after wave of Melik's army — alone against thousands
    6: {
        "number": 6,
        "title_en": "Davit_vs_Melikee_Banak",
        "title_hy": "Դավիթն ընդդեմ Մելիքի Բանակի",
        "music_intro_sec": 8,
        "music_volume": 0.13,
        "music_prompt": (
            "Battle scene in the style of Haro Stepanyan's opera 'Sasuntsi Davit', fierce battle "
            "opera segment, heavy orchestral percussion, thundering timpani and wild dhol, "
            "cacophonous heroic zurna, dramatic operatic brass counterpoint, intense combat action "
            "music representing one against thousands, instrumental only"
        ),
        "sfx": [
            _sfx("army_marching",
                 "large army of hundreds marching on stone, war drums, shields clanking, approaching",
                 10, 0, -6, 0.38),
            _sfx("battle_clash_swords",
                 "swords clashing, battle sounds, metallic impacts, one man fighting many",
                 12, 2, 2, 0.42),
            _sfx("thunderous_blow",
                 "single massive impact like a hammer striking stone, ground trembling, heroic strength",
                 4, 4, 1, 0.40),
            _sfx("army_retreating",
                 "soldiers running away in panic, chaotic footsteps fleeing, defeated army",
                 6, 6, 1, 0.32),
        ],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": "Մելիքը Դավիթի մասին լսեց ու կատաղեց. ուղարկեց հարյուր ձիավոր Դավիթի դեմ։",
                "pause_after": 2.5,
            },
            {
                "character": "Melik",
                "text": "Մի հայ պատանի ոտք դրեց իմ քաղաք։ Ո՞ւմ կուղարկեք՝ կա՛մ գլուխը, կա՛մ ոտքերը կտրած ետ կբերեք։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Հարյուր ձիավոր ելան Դավիթի դեմ։ Բայց Դավիթը ո՛չ ետ քաշվեց, ո՛չ վախեցավ. Թուր Կայծակին ձեռքին՝ քայլեց առաջ։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ու ի՜նչ մեծ ուժ ուներ Դավիթը. մի հարվածով, երկու հարվածով՝ Մելիքի բոլոր ձիավորները ցրվեցին ու փախան։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Ե՛տ կացեք ու Մելիքին ասե՛ք. սասունցիները ոչ ոքի ծառա չե՛ն ու ծառա չե՛ն լինի։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Մելիքը ուղարկեց ևս մի մեծ բանակ՝ հազարավոր հետևակներ, բայց Դավիթը բոլորին կոտորեց ու ցրեց։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Դավիթն էլ ահա սարի գագաթին կանգնած՝ գոռում է վիշապի նման։",
                "pause_after": 1.5,
            },
            {
                "type": "music_insert",
                "filename": "davit_battle_cry_aria.mp3",
                "label": "Davit's battle-cry aria — sung in the style of Haro Stepanyan's opera",
            },
            {
                "character": "Narrator",
                "text": "Ասում են՝ երբ Դավիթը զայրացավ, մի հարվածով ապառաժ ժայռ պառակտեց կիսատ, ցույց տալով բոլորին, թե ինչ ուժ ունի Սասնա որդին։",
                "pause_after": 2.5,
            },
            {
                "character": "Melik",
                "text": "Ո՞վ է այս Դավիթ կոչվածը՝ մի հասարակ հայ, որ հազարավորների բանակը ոչնչացրեց։ Ե՞ս ինքս պիտի գնամ նրա դեմ։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ու Մելիքը հասկացավ, որ Դավիթը հասարակ մարդ չէ, ու զենք վերցրեց նրա հետ կռվելու համար։",
                "pause_after": 3.0,
            },
        ],
    },

    # ── EPISODE 7 ─────────────────────────────────────────────────────────────
    # The final duel — Davit vs Melik himself
    7: {
        "number": 7,
        "title_en": "Mets_Paykar",
        "title_hy": "Մեծ Պայքար",
        "music_intro_sec": 8,
        "music_volume": 0.14,
        "music_prompt": (
            "Grand operatic climax, directly inspired by Haro Stepanyan's opera 'Sasuntsi Davit', "
            "monumental full brass ensemble, frantic orchestral string battles, epic dramatic theme "
            "of ultimate justice, building to a massive triumphant resolution, instrumental only"
        ),
        "sfx": [
            _sfx("epic_thunder",
                 "single powerful thunder boom echoing through mountains, dramatic confrontation",
                 6, 0, 0, 0.42),
            _sfx("duel_swords",
                 "two swords clashing in epic duel, powerful metallic strikes, one on one battle",
                 14, 2, 2, 0.45),
            _sfx("armor_shatter",
                 "heavy metal armor cracking and shattering under a powerful blow, dramatic impact",
                 5, 4, 0, 0.38),
            _sfx("victory_horn",
                 "triumphant horn blast ringing out across the plains, battle won, hero victorious",
                 8, 6, 3, 0.42),
        ],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": "Վերջապես Մելիքն ինքը եկավ Դավիթի դեմ՝ ձիով, ոսկե զրահով, հպարտ ու ահեղ։",
                "pause_after": 2.5,
            },
            {
                "character": "Melik",
                "text": "Դավի՛թ, ես Մսրա Մելիքն եմ։ Ինձ ոչ ոք հաղթել չի կարողացել։ Ծնկի՛ր և կյանք կշնորհեմ քեզ։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Մելի՛ք, սասունցիները ծունկ չեն չոքում ոչ ոքի առջև։ Ու ես ծառայի պես ծնկաչոք չե՛մ լինելու։ Ե՛կ, կռվե՛նք։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Կռիվը սկսվեց. ծանր ու ահեղ մի կռիվ, ինչպիսին Մսրա Մելիքն իր ամբողջ կյանքում չէր տեսել։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Երեք օր ու երեք գիշեր տևեց կռիվը, ու երկիրն ամբողջ դողում էր նրանց հարվածներից։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Թուր Կայծակին Դավիթի ձեռքում փայլատակեց, ու Մելիքի ծանր զրահը կտրվեց. Մելիքը ծնկի ընկավ։",
                "pause_after": 2.5,
            },
            {
                "character": "Melik",
                "text": "Բա՛վ է, Դավի՛թ, բա՛վ է։ Ուժեղ ես, գիտեմ։ Ի՜նչ անհավանական ուժ ունես։ Ե՛տ գնա, Սասնայից այլևս ոչինչ չեմ ուզի և չեմ պահանջի։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Արի՛, Մելի՛ք, ու երդվի՛ր. հայ ժողովուրդը ազատ է ու ազատ կմնա։ Ոչ մի սասունցի ոչ մի հարկ ու ծառայություն ոչ ոքի չի տա։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Դավիթը կարող էր սպանել Մելիքին, բայց ողորմեց նրան, որովհետև իսկական հերոսը ուժը ողորմությամբ է չափում, ոչ թե դաժանությամբ։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Մելիքը երդվեց ու հեռացավ, ու Դավիթը Թուր Կայծակին բարձրացրեց. ամբողջ Մսրան ու ամբողջ հայ աշխարհը լռեց, իսկ հետո ուրախ ցնծաց։",
                "pause_after": 3.0,
            },
        ],
    },

    # ── EPISODE 8 ─────────────────────────────────────────────────────────────
    # Davit returns to Sasun — celebration, freedom, happy ending
    8: {
        "number": 8,
        "title_en": "Veradardz_Sasun",
        "title_hy": "Վերադարձ Սասուն",
        "music_intro_sec": 15,
        "music_volume": 0.13,
        "music_prompt": (
            "Finale chorus in the style of Haro Stepanyan's opera 'Sasuntsi Davit', grand operatic "
            "finale, rich orchestral celebration anthem, joyful dynamic symphonic strings, triumphant "
            "church bells combined with dhol and duduk epic folklore fusion, bright warm celebratory "
            "finish fit for a legendary epic, instrumental only"
        ),
        "sfx": [
            _sfx("highland_dawn_birds",
                 "birds singing at dawn in the Armenian highlands, peaceful mountain morning",
                 10, 0, 2, 0.22),
            _sfx("sasun_crowd_joy",
                 "joyful Armenian village crowd cheering and celebrating, women singing, children laughing",
                 10, 3, 0, 0.38),
            _sfx("celebration_bells",
                 "church bells ringing joyfully across the mountain village, triumphant celebration",
                 10, 5, 0, 0.40),
            _sfx("wedding_dance_drum",
                 "festive Armenian dhol and zurna dance rhythm, wedding celebration atmosphere",
                 10, 7, 0, 0.30),
        ],
        "voice_lines": [
            {
                "character": "Narrator",
                "text": "Դավիթը ճանապարհ ընկավ դեպի Սասուն։ Ու ամեն լեռ, ամեն ձոր ու ամեն ծառ ողջունում էր նրան, կարծես գիտեին, թե ինչ է արել Դավիթը։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ու երբ Սասնա ժողովուրդը լսեց, որ Դավիթը գալիս է, ամենքը ճամփա ելան. ծեր ու երիտասարդ, փոքր ու մեծ, ամեն ոք ելավ ու ուրախ սպասեց։",
                "pause_after": 2.5,
            },
            {
                "character": "Uncle",
                "text": "Դավի՛թ ջան, ողջ-առո՛ղջ եկար։ Ես ասում էի՝ կորար-գնացիր, բայց ա՜հ, Դավի՛թը հաղթե՛ց, հաղթե՛ց, հաղթե՛ց։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Քեռի՛ Թորոս, Սասո՛ւն, ես ետ եկա։ Ու Մելիքը երդվեց՝ ոչ մի ծառայություն, ոչ մի ոսկի ու արծաթ, ոչ մի բռնություն Սասնա վրա այլևս չի լինի։ Ազա՛տ ենք։",
                "pause_after": 3.0,
            },
            {
                "character": "Narrator",
                "text": "Դավիթի հետևից, հեռվից, եկավ նաև Խանդութ Խաթունը, որ թողեց հոր քաղաքը՝ Դավիթի ու ազատության կողքին մնալու համար։",
                "pause_after": 2.5,
            },
            {
                "character": "Khande",
                "text": "Դավի՛թ, ես եկա մնալու, քո ժողովրդի, քո լեռների ու քո ազատության մեջ։ Այստեղ է իմ սիրտը հիմա։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ու Սասունը ծաղկեց ու ցնծաց, ու Դավիթի անունով երգն ու ծառը, ձորն ու լեռը, ու ամեն ինչ ուրախ հնչեցին, ու հայ ժողովուրդը ազատ մնաց։",
                "pause_after": 2.5,
            },
            {
                "character": "Narrator",
                "text": "Ասում են՝ Սասունցի Դավիթը դեռ ապրում է Սասունի լեռներում. ու ամեն անգամ, երբ հայ ժողովուրդը կանչի, նա իր կայծակ սրով դուրս կգա ու կպաշտպանի։",
                "pause_after": 2.5,
            },
            {
                "character": "Davit",
                "text": "Սասո՛ւն, Մա՛յր Հայրենիք։ Ես ձեր Դավիթն եմ, հավետ ձեզ հետ եմ։",
                "pause_after": 3.0,
            },
            {
                "character": "Narrator",
                "text": "Եվ ամեն հայ երեխա, ամեն ծեր ու երիտասարդ, Սասունցի Դավիթի անունն ասելիս ուժ, քաջություն ու հույս է արթնացնում իր սրտում։",
                "pause_after": 4.0,
            },
        ],
    },

}
