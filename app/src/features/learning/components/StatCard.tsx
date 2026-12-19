import { StyleSheet, Text, View } from "react-native";

type StatCardProps = {
  readonly label: string;
  readonly value: string | number;
};

export const StatCard = ({ label, value }: StatCardProps): React.JSX.Element => (
  <View style={styles.card}>
    <Text style={styles.value}>{value}</Text>
    <Text style={styles.label}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 140,
    backgroundColor: "#f5f5f7",
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  value: {
    fontSize: 26,
    fontWeight: "700",
    color: "#3d3f8f",
  },
  label: {
    fontSize: 13,
    color: "#666",
  },
});
