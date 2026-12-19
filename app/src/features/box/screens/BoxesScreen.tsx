import { useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BoxCard } from "../components/BoxCard";
import { FigureRow } from "../components/FigureRow";
import { ui } from "../components/ui";
import { useBoxes } from "../hooks/useBoxes";
import { useDeleteNfcFigure, useNfcFigures, useUpdateNfcFigure } from "../hooks/useNfcFigures";

// Home of the NFC story box: the family's boxes (with sync status) and figures.
export const BoxesScreen = (): React.JSX.Element => {
  const router = useRouter();
  const boxes = useBoxes();
  const figures = useNfcFigures();
  const updateFigure = useUpdateNfcFigure();
  const deleteFigure = useDeleteNfcFigure();

  if (boxes.isLoading || figures.isLoading) {
    return (
      <View style={ui.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (boxes.isError || figures.isError) {
    return (
      <View style={ui.centered}>
        <Text style={ui.message}>Couldn't load your boxes.</Text>
        <Text
          style={[ui.secondaryButtonText]}
          onPress={() => {
            void boxes.refetch();
            void figures.refetch();
          }}
        >
          Tap to retry
        </Text>
      </View>
    );
  }

  const boxList = boxes.data ?? [];
  const figureList = figures.data ?? [];

  return (
    <SafeAreaView style={ui.screen}>
      <ScrollView contentContainerStyle={ui.content}>
        <Text style={ui.title}>Story box</Text>

        <Text style={ui.sectionTitle}>Boxes</Text>
        {boxList.length === 0 ? (
          <View style={ui.card}>
            <Text style={ui.message}>No box yet. Pair your story box to start.</Text>
          </View>
        ) : (
          boxList.map((box) => (
            <BoxCard key={box.id} box={box} onPress={(id) => router.push(`/box/${id}`)} />
          ))
        )}
        <Pressable style={ui.secondaryButton} onPress={() => router.push("/box/pair")}>
          <Text style={ui.secondaryButtonText}>＋ Add a box</Text>
        </Pressable>

        <Text style={ui.sectionTitle}>Figures</Text>
        {figureList.length === 0 ? (
          <Text style={ui.hint}>
            Place a figure on the box and link it to a story. The child then only has to put it on.
          </Text>
        ) : (
          figureList.map((figure) => (
            <FigureRow
              key={figure.id}
              figure={figure}
              onChangeStory={(id, storySlug) => updateFigure.mutate({ id, input: { storySlug } })}
              onRemove={(id) => deleteFigure.mutate(id)}
            />
          ))
        )}
        <Pressable
          style={[ui.button, boxList.length === 0 && { opacity: 0.5 }]}
          disabled={boxList.length === 0}
          onPress={() => router.push("/box/link")}
          accessibilityHint={boxList.length === 0 ? "Pair a box first" : undefined}
        >
          <Text style={ui.buttonText}>Link a figure</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};
