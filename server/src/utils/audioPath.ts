import { AUDIO_MOUNT_PREFIX, type StorySlug } from "../constants/paths";

const pad = (n: number): string => String(n).padStart(2, "0");

export const buildEpisodeAudioUrl = (
  storySlug: StorySlug,
  episodeNumber: number,
  storyName: string,
  titleEn: string
): string => {
  const filename = `${pad(episodeNumber)}_${storyName}_${titleEn}.mp3`;
  return `${AUDIO_MOUNT_PREFIX}/${storySlug}/ep${pad(episodeNumber)}/${filename}`;
};

export const buildFullAudioUrl = (storySlug: StorySlug, storyName: string): string =>
  `${AUDIO_MOUNT_PREFIX}/${storySlug}/${storyName}_FULL.mp3`;
