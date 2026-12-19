import { RequireAuth } from "../../src/features/auth/components/RequireAuth";
import { PairBoxScreen } from "../../src/features/box/screens/PairBoxScreen";

const Route = (): React.JSX.Element => (
  <RequireAuth>
    <PairBoxScreen />
  </RequireAuth>
);

export default Route;
