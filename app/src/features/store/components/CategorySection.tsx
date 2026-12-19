import { FlatList, StyleSheet, Text, View } from "react-native";
import { StoreItemCard } from "./StoreItemCard";
import type { StoreItem } from "../../../types/storeContent.types";

type CategorySectionProps = {
  readonly title: string;
  readonly items: readonly StoreItem[];
};

export const CategorySection = ({ title, items }: CategorySectionProps): React.JSX.Element | null => {
  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <FlatList
        horizontal
        data={items}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => <StoreItemCard item={item} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    paddingHorizontal: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
});
