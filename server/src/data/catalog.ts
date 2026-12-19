import { buildEpisodeAudioUrl, buildFullAudioUrl } from "../utils/audioPath";
import type { Figure } from "../types/figure.types";

// Transcribed by hand from anahit/config.py and sasuntsi_davit/config.py
// (STORY_NAME, EPISODES[n].title_en, EPISODES[n].title_hy, EPISODES[n].number).
// Not auto-generated: config.py is audio-production config, not a product catalog,
// and price/description/coverImageUrl have no equivalent there.

const ANAHIT_STORY_NAME = "Anahit";
const SASUNTSI_DAVIT_STORY_NAME = "Sasuntsi_Davit";

export const CATALOG: readonly Figure[] = [
  {
    slug: "anahit",
    storyName: ANAHIT_STORY_NAME,
    title: "Anahit",
    description:
      "A princess who must outsmart a king to save her people, told in eight episodes of Armenian folklore.",
    priceCents: null,
    coverImageUrl: null,
    fullAudioUrl: buildFullAudioUrl("anahit", ANAHIT_STORY_NAME),
    episodes: [
      { number: 1, titleEn: "The_Secret_of_the_Spring", titleHy: "Աղբյուրի Գաղտնիքը", audioUrl: buildEpisodeAudioUrl("anahit", 1, ANAHIT_STORY_NAME, "The_Secret_of_the_Spring") },
      { number: 2, titleEn: "Anahits_Wise_Condition", titleHy: "Անահիտի Իմաստուն Պայմանը", audioUrl: buildEpisodeAudioUrl("anahit", 2, ANAHIT_STORY_NAME, "Anahits_Wise_Condition") },
      { number: 3, titleEn: "The_Song_of_the_Golden_Threads", titleHy: "Ոսկե Թելերի Երգը", audioUrl: buildEpisodeAudioUrl("anahit", 3, ANAHIT_STORY_NAME, "The_Song_of_the_Golden_Threads") },
      { number: 4, titleEn: "The_Royal_Weaver_and_the_Dark_Trap", titleHy: "Թագավորական Գորգագործն ու Մութ Ծուղակը", audioUrl: buildEpisodeAudioUrl("anahit", 4, ANAHIT_STORY_NAME, "The_Royal_Weaver_and_the_Dark_Trap") },
      { number: 5, titleEn: "The_Language_of_Secret_Patterns", titleHy: "Գաղտնի Նախշերի Լեզուն", audioUrl: buildEpisodeAudioUrl("anahit", 5, ANAHIT_STORY_NAME, "The_Language_of_Secret_Patterns") },
      { number: 6, titleEn: "The_Queen_Who_Could_Read", titleHy: "Կարդացող Թագուհին", audioUrl: buildEpisodeAudioUrl("anahit", 6, ANAHIT_STORY_NAME, "The_Queen_Who_Could_Read") },
      { number: 7, titleEn: "The_Rescue", titleHy: "Ազատումը", audioUrl: buildEpisodeAudioUrl("anahit", 7, ANAHIT_STORY_NAME, "The_Rescue") },
      { number: 8, titleEn: "The_Return", titleHy: "Վերադարձ", audioUrl: buildEpisodeAudioUrl("anahit", 8, ANAHIT_STORY_NAME, "The_Return") },
    ],
  },
  {
    slug: "sasuntsi_davit",
    storyName: SASUNTSI_DAVIT_STORY_NAME,
    title: "Sasuntsi Davit",
    description:
      "The Armenian epic hero of Sasun, told in eight episodes of courage, prophecy, and battle against Msra Melik.",
    priceCents: null,
    coverImageUrl: null,
    fullAudioUrl: buildFullAudioUrl("sasuntsi_davit", SASUNTSI_DAVIT_STORY_NAME),
    episodes: [
      { number: 1, titleEn: "Sasuni_Yerekhane", titleHy: "Սասնա Երեխան", audioUrl: buildEpisodeAudioUrl("sasuntsi_davit", 1, SASUNTSI_DAVIT_STORY_NAME, "Sasuni_Yerekhane") },
      { number: 2, titleEn: "Meliki_Namane", titleHy: "Մելիքի Նամակը", audioUrl: buildEpisodeAudioUrl("sasuntsi_davit", 2, SASUNTSI_DAVIT_STORY_NAME, "Meliki_Namane") },
      { number: 3, titleEn: "Davit_Konum_E", titleHy: "Դավիթը Կռվի Է Գնում", audioUrl: buildEpisodeAudioUrl("sasuntsi_davit", 3, SASUNTSI_DAVIT_STORY_NAME, "Davit_Konum_E") },
      { number: 4, titleEn: "Erkark_Janapar", titleHy: "Երկար Ճանապարհ", audioUrl: buildEpisodeAudioUrl("sasuntsi_davit", 4, SASUNTSI_DAVIT_STORY_NAME, "Erkark_Janapar") },
      { number: 5, titleEn: "Khanden", titleHy: "Խանդութ Խաթունը", audioUrl: buildEpisodeAudioUrl("sasuntsi_davit", 5, SASUNTSI_DAVIT_STORY_NAME, "Khanden") },
      { number: 6, titleEn: "Davit_vs_Melikee_Banak", titleHy: "Դավիթն ընդդեմ Մելիքի Բանակի", audioUrl: buildEpisodeAudioUrl("sasuntsi_davit", 6, SASUNTSI_DAVIT_STORY_NAME, "Davit_vs_Melikee_Banak") },
      { number: 7, titleEn: "Mets_Paykar", titleHy: "Մեծ Պայքար", audioUrl: buildEpisodeAudioUrl("sasuntsi_davit", 7, SASUNTSI_DAVIT_STORY_NAME, "Mets_Paykar") },
      { number: 8, titleEn: "Veradardz_Sasun", titleHy: "Վերադարձ Սասուն", audioUrl: buildEpisodeAudioUrl("sasuntsi_davit", 8, SASUNTSI_DAVIT_STORY_NAME, "Veradardz_Sasun") },
    ],
  },
];
