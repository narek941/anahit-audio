import { StyleSheet, Text, View } from "react-native";
import type { CategoryProgress } from "../../../types/learningStats.types";

type CategoryProgressBarProps = {
  readonly progress: CategoryProgress;
};

export const CategoryProgressBar = ({ progress }: CategoryProgressBarProps): React.JSX.Element => (
  <View style={styles.container}>
    <View style={styles.header}>
      <Text style={styles.category}>{progress.category}</Text>
      <Text style={styles.percent}>{progress.percent}%</Text>
    </View>
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${progress.percent}%` }]} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  category: {
    fontSize: 14,
    fontWeight: "600",
  },
  percent: {
    fontSize: 13,
    color: "#999",
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#e0e0e0",
    overflow: "hidden",
  },
  fill: {
    height: 8,
    backgroundColor: "#3d5af1",
  },
});
