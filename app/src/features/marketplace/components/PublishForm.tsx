import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

// Mock only — no publishing pipeline exists yet (Phase 6: moderation, revenue
// share). This just proves out the "creator submits content" interaction.
export const PublishForm = (): React.JSX.Element => {
  const [title, setTitle] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (): void => {
    if (!title.trim()) {
      return;
    }
    setSubmitted(true);
    setTitle("");
  };

  if (submitted) {
    return (
      <View style={styles.container}>
        <Text style={styles.confirmation}>
          Thanks! Your submission is queued for review. (Mock — no real review pipeline yet.)
        </Text>
        <Pressable onPress={() => setSubmitted(false)}>
          <Text style={styles.link}>Submit another</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Publish your content</Text>
      <TextInput
        style={styles.input}
        placeholder="Title of your story, song, or lesson"
        value={title}
        onChangeText={setTitle}
      />
      <Pressable style={styles.button} onPress={handleSubmit} disabled={!title.trim()}>
        <Text style={styles.buttonText}>Submit</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
    padding: 16,
    backgroundColor: "#f5f5f7",
    borderRadius: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#d0d0d0",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#3d5af1",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  confirmation: {
    fontSize: 14,
    color: "#2f7a3d",
  },
  link: {
    fontSize: 13,
    color: "#3d5af1",
    fontWeight: "600",
  },
});
