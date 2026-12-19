import { RequireAuth } from "../../src/features/auth/components/RequireAuth";
import { BoxesScreen } from "../../src/features/box/screens/BoxesScreen";

const Route = (): React.JSX.Element => (
  <RequireAuth>
    <BoxesScreen />
  </RequireAuth>
);

export default Route;
