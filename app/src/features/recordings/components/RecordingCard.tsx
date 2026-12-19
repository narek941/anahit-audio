import { StyleSheet, Text, View } from "react-native";
import { RECORDING_KIND_LABELS } from "../constants/recordingKinds";
import type { Recording } from "../../../types/recording.types";

type RecordingCardProps = {
  readonly recording: Recording;
  readonly assignedFigureTitle: string | null;
};

export const RecordingCard = ({
  recording,
  assignedFigureTitle,
}: RecordingCardProps): React.JSX.Element => (
  <View style={styles.card}>
    <View style={styles.iconPlaceholder}>
      <Text style={styles.iconText}>🎙️</Text>
    </View>
    <View style={styles.textContainer}>
      <Text style={styles.title}>{recording.title}</Text>
      <Text style={styles.meta}>
        {RECORDING_KIND_LABELS[recording.kind]} · {recording.recordedBy} · {recording.durationLabel}
      </Text>
      <Text style={styles.assignment}>
        {assignedFigureTitle ? `Assigned to ${assignedFigureTitle}` : "Not assigned to a figure"}
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f5f5f7",
  },
  iconPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#d0d4f5",
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 20,
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  meta: {
    fontSize: 12,
    color: "#666",
  },
  assignment: {
    fontSize: 12,
    color: "#3d5af1",
    fontWeight: "600",
  },
});
