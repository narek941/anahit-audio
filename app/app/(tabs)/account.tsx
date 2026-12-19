import { RequireAuth } from "../../src/features/auth/components/RequireAuth";
import { AccountScreen } from "../../src/features/account/screens/AccountScreen";

const AccountRoute = (): React.JSX.Element => (
  <RequireAuth>
    <AccountScreen />
  </RequireAuth>
);

export default AccountRoute;
