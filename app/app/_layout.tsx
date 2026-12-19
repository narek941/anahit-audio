import { ClerkProvider } from "@clerk/expo";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { CLERK_PUBLISHABLE_KEY } from "../src/constants/config";
import { clerkTokenCache } from "../src/lib/clerkTokenCache";

const RootLayout = (): React.JSX.Element => {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} tokenCache={clerkTokenCache}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="auto" />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="figure/[slug]" options={{ title: "" }} />
          <Stack.Screen name="box/pair" options={{ title: "Add a box" }} />
          <Stack.Screen name="box/link" options={{ title: "Link a figure" }} />
          <Stack.Screen name="box/[id]" options={{ title: "Box settings" }} />
          <Stack.Screen name="family/recordings" options={{ title: "Family recordings" }} />
          <Stack.Screen name="store/marketplace" options={{ title: "Marketplace" }} />
          <Stack.Screen name="sign-in" options={{ title: "Sign in" }} />
          <Stack.Screen name="sign-up" options={{ title: "Sign up" }} />
        </Stack>
      </QueryClientProvider>
    </ClerkProvider>
  );
};

export default RootLayout;
