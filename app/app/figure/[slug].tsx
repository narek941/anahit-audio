import { useLocalSearchParams } from "expo-router";
import { FigureDetailScreen } from "../../src/features/figureDetail/screens/FigureDetailScreen";

const FigureDetailRoute = (): React.JSX.Element => {
  const { slug } = useLocalSearchParams<{ slug: string }>();

  return <FigureDetailScreen slug={slug} />;
};

export default FigureDetailRoute;
