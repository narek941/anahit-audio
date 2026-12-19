import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Switch, Text, TextInput, View } from "react-native";
import { SyncChip } from "../components/SyncChip";
import { ui } from "../components/ui";
import { useBox, useBoxHistory, useDeleteBox, useUpdateBox } from "../hooks/useBoxes";
import { formatRelativeTime } from "../utils/formatRelativeTime";
import type { Box, UpdateBoxInput } from "../../../types/box.types";

const TIME_OF_DAY = /^([01]\d|2[0-3]):[0-5]\d$/;

const SettingsForm = ({ box }: { readonly box: Box }): React.JSX.Element => {
  const update = useUpdateBox(box.id);
  const [name, setName] = useState(box.name);
  const [volume, setVolume] = useState(box.settings.volumeCapPercent);
  const [sleep, setSleep] = useState(box.settings.sleepTimerMinutes?.toString() ?? "");
  const [quietStart, setQuietStart] = useState(box.settings.quietHoursStart ?? "");
  const [quietEnd, setQuietEnd] = useState(box.settings.quietHoursEnd ?? "");
  const [stopAfterStory, setStopAfterStory] = useState(box.settings.stopAfterStory);
  const [error, setError] = useState<string | null>(null);

  const save = (): void => {
    const sleepMinutes = sleep.trim() ? Number(sleep) : null;
    if (sleepMinutes !== null && (!Number.isInteger(sleepMinutes) || sleepMinutes < 1 || sleepMinutes > 240)) {
      setError("Sleep timer must be 1-240 minutes, or empty for off.");
      return;
    }
    const start = quietStart.trim();
    const end = quietEnd.trim();
    if ((start || end) && !(TIME_OF_DAY.test(start) && TIME_OF_DAY.test(end))) {
      setError("Quiet hours need both times as HH:MM, e.g. 20:30 and 07:00.");
      return;
    }
    setError(null);
    const input: UpdateBoxInput = {
      name: name.trim() || box.name,
      volumeCapPercent: volume,
      sleepTimerMinutes: sleepMinutes,
      quietHoursStart: start || null,
      quietHoursEnd: end || null,
      stopAfterStory,
    };
    update.mutate(input);
  };

  const step = (delta: number): void => setVolume((v) => Math.min(100, Math.max(10, v + delta)));

  return (
    <View style={ui.card}>
      <Text style={ui.label}>Name</Text>
      <TextInput style={ui.input} value={name} onChangeText={setName} maxLength={60} />

      <Text style={ui.label}>Maximum volume</Text>
      <View style={ui.row}>
        <Pressable style={ui.secondaryButton} onPress={() => step(-5)} accessibilityLabel="Lower maximum volume">
          <Text style={ui.secondaryButtonText}>−</Text>
        </Pressable>
        <Text style={{ fontSize: 18, fontWeight: "700", minWidth: 60, textAlign: "center" }}>{volume}%</Text>
        <Pressable style={ui.secondaryButton} onPress={() => step(5)} accessibilityLabel="Raise maximum volume">
          <Text style={ui.secondaryButtonText}>＋</Text>
        </Pressable>
      </View>
      <Text style={ui.hint}>The box also has a built-in safety limit that the app cannot exceed.</Text>

      <Text style={ui.label}>Sleep timer (minutes, empty = off)</Text>
      <TextInput style={ui.input} keyboardType="number-pad" value={sleep} onChangeText={setSleep} />

      <Text style={ui.label}>Quiet hours (box will not play)</Text>
      <View style={ui.row}>
        <TextInput style={[ui.input, { flex: 1 }]} value={quietStart} onChangeText={setQuietStart} placeholder="20:30" />
        <Text>–</Text>
        <TextInput style={[ui.input, { flex: 1 }]} value={quietEnd} onChangeText={setQuietEnd} placeholder="07:00" />
      </View>

      <View style={[ui.row, { justifyContent: "space-between" }]}>
        <Text style={{ fontSize: 15 }}>Stop after one story</Text>
        <Switch value={stopAfterStory} onValueChange={setStopAfterStory} />
      </View>

      {error ? <Text style={ui.dangerText}>{error}</Text> : null}
      {update.isError ? <Text style={ui.dangerText}>Couldn't save. Try again.</Text> : null}
      <Pressable style={ui.button} onPress={save} disabled={update.isPending}>
        {update.isPending ? <ActivityIndicator color="#fff" /> : <Text style={ui.buttonText}>Save</Text>}
      </Pressable>
      {update.isSuccess && !update.isPending ? (
        <Text style={ui.hint}>Saved. The box applies it on its next sync.</Text>
      ) : null}
    </View>
  );
};

export const BoxDetailScreen = (): React.JSX.Element => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const box = useBox(id ?? "");
  const history = useBoxHistory(id ?? "");
  const deleteBox = useDeleteBox();
  const [confirmRemove, setConfirmRemove] = useState(false);

  if (box.isLoading) {
    return (
      <View style={ui.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  if (box.isError || !box.data) {
    return (
      <View style={ui.centered}>
        <Text style={ui.message}>Box not found.</Text>
      </View>
    );
  }

  const b = box.data;

  return (
    <ScrollView style={ui.screen} contentContainerStyle={ui.content}>
      <Text style={ui.title}>{b.name}</Text>
      <View style={ui.card}>
        <SyncChip status={b.syncStatus} />
        <Text style={ui.hint}>
          {b.isOnline ? "Online now" : b.lastSeenAt ? `Last seen ${formatRelativeTime(b.lastSeenAt)}` : "Never connected"}
        </Text>
        {b.batteryPercent !== null ? <Text style={ui.hint}>Battery {b.batteryPercent}%</Text> : null}
        {b.storageFreeMb !== null ? <Text style={ui.hint}>Free space {(b.storageFreeMb / 1024).toFixed(1)} GB</Text> : null}
        {b.firmwareVersion ? <Text style={ui.hint}>Firmware {b.firmwareVersion}</Text> : null}
        <Text style={ui.hint}>The box connects to Wi-Fi while charging to save battery.</Text>
      </View>

      <Text style={ui.sectionTitle}>Parental controls</Text>
      <SettingsForm key={b.id} box={b} />

      <Text style={ui.sectionTitle}>Recently played</Text>
      {history.data && history.data.length > 0 ? (
        history.data.slice(0, 10).map((item) => (
          <View key={`${item.at}-${item.tagUid}`} style={[ui.row, { justifyContent: "space-between" }]}>
            <Text style={{ fontSize: 14, flex: 1 }}>
              {item.figureName ?? "Unknown figure"}
              {item.storyTitle ? ` · ${item.storyTitle}` : ""}
            </Text>
            <Text style={ui.hint}>{formatRelativeTime(item.at)}</Text>
          </View>
        ))
      ) : (
        <Text style={ui.hint}>Nothing played yet.</Text>
      )}

      <Pressable
        style={ui.secondaryButton}
        disabled={deleteBox.isPending}
        onPress={() => {
          if (!confirmRemove) {
            setConfirmRemove(true);
            return;
          }
          deleteBox.mutate(b.id, { onSuccess: () => router.back() });
        }}
      >
        <Text style={ui.dangerText}>{confirmRemove ? "Tap again to remove this box" : "Remove box"}</Text>
      </Pressable>
      {confirmRemove ? (
        <Text style={ui.hint}>The box will be unpaired and need pairing again. Figures stay in your account.</Text>
      ) : null}
    </ScrollView>
  );
};
