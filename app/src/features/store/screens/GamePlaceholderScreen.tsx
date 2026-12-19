import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MOCK_GAMES } from "../constants/mockGames";

type GamePlaceholderScreenProps = {
  readonly gameId: string;
};

export const GamePlaceholderScreen = ({ gameId }: GamePlaceholderScreenProps): React.JSX.Element => {
  const game = MOCK_GAMES.find((candidate) => candidate.id === gameId);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.iconPlaceholder}>
        <Text style={styles.iconText}>🎲</Text>
      </View>
      <Text style={styles.title}>{game?.title ?? "Game"}</Text>
      <Text style={styles.description}>{game?.description}</Text>
      <Text style={styles.comingSoon}>Coming soon</Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 8,
  },
  iconPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: "#d0d4f5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  iconText: {
    fontSize: 44,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  description: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  comingSoon: {
    fontSize: 13,
    color: "#3d5af1",
    fontWeight: "600",
    marginTop: 16,
  },
});
