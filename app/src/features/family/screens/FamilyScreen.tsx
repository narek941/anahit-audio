import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChildProfileCard } from "../components/ChildProfileCard";
import { ChildProfileForm } from "../components/ChildProfileForm";
import { ChildSettingsPanel } from "../components/ChildSettingsPanel";
import { ParentDashboardPanel } from "../components/ParentDashboardPanel";
import {
  useChildProfiles,
  useCreateChildProfile,
  useDeleteChildProfile,
} from "../hooks/useChildProfiles";

export const FamilyScreen = (): React.JSX.Element => {
  const router = useRouter();
  const { data: profiles, isLoading, isError, refetch } = useChildProfiles();
  const createProfile = useCreateChildProfile();
  const deleteProfile = useDeleteChildProfile();
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  const handleSelect = (id: string): void => {
    setSelectedChildId((current) => (current === id ? null : id));
  };

  const handleDelete = (id: string): void => {
    deleteProfile.mutate(id);
    if (selectedChildId === id) {
      setSelectedChildId(null);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Couldn't load family profiles.</Text>
        <Text style={styles.retry} onPress={() => refetch()}>
          Tap to retry
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={profiles ?? []}
        keyExtractor={(profile) => profile.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Family</Text>
            <ParentDashboardPanel />
            <Pressable style={styles.recordingsLink} onPress={() => router.push("/family/recordings")}>
              <Text style={styles.recordingsLinkText}>🎙️ Family Recordings</Text>
            </Pressable>
            <Text style={styles.sectionTitle}>Children</Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.message}>No children added yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.itemGroup}>
            <ChildProfileCard
              profile={item}
              isSelected={selectedChildId === item.id}
              onPress={handleSelect}
              onDelete={handleDelete}
            />
            {selectedChildId === item.id ? <ChildSettingsPanel childId={item.id} /> : null}
          </View>
        )}
        ListFooterComponent={
          <ChildProfileForm
            isSubmitting={createProfile.isPending}
            onSubmit={(displayName) => createProfile.mutate({ displayName })}
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  message: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
  },
  retry: {
    fontSize: 15,
    color: "#3d5af1",
    fontWeight: "600",
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  itemGroup: {
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  recordingsLink: {
    backgroundColor: "#f0f1fb",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 16,
  },
  recordingsLinkText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3d3f8f",
  },
});
