import { FlatList, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MarketplaceItemCard } from "../components/MarketplaceItemCard";
import { PublishForm } from "../components/PublishForm";
import { MOCK_MARKETPLACE_ITEMS } from "../constants/mockMarketplaceItems";

export const MarketplaceScreen = (): React.JSX.Element => (
  <SafeAreaView style={styles.container}>
    <FlatList
      data={MOCK_MARKETPLACE_ITEMS}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      ListHeaderComponent={<Text style={styles.title}>Creator Marketplace</Text>}
      renderItem={({ item }) => <MarketplaceItemCard item={item} />}
      ListFooterComponent={<PublishForm />}
      ListFooterComponentStyle={styles.footer}
    />
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12,
  },
  footer: {
    marginTop: 12,
  },
});
