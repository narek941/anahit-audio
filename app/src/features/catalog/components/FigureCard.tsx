import { Pressable, StyleSheet, Text, View } from "react-native";
import type { FigureSummary } from "../../../types/figure.types";

type FigureCardProps = {
  readonly figure: FigureSummary;
  readonly onPress: (slug: string) => void;
};

export const FigureCard = ({ figure, onPress }: FigureCardProps): React.JSX.Element => {
  const handlePress = (): void => onPress(figure.slug);
  const initial = figure.title.charAt(0).toUpperCase();

  return (
    <Pressable style={styles.card} onPress={handlePress}>
      <View style={styles.coverPlaceholder}>
        <Text style={styles.coverInitial}>{initial}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{figure.title}</Text>
        {figure.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {figure.description}
          </Text>
        ) : null}
        <Text style={styles.episodeCount}>{figure.episodeCount} episodes</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f5f5f7",
  },
  coverPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: "#d0d4f5",
    alignItems: "center",
    justifyContent: "center",
  },
  coverInitial: {
    fontSize: 28,
    fontWeight: "700",
    color: "#3d3f8f",
  },
  textContainer: {
    flex: 1,
    gap: 4,
    justifyContent: "center",
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
  },
  description: {
    fontSize: 13,
    color: "#666",
  },
  episodeCount: {
    fontSize: 12,
    color: "#999",
  },
});
