import { Pressable, StyleSheet, Text, View } from "react-native";
import { SyncChip } from "./SyncChip";
import { formatRelativeTime } from "../utils/formatRelativeTime";
import type { Box } from "../../../types/box.types";

type BoxCardProps = {
  readonly box: Box;
  readonly onPress: (id: string) => void;
};

export const BoxCard = ({ box, onPress }: BoxCardProps): React.JSX.Element => (
  <Pressable
    style={styles.card}
    onPress={() => onPress(box.id)}
    accessibilityRole="button"
    accessibilityLabel={`Open settings for ${box.name}`}
  >
    <View style={styles.header}>
      <Text style={styles.icon}>📦</Text>
      <View style={styles.headerText}>
        <Text style={styles.name}>{box.name}</Text>
        <Text style={styles.meta}>
          {box.isOnline ? "Online" : box.lastSeenAt ? `Last seen ${formatRelativeTime(box.lastSeenAt)}` : "Never connected"}
          {box.batteryPercent !== null ? ` · Battery ${box.batteryPercent}%` : ""}
        </Text>
      </View>
    </View>
    <SyncChip status={box.syncStatus} />
  </Pressable>
);

const styles = StyleSheet.create({
  card: { padding: 16, backgroundColor: "#f5f5f7", borderRadius: 12, gap: 10 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { fontSize: 28 },
  headerText: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: "700" },
  meta: { fontSize: 13, color: "#666" },
});
