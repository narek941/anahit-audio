import { RequireAuth } from "../../src/features/auth/components/RequireAuth";
import { LinkFigureScreen } from "../../src/features/box/screens/LinkFigureScreen";

const Route = (): React.JSX.Element => (
  <RequireAuth>
    <LinkFigureScreen />
  </RequireAuth>
);

export default Route;
