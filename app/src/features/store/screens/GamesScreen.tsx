import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GameCard } from "../components/GameCard";
import { MOCK_GAMES } from "../constants/mockGames";
import type { Game } from "../../../types/storeContent.types";

export const GamesScreen = (): React.JSX.Element => {
  const router = useRouter();

  const handleSelectGame = (gameId: Game["id"]): void => {
    router.push(`/store/games/${gameId}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={MOCK_GAMES}
        keyExtractor={(game) => game.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={<Text style={styles.title}>Games</Text>}
        renderItem={({ item }) => <GameCard game={item} onPress={handleSelectGame} />}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12,
  },
});
