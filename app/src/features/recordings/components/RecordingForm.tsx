import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { RECORDING_KIND_LABELS } from "../constants/recordingKinds";
import { useFigures } from "../../catalog/hooks/useFigures";
import type { Recording, RecordingKind } from "../../../types/recording.types";

const RECORDING_KINDS = Object.keys(RECORDING_KIND_LABELS) as RecordingKind[];

type RecordingFormProps = {
  readonly onSubmit: (recording: Recording) => void;
};

// Mock only — no microphone capture or upload pipeline exists yet (Phase 4).
// "Record" just creates a placeholder entry to prove out the assignment flow.
export const RecordingForm = ({ onSubmit }: RecordingFormProps): React.JSX.Element => {
  const { data: figures } = useFigures();
  const [title, setTitle] = useState("");
  const [recordedBy, setRecordedBy] = useState("");
  const [kind, setKind] = useState<RecordingKind>("bedtimeStory");
  const [assignedFigureSlug, setAssignedFigureSlug] = useState<string | null>(null);

  const handleSubmit = (): void => {
    if (!title.trim() || !recordedBy.trim()) {
      return;
    }

    onSubmit({
      id: `mock-${Date.now()}`,
      title: title.trim(),
      recordedBy: recordedBy.trim(),
      kind,
      durationLabel: "0:00",
      assignedFigureSlug,
    });

    setTitle("");
    setRecordedBy("");
    setAssignedFigureSlug(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Record something new</Text>

      <TextInput style={styles.input} placeholder="Title" value={title} onChangeText={setTitle} />
      <TextInput
        style={styles.input}
        placeholder="Your name"
        value={recordedBy}
        onChangeText={setRecordedBy}
      />

      <View style={styles.chipRow}>
        {RECORDING_KINDS.map((candidate) => {
          const isSelected = candidate === kind;
          return (
            <Pressable
              key={candidate}
              style={[styles.chip, isSelected ? styles.chipSelected : null]}
              onPress={() => setKind(candidate)}
            >
              <Text style={[styles.chipText, isSelected ? styles.chipTextSelected : null]}>
                {RECORDING_KIND_LABELS[candidate]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.subLabel}>Assign to a figure (optional)</Text>
      <View style={styles.chipRow}>
        <Pressable
          style={[styles.chip, assignedFigureSlug === null ? styles.chipSelected : null]}
          onPress={() => setAssignedFigureSlug(null)}
        >
          <Text style={[styles.chipText, assignedFigureSlug === null ? styles.chipTextSelected : null]}>
            None
          </Text>
        </Pressable>
        {(figures ?? []).map((figure) => {
          const isSelected = assignedFigureSlug === figure.slug;
          return (
            <Pressable
              key={figure.slug}
              style={[styles.chip, isSelected ? styles.chipSelected : null]}
              onPress={() => setAssignedFigureSlug(figure.slug)}
            >
              <Text style={[styles.chipText, isSelected ? styles.chipTextSelected : null]}>
                {figure.title}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={styles.button}
        onPress={handleSubmit}
        disabled={!title.trim() || !recordedBy.trim()}
      >
        <Text style={styles.buttonText}>🎙️ Record</Text>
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
  subLabel: {
    fontSize: 13,
    color: "#666",
    marginTop: 4,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#d0d0d0",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    backgroundColor: "#fff",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "#fff",
  },
  chipSelected: {
    backgroundColor: "#3d5af1",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
  },
  chipTextSelected: {
    color: "#fff",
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
