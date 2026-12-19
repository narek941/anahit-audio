import { useState } from "react";
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from "react-native";
import { formatDuration } from "../../../utils/formatDuration";

type AudioPlayerBarProps = {
  readonly title: string;
  readonly isPlaying: boolean;
  readonly currentTime: number;
  readonly duration: number;
  readonly onPlayPause: VoidFunction;
  readonly onSeek: (seconds: number) => void;
};

export const AudioPlayerBar = ({
  title,
  isPlaying,
  currentTime,
  duration,
  onPlayPause,
  onSeek,
}: AudioPlayerBarProps): React.JSX.Element => {
  const [trackWidth, setTrackWidth] = useState(0);
  const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  const handleTrackLayout = (event: LayoutChangeEvent): void => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  const handleSeekPress = (event: GestureResponderEvent): void => {
    const { locationX } = event.nativeEvent;
    if (trackWidth <= 0 || duration <= 0 || !Number.isFinite(locationX)) {
      return;
    }
    const fraction = Math.min(Math.max(locationX / trackWidth, 0), 1);
    onSeek(fraction * duration);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.controls}>
        <Pressable style={styles.playButton} onPress={onPlayPause}>
          <Text style={styles.playIcon}>{isPlaying ? "⏸" : "▶"}</Text>
        </Pressable>
        <Text style={styles.time}>{formatDuration(currentTime)}</Text>
        <Pressable style={styles.track} onLayout={handleTrackLayout} onPress={handleSeekPress}>
          <View style={styles.trackBackground}>
            <View style={[styles.trackFill, { width: `${progress * 100}%` }]} />
          </View>
        </Pressable>
        <Text style={styles.time}>{formatDuration(duration)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#e0e0e0",
    backgroundColor: "#fff",
    gap: 8,
  },
  title: {
    fontSize: 13,
    color: "#666",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#3d5af1",
    alignItems: "center",
    justifyContent: "center",
  },
  playIcon: {
    color: "#fff",
    fontSize: 15,
  },
  time: {
    fontSize: 12,
    color: "#999",
    width: 36,
    textAlign: "center",
  },
  track: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 10,
  },
  trackBackground: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "#e0e0e0",
    overflow: "hidden",
  },
  trackFill: {
    height: 4,
    backgroundColor: "#3d5af1",
  },
});
