import { RequireAuth } from "../../src/features/auth/components/RequireAuth";
import { BoxDetailScreen } from "../../src/features/box/screens/BoxDetailScreen";

const Route = (): React.JSX.Element => (
  <RequireAuth>
    <BoxDetailScreen />
  </RequireAuth>
);

export default Route;
