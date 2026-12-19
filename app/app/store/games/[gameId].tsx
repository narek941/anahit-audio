import { useLocalSearchParams } from "expo-router";
import { GamePlaceholderScreen } from "../../../src/features/store/screens/GamePlaceholderScreen";

const GameRoute = (): React.JSX.Element => {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();

  return <GamePlaceholderScreen gameId={gameId} />;
};

export default GameRoute;
