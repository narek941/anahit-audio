import { RequireAuth } from "../../src/features/auth/components/RequireAuth";
import { LearningDashboardScreen } from "../../src/features/learning/screens/LearningDashboardScreen";

const LearnRoute = (): React.JSX.Element => (
  <RequireAuth>
    <LearningDashboardScreen />
  </RequireAuth>
);

export default LearnRoute;
