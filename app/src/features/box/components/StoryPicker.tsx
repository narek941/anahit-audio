import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useFigures } from "../../catalog/hooks/useFigures";

type StoryPickerProps = {
  readonly selectedSlug: string | null;
  readonly onSelect: (slug: string, title: string) => void;
};

// Stories come from the catalog (the same list as the Discover tab).
export const StoryPicker = ({ selectedSlug, onSelect }: StoryPickerProps): React.JSX.Element => {
  const { data: stories, isLoading, isError } = useFigures();

  if (isLoading) return <ActivityIndicator />;
  if (isError || !stories) return <Text style={styles.message}>Couldn't load stories.</Text>;

  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {stories.map((story) => {
        const selected = story.slug === selectedSlug;
        return (
          <Pressable
            key={story.slug}
            style={[styles.item, selected && styles.itemSelected]}
            onPress={() => onSelect(story.slug, story.title)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            <Text style={styles.title}>{selected ? "● " : "○ "}{story.title}</Text>
            <Text style={styles.meta}>{story.episodeCount} episodes</Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  list: { gap: 8 },
  item: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e0e0e6",
    backgroundColor: "#fff",
    minHeight: 44,
    gap: 2,
  },
  itemSelected: { borderColor: "#3d5af1", backgroundColor: "#f0f1fb" },
  title: { fontSize: 15, fontWeight: "600" },
  meta: { fontSize: 12, color: "#666" },
  message: { fontSize: 13, color: "#666" },
});
