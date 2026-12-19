import { Pressable, StyleSheet, Text, View } from "react-native";
import type { StoreItem } from "../../../types/storeContent.types";

type StoreItemCardProps = {
  readonly item: StoreItem;
};

// Purely presentational mock — Phase 2 wires this to real purchase/ownership state.
export const StoreItemCard = ({ item }: StoreItemCardProps): React.JSX.Element => {
  const initial = item.title.charAt(0).toUpperCase();

  return (
    <Pressable style={styles.card}>
      <View style={styles.coverPlaceholder}>
        <Text style={styles.coverInitial}>{initial}</Text>
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {item.title}
      </Text>
      <Text style={styles.price}>{item.priceLabel}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 140,
    gap: 6,
  },
  coverPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 12,
    backgroundColor: "#d0d4f5",
    alignItems: "center",
    justifyContent: "center",
  },
  coverInitial: {
    fontSize: 40,
    fontWeight: "700",
    color: "#3d3f8f",
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
  },
  price: {
    fontSize: 12,
    color: "#999",
  },
});
