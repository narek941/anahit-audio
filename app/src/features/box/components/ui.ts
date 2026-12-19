import { StyleSheet } from "react-native";

// Shared styles for the box screens; same palette as the family screens.
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16, gap: 16 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
  title: { fontSize: 24, fontWeight: "700" },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  message: { fontSize: 15, color: "#666", textAlign: "center" },
  hint: { fontSize: 13, color: "#666" },
  card: { padding: 16, backgroundColor: "#f5f5f7", borderRadius: 12, gap: 8 },
  label: { fontSize: 13, color: "#666" },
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
    paddingHorizontal: 16,
    alignItems: "center",
    minHeight: 44,
    justifyContent: "center",
  },
  buttonText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  secondaryButton: {
    backgroundColor: "#f0f1fb",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    minHeight: 44,
    justifyContent: "center",
  },
  secondaryButtonText: { color: "#3d3f8f", fontSize: 14, fontWeight: "600" },
  dangerText: { color: "#c62828", fontSize: 14, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
});
