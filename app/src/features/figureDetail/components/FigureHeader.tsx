import { StyleSheet, Text, View } from "react-native";
import type { Figure } from "../../../types/figure.types";

type FigureHeaderProps = {
  readonly figure: Figure;
};

export const FigureHeader = ({ figure }: FigureHeaderProps): React.JSX.Element => {
  const initial = figure.title.charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      <View style={styles.coverPlaceholder}>
        <Text style={styles.coverInitial}>{initial}</Text>
      </View>
      <Text style={styles.title}>{figure.title}</Text>
      {figure.description ? <Text style={styles.description}>{figure.description}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 8,
    padding: 20,
  },
  coverPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 16,
    backgroundColor: "#d0d4f5",
    alignItems: "center",
    justifyContent: "center",
  },
  coverInitial: {
    fontSize: 48,
    fontWeight: "700",
    color: "#3d3f8f",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  description: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 16,
  },
});
