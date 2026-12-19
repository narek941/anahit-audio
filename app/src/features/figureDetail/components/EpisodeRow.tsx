import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Episode } from "../../../types/figure.types";

type EpisodeRowProps = {
  readonly episode: Episode;
  readonly isSelected: boolean;
  readonly isPlaying: boolean;
  readonly onPress: (episodeNumber: number) => void;
};

export const EpisodeRow = ({
  episode,
  isSelected,
  isPlaying,
  onPress,
}: EpisodeRowProps): React.JSX.Element => {
  const handlePress = (): void => onPress(episode.number);
  const icon = isSelected && isPlaying ? "⏸" : "▶";

  return (
    <Pressable
      style={[styles.row, isSelected ? styles.rowSelected : null]}
      onPress={handlePress}
    >
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.textContainer}>
        <Text style={styles.number}>Episode {episode.number}</Text>
        <Text style={styles.title}>{episode.titleHy}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e0e0e0",
  },
  rowSelected: {
    backgroundColor: "#f0f1fb",
  },
  icon: {
    fontSize: 18,
    width: 24,
    textAlign: "center",
    color: "#3d5af1",
  },
  textContainer: {
    flex: 1,
  },
  number: {
    fontSize: 12,
    color: "#999",
  },
  title: {
    fontSize: 15,
    fontWeight: "500",
  },
});
