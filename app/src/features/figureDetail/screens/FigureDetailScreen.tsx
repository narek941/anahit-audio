import { useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EpisodeRow } from "../components/EpisodeRow";
import { AudioPlayerBar } from "../components/AudioPlayerBar";
import { FigureHeader } from "../components/FigureHeader";
import { useFigureDetail } from "../hooks/useFigureDetail";
import { useAudioPlayer } from "../hooks/useAudioPlayer";
import type { Episode } from "../../../types/figure.types";

type FigureDetailScreenProps = {
  readonly slug: string;
};

export const FigureDetailScreen = ({ slug }: FigureDetailScreenProps): React.JSX.Element => {
  const { data: figure, isLoading, isError, refetch } = useFigureDetail(slug);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);

  const player = useAudioPlayer(selectedEpisode?.audioUrl ?? null);

  const handleSelectEpisode = (episodeNumber: number): void => {
    const episode = figure?.episodes.find((candidate) => candidate.number === episodeNumber) ?? null;

    if (episode?.number === selectedEpisode?.number) {
      if (player.isPlaying) {
        player.pause();
      } else {
        player.play();
      }
      return;
    }

    setSelectedEpisode(episode);
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError || !figure) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Couldn't load this figure.</Text>
        <Text style={styles.retry} onPress={() => refetch()}>
          Tap to retry
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={figure.episodes}
        keyExtractor={(episode) => String(episode.number)}
        ListHeaderComponent={<FigureHeader figure={figure} />}
        renderItem={({ item }) => (
          <EpisodeRow
            episode={item}
            isSelected={item.number === selectedEpisode?.number}
            isPlaying={player.isPlaying}
            onPress={handleSelectEpisode}
          />
        )}
      />
      {selectedEpisode ? (
        <AudioPlayerBar
          title={selectedEpisode.titleHy}
          isPlaying={player.isPlaying}
          currentTime={player.currentTime}
          duration={player.duration}
          onPlayPause={player.isPlaying ? player.pause : player.play}
          onSeek={player.seek}
        />
      ) : null}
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
});
