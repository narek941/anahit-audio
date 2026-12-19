import { StyleSheet, Text, View } from "react-native";
import type { SyncStatus } from "../../../types/box.types";

// Text plus colour, never colour alone (plan §5 accessibility).
const LABELS: Record<SyncStatus, { text: string; bg: string; fg: string }> = {
  up_to_date: { text: "✓ Up to date", bg: "#e6f4ea", fg: "#1e6b34" },
  syncing: { text: "↻ Syncing", bg: "#fff4e0", fg: "#8a5a00" },
  offline: { text: "○ Box offline, will sync on charge", bg: "#f1f1f3", fg: "#555" },
  never_connected: { text: "○ Not connected yet", bg: "#f1f1f3", fg: "#555" },
};

export const SyncChip = ({ status }: { readonly status: SyncStatus }): React.JSX.Element => {
  const label = LABELS[status];
  return (
    <View style={[styles.chip, { backgroundColor: label.bg }]} accessibilityLabel={`Sync status: ${label.text}`}>
      <Text style={[styles.text, { color: label.fg }]}>{label.text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: { alignSelf: "flex-start", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  text: { fontSize: 12, fontWeight: "600" },
});
