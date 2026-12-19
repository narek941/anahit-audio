import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { ParentalSettings, UpdateParentalSettingsInput } from "../../../types/childProfile.types";

type ParentalSettingsFormProps = {
  readonly settings: ParentalSettings;
  readonly isSubmitting: boolean;
  readonly onSave: (input: UpdateParentalSettingsInput) => void;
};

// Not enforced on any device yet (no hardware exists) — persisted now so the
// value is ready the moment a box can actually read it.
export const ParentalSettingsForm = ({
  settings,
  isSubmitting,
  onSave,
}: ParentalSettingsFormProps): React.JSX.Element => {
  const [volumeLimitPercent, setVolumeLimitPercent] = useState(String(settings.volumeLimitPercent));
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState(
    settings.sleepTimerMinutes !== null ? String(settings.sleepTimerMinutes) : ""
  );
  const [dailyListeningLimitMinutes, setDailyListeningLimitMinutes] = useState(
    settings.dailyListeningLimitMinutes !== null ? String(settings.dailyListeningLimitMinutes) : ""
  );

  const handleSave = (): void => {
    const parsedVolume = Math.min(Math.max(Number(volumeLimitPercent) || 0, 0), 100);

    onSave({
      volumeLimitPercent: parsedVolume,
      sleepTimerMinutes: sleepTimerMinutes.trim() ? Number(sleepTimerMinutes) : null,
      dailyListeningLimitMinutes: dailyListeningLimitMinutes.trim()
        ? Number(dailyListeningLimitMinutes)
        : null,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.field}>
        <Text style={styles.label}>Volume limit (%)</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={volumeLimitPercent}
          onChangeText={setVolumeLimitPercent}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Sleep timer (minutes, blank = off)</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={sleepTimerMinutes}
          onChangeText={setSleepTimerMinutes}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Daily listening limit (minutes, blank = off)</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={dailyListeningLimitMinutes}
          onChangeText={setDailyListeningLimitMinutes}
        />
      </View>

      <Pressable style={styles.button} onPress={handleSave} disabled={isSubmitting}>
        {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    padding: 16,
    backgroundColor: "#f5f5f7",
    borderRadius: 12,
  },
  field: {
    gap: 4,
  },
  label: {
    fontSize: 13,
    color: "#666",
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#d0d0d0",
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#3d5af1",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
