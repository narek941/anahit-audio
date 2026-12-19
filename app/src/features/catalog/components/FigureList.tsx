import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { FigureCard } from "./FigureCard";
import type { FigureSummary } from "../../../types/figure.types";

type FigureListProps = {
  readonly isLoading: boolean;
  readonly isError: boolean;
  readonly figures: FigureSummary[] | undefined;
  readonly onRetry: VoidFunction;
  readonly onSelectFigure: (slug: string) => void;
};

export const FigureList = ({
  isLoading,
  isError,
  figures,
  onRetry,
  onSelectFigure,
}: FigureListProps): React.JSX.Element => {
  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Couldn't load figures.</Text>
        <Text style={styles.retry} onPress={onRetry}>
          Tap to retry
        </Text>
      </View>
    );
  }

  if (!figures || figures.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>No figures yet — check back soon.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={figures}
      keyExtractor={(figure) => figure.slug}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => <FigureCard figure={item} onPress={onSelectFigure} />}
    />
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  message: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
  },
  retry: {
    fontSize: 15,
    color: "#3d5af1",
    fontWeight: "600",
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
});
