import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { StoryPicker } from "./StoryPicker";
import { ui } from "./ui";
import type { NfcFigure } from "../../../types/box.types";

type FigureRowProps = {
  readonly figure: NfcFigure;
  readonly onChangeStory: (id: string, storySlug: string) => void;
  readonly onRemove: (id: string) => void;
};

export const FigureRow = ({ figure, onChangeStory, onRemove }: FigureRowProps): React.JSX.Element => {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.icon}>🧸</Text>
        <View style={styles.headerText}>
          <Text style={styles.name}>{figure.name}</Text>
          <Text style={styles.meta}>
            {figure.storyTitle ? `Plays: ${figure.storyTitle}` : "Not linked to a story"}
          </Text>
        </View>
      </View>

      {isEditing ? (
        <StoryPicker
          selectedSlug={figure.storySlug}
          onSelect={(slug) => {
            onChangeStory(figure.id, slug);
            setIsEditing(false);
          }}
        />
      ) : null}

      <View style={ui.row}>
        <Pressable style={ui.secondaryButton} onPress={() => setIsEditing((v) => !v)}>
          <Text style={ui.secondaryButtonText}>{isEditing ? "Cancel" : "Change story"}</Text>
        </Pressable>
        {confirmRemove ? (
          <Pressable style={ui.secondaryButton} onPress={() => onRemove(figure.id)}>
            <Text style={ui.dangerText}>Tap again to remove</Text>
          </Pressable>
        ) : (
          <Pressable style={ui.secondaryButton} onPress={() => setConfirmRemove(true)}>
            <Text style={ui.dangerText}>Remove</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { padding: 16, backgroundColor: "#f5f5f7", borderRadius: 12, gap: 12 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { fontSize: 28 },
  headerText: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: "700" },
  meta: { fontSize: 13, color: "#666" },
});
