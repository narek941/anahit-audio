import { RequireAuth } from "../../src/features/auth/components/RequireAuth";
import { RecordingsScreen } from "../../src/features/recordings/screens/RecordingsScreen";

const Route = (): React.JSX.Element => (
  <RequireAuth>
    <RecordingsScreen />
  </RequireAuth>
);

export default Route;
