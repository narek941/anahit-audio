import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ChildProfile } from "../../../types/childProfile.types";

type ChildProfileCardProps = {
  readonly profile: ChildProfile;
  readonly isSelected: boolean;
  readonly onPress: (id: string) => void;
  readonly onDelete: (id: string) => void;
};

export const ChildProfileCard = ({
  profile,
  isSelected,
  onPress,
  onDelete,
}: ChildProfileCardProps): React.JSX.Element => {
  const handlePress = (): void => onPress(profile.id);
  const handleDelete = (): void => onDelete(profile.id);
  const initial = profile.displayName.charAt(0).toUpperCase();

  return (
    <Pressable style={[styles.card, isSelected ? styles.cardSelected : null]} onPress={handlePress}>
      <View style={[styles.avatar, { backgroundColor: profile.avatarColor ?? "#d0d4f5" }]}>
        <Text style={styles.avatarInitial}>{initial}</Text>
      </View>
      <Text style={styles.name}>{profile.displayName}</Text>
      <Pressable onPress={handleDelete} hitSlop={8}>
        <Text style={styles.delete}>Remove</Text>
      </Pressable>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f5f5f7",
  },
  cardSelected: {
    backgroundColor: "#f0f1fb",
    borderWidth: 1,
    borderColor: "#3d5af1",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 17,
    fontWeight: "700",
    color: "#3d3f8f",
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
  },
  delete: {
    fontSize: 13,
    color: "#d13438",
  },
});
