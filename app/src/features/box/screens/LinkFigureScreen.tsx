import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { StoryPicker } from "../components/StoryPicker";
import { ui } from "../components/ui";
import { useBoxes, useLastTag } from "../hooks/useBoxes";
import { useCreateNfcFigure } from "../hooks/useNfcFigures";
import { FigureAlreadyLinkedError } from "../../../api/nfcFigures.api";
import type { NfcFigure } from "../../../types/box.types";

type Step = "story" | "scan" | "name" | "done";

// The signature flow (plan §4 B): pick a story, place the figure on the box,
// the box reports the tag, the parent names it, the link syncs to every box.
// The box's reader is the source of truth; phone NFC is not used.
export const LinkFigureScreen = (): React.JSX.Element => {
  const router = useRouter();
  const boxes = useBoxes();
  const create = useCreateNfcFigure();

  const [step, setStep] = useState<Step>("story");
  const [storySlug, setStorySlug] = useState<string | null>(null);
  const [storyTitle, setStoryTitle] = useState("");
  const [boxId, setBoxId] = useState<string | null>(null);
  const [scanSince, setScanSince] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [existing, setExisting] = useState<NfcFigure | null>(null);

  const boxList = boxes.data ?? [];
  const selectedBoxId = boxId ?? boxList[0]?.id ?? null;
  const lastTag = useLastTag(step === "scan" ? selectedBoxId : null, scanSince);
  const tagUid = lastTag.data?.tagUid ?? null;

  const detectedFigure = lastTag.data?.figure ?? null;
  useEffect(() => {
    if (step === "scan" && tagUid) {
      // Figure detected: move on and remember whether it is already linked.
      setExisting(detectedFigure);
      setName(detectedFigure?.name ?? storyTitle);
      setStep("name");
    }
  }, [step, tagUid, detectedFigure, storyTitle]);

  const startScan = (): void => {
    setScanSince(new Date().toISOString());
    setStep("scan");
  };

  const save = (replace: boolean): void => {
    if (!tagUid || !storySlug) return;
    create.mutate(
      { tagUid, name: name.trim() || storyTitle, storySlug, replace },
      {
        onSuccess: () => setStep("done"),
        onError: (err) => {
          if (err instanceof FigureAlreadyLinkedError) setExisting(err.existing);
        },
      }
    );
  };

  return (
    <ScrollView style={ui.screen} contentContainerStyle={ui.content}>
      <Text style={ui.title}>Link a figure</Text>

      {step === "story" ? (
        <>
          <Text style={ui.sectionTitle}>1. Which story should it play?</Text>
          <StoryPicker
            selectedSlug={storySlug}
            onSelect={(slug, title) => {
              setStorySlug(slug);
              setStoryTitle(title);
            }}
          />
          {boxList.length > 1 ? (
            <>
              <Text style={ui.label}>Box to place the figure on</Text>
              {boxList.map((box) => (
                <Pressable
                  key={box.id}
                  style={[ui.secondaryButton, box.id === selectedBoxId && { borderWidth: 1, borderColor: "#3d5af1" }]}
                  onPress={() => setBoxId(box.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: box.id === selectedBoxId }}
                >
                  <Text style={ui.secondaryButtonText}>{box.name}{box.isOnline ? "" : " (offline)"}</Text>
                </Pressable>
              ))}
            </>
          ) : null}
          <Pressable
            style={[ui.button, !storySlug && { opacity: 0.5 }]}
            disabled={!storySlug || !selectedBoxId}
            onPress={startScan}
          >
            <Text style={ui.buttonText}>Next</Text>
          </Pressable>
        </>
      ) : null}

      {step === "scan" ? (
        <View style={[ui.card, { alignItems: "center", paddingVertical: 32 }]}>
          <Text style={{ fontSize: 48 }}>🧸</Text>
          <Text style={ui.sectionTitle}>2. Place the figure on the box</Text>
          <Text style={ui.message}>Make sure the box is on and connected (on the charger).</Text>
          <ActivityIndicator style={{ marginTop: 12 }} />
          <Text style={ui.hint}>Waiting for the box to read the figure…</Text>
          <Pressable style={ui.secondaryButton} onPress={() => setStep("story")}>
            <Text style={ui.secondaryButtonText}>Back</Text>
          </Pressable>
        </View>
      ) : null}

      {step === "name" ? (
        <View style={ui.card}>
          <Text style={ui.sectionTitle}>3. Name the figure</Text>
          <Text style={ui.hint}>Figure found ({tagUid}). It will play “{storyTitle}”.</Text>
          <TextInput style={ui.input} value={name} onChangeText={setName} maxLength={60} placeholder={storyTitle} />

          {existing ? (
            <>
              <Text style={ui.hint}>
                This figure is already “{existing.name}”
                {existing.storyTitle ? ` and plays “${existing.storyTitle}”` : ""}. Replace it?
              </Text>
              <Pressable style={ui.button} onPress={() => save(true)} disabled={create.isPending}>
                {create.isPending ? <ActivityIndicator color="#fff" /> : <Text style={ui.buttonText}>Replace</Text>}
              </Pressable>
              <Pressable style={ui.secondaryButton} onPress={startScan}>
                <Text style={ui.secondaryButtonText}>Use another figure</Text>
              </Pressable>
            </>
          ) : (
            <Pressable style={ui.button} onPress={() => save(false)} disabled={create.isPending}>
              {create.isPending ? <ActivityIndicator color="#fff" /> : <Text style={ui.buttonText}>Save</Text>}
            </Pressable>
          )}
          {create.isError && !(create.error instanceof FigureAlreadyLinkedError) ? (
            <Text style={ui.dangerText}>Couldn't save. Try again.</Text>
          ) : null}
        </View>
      ) : null}

      {step === "done" ? (
        <View style={[ui.card, { alignItems: "center", paddingVertical: 32 }]}>
          <Text style={{ fontSize: 48 }}>✅</Text>
          <Text style={ui.sectionTitle}>{name.trim() || storyTitle} is ready</Text>
          <Text style={ui.message}>The box downloads the story on its next sync. Then the child only needs to place the figure.</Text>
          <Pressable style={ui.button} onPress={() => router.back()}>
            <Text style={ui.buttonText}>Done</Text>
          </Pressable>
          <Pressable
            style={ui.secondaryButton}
            onPress={() => {
              setStorySlug(null);
              setExisting(null);
              setName("");
              setStep("story");
            }}
          >
            <Text style={ui.secondaryButtonText}>Link another</Text>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
};
