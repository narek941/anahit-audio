import { useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";

// No physical box or companion (BLE/Wi-Fi) protocol exists yet — everything
// here reflects that truthfully rather than faking a connected state. Night
// mode/LED are local-only toggles for now; they become real once a box can
// receive them.
export const ParentDashboardPanel = (): React.JSX.Element => {
  const [nightMode, setNightMode] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Box</Text>

      <View style={styles.statusRow}>
        <View style={styles.statusDot} />
        <Text style={styles.statusText}>Not connected</Text>
      </View>
      <Text style={styles.helperText}>Set this up once you have your box.</Text>

      <View style={styles.statsRow}>
        <View style={styles.statTile}>
          <Text style={styles.statLabel}>Battery</Text>
          <Text style={styles.statValue}>—</Text>
        </View>
        <View style={styles.statTile}>
          <Text style={styles.statLabel}>Storage</Text>
          <Text style={styles.statValue}>—</Text>
        </View>
      </View>

      <Pressable style={styles.disabledButton} disabled>
        <Text style={styles.disabledButtonText}>Set up Wi-Fi</Text>
      </Pressable>
      <Pressable style={styles.disabledButton} disabled>
        <Text style={styles.disabledButtonText}>Check for firmware updates</Text>
      </Pressable>

      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>Night mode</Text>
        <Switch value={nightMode} onValueChange={setNightMode} disabled />
      </View>
      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>LED brightness</Text>
        <Text style={styles.helperText}>Available once connected</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
    padding: 16,
    backgroundColor: "#f5f5f7",
    borderRadius: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#999",
  },
  statusText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#666",
  },
  helperText: {
    fontSize: 12,
    color: "#999",
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  statTile: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    gap: 2,
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
  },
  disabledButton: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#d0d0d0",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#fff",
    opacity: 0.6,
  },
  disabledButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#999",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
});
