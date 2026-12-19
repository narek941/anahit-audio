import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CategorySection } from "../components/CategorySection";
import { CATEGORY_LABELS, CATEGORY_ORDER, MOCK_STORE_ITEMS } from "../constants/mockStoreContent";

export const StoreScreen = (): React.JSX.Element => {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Store</Text>

        <View style={styles.quickLinks}>
          <Pressable style={styles.quickLink} onPress={() => router.push("/store/games")}>
            <Text style={styles.quickLinkText}>🎮 Games</Text>
          </Pressable>
          <Pressable style={styles.quickLink} onPress={() => router.push("/store/marketplace")}>
            <Text style={styles.quickLinkText}>👪 Creator Marketplace</Text>
          </Pressable>
        </View>

        {CATEGORY_ORDER.map((category) => (
          <CategorySection
            key={category}
            title={CATEGORY_LABELS[category]}
            items={MOCK_STORE_ITEMS.filter((item) => item.category === category)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    paddingVertical: 16,
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  quickLinks: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  quickLink: {
    flex: 1,
    backgroundColor: "#f0f1fb",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  quickLinkText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3d3f8f",
  },
});
