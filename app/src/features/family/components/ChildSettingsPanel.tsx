import { ActivityIndicator, Text, View, StyleSheet } from "react-native";
import { ParentalSettingsForm } from "./ParentalSettingsForm";
import { useParentalSettings, useUpdateParentalSettings } from "../hooks/useParentalSettings";

type ChildSettingsPanelProps = {
  readonly childId: string;
};

export const ChildSettingsPanel = ({ childId }: ChildSettingsPanelProps): React.JSX.Element => {
  const { data: settings, isLoading, isError } = useParentalSettings(childId);
  const updateSettings = useUpdateParentalSettings(childId);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  if (isError || !settings) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Couldn't load settings for this child.</Text>
      </View>
    );
  }

  return (
    <ParentalSettingsForm
      key={settings.updatedAt}
      settings={settings}
      isSubmitting={updateSettings.isPending}
      onSave={(input) => updateSettings.mutate(input)}
    />
  );
};

const styles = StyleSheet.create({
  centered: {
    padding: 16,
    alignItems: "center",
  },
  message: {
    fontSize: 13,
    color: "#666",
  },
});
