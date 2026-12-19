export type CategoryProgress = {
  readonly category: string;
  readonly percent: number;
};

export type LearningStats = {
  readonly storiesCompleted: number;
  readonly vocabularyLearned: number;
  readonly lettersPracticed: number;
  readonly numbersLearned: number;
  readonly listeningStreakDays: number;
  readonly favoriteTopics: readonly string[];
  readonly progressByCategory: readonly CategoryProgress[];
};
