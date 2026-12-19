import {
  useAudioPlayer as useExpoAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import { useCallback, useEffect, useRef } from "react";

type UseAudioPlayerResult = {
  readonly isPlaying: boolean;
  readonly currentTime: number;
  readonly duration: number;
  readonly play: VoidFunction;
  readonly pause: VoidFunction;
  readonly seek: (seconds: number) => void;
};

// One player instance lives for the whole detail screen; selecting a different
// episode calls player.replace() instead of mounting a second player, which is
// what keeps playback to exactly one episode at a time.
export const useAudioPlayer = (audioUrl: string | null): UseAudioPlayerResult => {
  const player = useExpoAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const loadedUrlRef = useRef<string | null>(null);

  useEffect(() => {
    // Guards against React Strict Mode's double effect invocation, which
    // otherwise fires replace()+play() twice back-to-back and races the
    // underlying media element into an errored state.
    if (audioUrl && loadedUrlRef.current !== audioUrl) {
      loadedUrlRef.current = audioUrl;
      player.replace(audioUrl);
      player.play();
    }
  }, [audioUrl, player]);

  const play = useCallback((): void => player.play(), [player]);
  const pause = useCallback((): void => player.pause(), [player]);
  const seek = useCallback(
    (seconds: number): void => {
      if (Number.isFinite(seconds)) {
        void player.seekTo(seconds);
      }
    },
    [player]
  );

  return {
    isPlaying: status.playing,
    currentTime: status.currentTime,
    duration: status.duration,
    play,
    pause,
    seek,
  };
};
