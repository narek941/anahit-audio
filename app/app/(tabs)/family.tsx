import { RequireAuth } from "../../src/features/auth/components/RequireAuth";
import { FamilyScreen } from "../../src/features/family/screens/FamilyScreen";

const FamilyRoute = (): React.JSX.Element => (
  <RequireAuth>
    <FamilyScreen />
  </RequireAuth>
);

export default FamilyRoute;
