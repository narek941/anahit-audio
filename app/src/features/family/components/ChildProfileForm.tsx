import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type ChildProfileFormProps = {
  readonly isSubmitting: boolean;
  readonly onSubmit: (displayName: string) => void;
};

export const ChildProfileForm = ({
  isSubmitting,
  onSubmit,
}: ChildProfileFormProps): React.JSX.Element => {
  const [displayName, setDisplayName] = useState("");

  const handleSubmit = (): void => {
    if (!displayName.trim()) {
      return;
    }
    onSubmit(displayName.trim());
    setDisplayName("");
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Child's name"
        value={displayName}
        onChangeText={setDisplayName}
      />
      <Pressable style={styles.button} onPress={handleSubmit} disabled={isSubmitting || !displayName.trim()}>
        {isSubmitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Add child</Text>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#d0d0d0",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  button: {
    backgroundColor: "#3d5af1",
    borderRadius: 8,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
