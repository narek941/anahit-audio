import { useState } from "react";
import { FlatList, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RecordingCard } from "../components/RecordingCard";
import { RecordingForm } from "../components/RecordingForm";
import { MOCK_RECORDINGS } from "../constants/mockRecordings";
import { useFigures } from "../../catalog/hooks/useFigures";
import type { Recording } from "../../../types/recording.types";

export const RecordingsScreen = (): React.JSX.Element => {
  const { data: figures } = useFigures();
  const [recordings, setRecordings] = useState<readonly Recording[]>(MOCK_RECORDINGS);

  const handleAddRecording = (recording: Recording): void => {
    setRecordings((current) => [recording, ...current]);
  };

  const figureTitleBySlug = (slug: string | null): string | null =>
    figures?.find((figure) => figure.slug === slug)?.title ?? null;

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={recordings}
        keyExtractor={(recording) => recording.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={<Text style={styles.title}>Family Recordings</Text>}
        renderItem={({ item }) => (
          <RecordingCard recording={item} assignedFigureTitle={figureTitleBySlug(item.assignedFigureSlug)} />
        )}
        ListFooterComponent={<RecordingForm onSubmit={handleAddRecording} />}
        ListFooterComponentStyle={styles.footer}
      />
    </SafeAreaView>
  );
};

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
