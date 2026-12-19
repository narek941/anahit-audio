import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatCard } from "../components/StatCard";
import { CategoryProgressBar } from "../components/CategoryProgressBar";
import { MOCK_LEARNING_STATS } from "../constants/mockLearningStats";
import { useChildProfiles } from "../../family/hooks/useChildProfiles";

export const LearningDashboardScreen = (): React.JSX.Element => {
  const { data: profiles, isLoading, isError } = useChildProfiles();
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  const activeChild = profiles?.find((profile) => profile.id === selectedChildId) ?? profiles?.[0];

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
        <Text style={styles.message}>Couldn't load learning data.</Text>
      </View>
    );
  }

  if (!profiles || profiles.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Learning</Text>
        <View style={styles.centered}>
          <Text style={styles.message}>Add a child profile in Family to see their progress here.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const stats = MOCK_LEARNING_STATS;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Learning</Text>

        <View style={styles.childPicker}>
          {profiles.map((profile) => {
            const isSelected = profile.id === (activeChild?.id ?? profiles[0]?.id);
            return (
              <Pressable
                key={profile.id}
                style={[styles.childChip, isSelected ? styles.childChipSelected : null]}
                onPress={() => setSelectedChildId(profile.id)}
              >
                <Text style={[styles.childChipText, isSelected ? styles.childChipTextSelected : null]}>
                  {profile.displayName}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="Stories completed" value={stats.storiesCompleted} />
          <StatCard label="Vocabulary learned" value={stats.vocabularyLearned} />
          <StatCard label="Letters practiced" value={stats.lettersPracticed} />
          <StatCard label="Numbers learned" value={stats.numbersLearned} />
          <StatCard label="Listening streak" value={`${stats.listeningStreakDays} days`} />
        </View>

        <Text style={styles.sectionTitle}>Favorite topics</Text>
        <View style={styles.topics}>
          {stats.favoriteTopics.map((topic) => (
            <View key={topic} style={styles.topicChip}>
              <Text style={styles.topicText}>{topic}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Progress by category</Text>
        <View style={styles.progressList}>
          {stats.progressByCategory.map((progress) => (
            <CategoryProgressBar key={progress.category} progress={progress} />
          ))}
        </View>
      </ScrollView>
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
    padding: 24,
  },
  message: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  childPicker: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  childChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "#f5f5f7",
  },
  childChipSelected: {
    backgroundColor: "#3d5af1",
  },
  childChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  childChipTextSelected: {
    color: "#fff",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 8,
  },
  topics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  topicChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: "#f0f1fb",
  },
  topicText: {
    fontSize: 13,
    color: "#3d3f8f",
    fontWeight: "600",
  },
  progressList: {
    gap: 12,
  },
});
