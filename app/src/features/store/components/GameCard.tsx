import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Game } from "../../../types/storeContent.types";

type GameCardProps = {
  readonly game: Game;
  readonly onPress: (gameId: Game["id"]) => void;
};

export const GameCard = ({ game, onPress }: GameCardProps): React.JSX.Element => {
  const handlePress = (): void => onPress(game.id);

  return (
    <Pressable style={styles.card} onPress={handlePress}>
      <View style={styles.iconPlaceholder}>
        <Text style={styles.iconText}>🎲</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{game.title}</Text>
        <Text style={styles.description}>{game.description}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f5f5f7",
  },
  iconPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#d0d4f5",
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 22,
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  description: {
    fontSize: 13,
    color: "#666",
  },
});
