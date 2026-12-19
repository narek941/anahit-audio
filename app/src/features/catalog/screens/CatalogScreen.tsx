import { useRouter } from "expo-router";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FigureList } from "../components/FigureList";
import { useFigures } from "../hooks/useFigures";

export const CatalogScreen = (): React.JSX.Element => {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useFigures();

  const handleSelectFigure = (slug: string): void => {
    router.push(`/figure/${slug}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <FigureList
        isLoading={isLoading}
        isError={isError}
        figures={data}
        onRetry={refetch}
        onSelectFigure={handleSelectFigure}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
