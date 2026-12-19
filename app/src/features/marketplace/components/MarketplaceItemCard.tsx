import { Pressable, StyleSheet, Text, View } from "react-native";
import type { MarketplaceItem } from "../../../types/storeContent.types";

type MarketplaceItemCardProps = {
  readonly item: MarketplaceItem;
};

export const MarketplaceItemCard = ({ item }: MarketplaceItemCardProps): React.JSX.Element => {
  const initial = item.title.charAt(0).toUpperCase();

  return (
    <Pressable style={styles.card}>
      <View style={styles.coverPlaceholder}>
        <Text style={styles.coverInitial}>{initial}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.creator}>by {item.creatorName}</Text>
        <Text style={styles.price}>{item.priceLabel}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f5f5f7",
  },
  coverPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: "#d0d4f5",
    alignItems: "center",
    justifyContent: "center",
  },
  coverInitial: {
    fontSize: 24,
    fontWeight: "700",
    color: "#3d3f8f",
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  creator: {
    fontSize: 13,
    color: "#666",
  },
  price: {
    fontSize: 12,
    color: "#999",
  },
});
