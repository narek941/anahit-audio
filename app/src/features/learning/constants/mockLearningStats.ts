import type { LearningStats } from "../../../types/learningStats.types";

// No event-tracking pipeline exists yet (Phase 3) — this is a fixed mock so the
// dashboard's shape is visible before real listening-activity data is wired up.
export const MOCK_LEARNING_STATS: LearningStats = {
  storiesCompleted: 12,
  vocabularyLearned: 84,
  lettersPracticed: 21,
  numbersLearned: 15,
  listeningStreakDays: 6,
  favoriteTopics: ["Armenian folklore", "Animals", "Bedtime stories"],
  progressByCategory: [
    { category: "Stories", percent: 72 },
    { category: "Songs", percent: 45 },
    { category: "Educational", percent: 58 },
    { category: "Games", percent: 30 },
  ],
};
