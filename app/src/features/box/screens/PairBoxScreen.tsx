import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { ui } from "../components/ui";
import { useCreatePairingCode, usePairingStatus } from "../hooks/useBoxes";

// Pairing: the app gets a single-use code; the box receives it together with
// the home Wi-Fi details (BLE provisioning in the real firmware; for now the
// box setup page or the simulator), registers with the cloud, and this screen
// notices via polling.
export const PairBoxScreen = (): React.JSX.Element => {
  const router = useRouter();
  const [boxName, setBoxName] = useState("");
  const createCode = useCreatePairingCode();
  const code = createCode.data ?? null;
  const status = usePairingStatus(code?.code ?? null);
  const pairedBoxId = status.data?.boxId ?? null;
  const isExpired = code !== null && !pairedBoxId && new Date(code.expiresAt).getTime() < Date.now();

  useEffect(() => {
    if (pairedBoxId) {
      const timer = setTimeout(() => router.replace(`/box/${pairedBoxId}`), 1200);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [pairedBoxId, router]);

  if (pairedBoxId) {
    return (
      <View style={ui.centered}>
        <Text style={ui.title}>🎉 Box paired</Text>
        <Text style={ui.message}>{code?.boxName} is connected. Opening its settings…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={ui.screen} contentContainerStyle={ui.content}>
      <Text style={ui.title}>Add a story box</Text>

      {!code || isExpired ? (
        <View style={ui.card}>
          <Text style={ui.label}>Name the box</Text>
          <TextInput
            style={ui.input}
            value={boxName}
            onChangeText={setBoxName}
            placeholder="Anahit's box"
            maxLength={60}
          />
          {isExpired ? <Text style={ui.hint}>The last code expired. Get a new one.</Text> : null}
          <Pressable
            style={ui.button}
            disabled={createCode.isPending}
            onPress={() => createCode.mutate(boxName.trim() || "Story box")}
          >
            {createCode.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={ui.buttonText}>Get pairing code</Text>
            )}
          </Pressable>
          {createCode.isError ? <Text style={ui.dangerText}>Couldn't get a code. Try again.</Text> : null}
        </View>
      ) : (
        <View style={ui.card}>
          <Text style={ui.label}>Pairing code</Text>
          <Text
            style={{ fontSize: 36, fontWeight: "700", letterSpacing: 6, textAlign: "center" }}
            accessibilityLabel={`Pairing code ${code.code.split("").join(" ")}`}
          >
            {code.code.slice(0, 4)} {code.code.slice(4)}
          </Text>
          <Text style={ui.hint}>1. Plug the box into the charger.</Text>
          <Text style={ui.hint}>2. Hold the button on the box for 3 seconds until the light blinks blue.</Text>
          <Text style={ui.hint}>3. Join the box's setup Wi-Fi, choose your home Wi-Fi (2.4 GHz) and enter this code.</Text>
          <View style={[ui.row, { marginTop: 8 }]}>
            <ActivityIndicator />
            <Text style={ui.hint}>Waiting for the box… The code works for 15 minutes.</Text>
          </View>
        </View>
      )}

      <Text style={ui.hint}>
        Trouble? The box needs a 2.4 GHz network. Networks with a sign-in page (hotels, offices) do not work.
      </Text>
    </ScrollView>
  );
};
