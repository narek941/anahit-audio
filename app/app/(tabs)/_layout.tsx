import { Tabs } from "expo-router";

const TabsLayout = (): React.JSX.Element => (
  <Tabs>
    <Tabs.Screen name="index" options={{ title: "Discover" }} />
    <Tabs.Screen name="store" options={{ title: "Store" }} />
    <Tabs.Screen name="learn" options={{ title: "Learn" }} />
    <Tabs.Screen name="box" options={{ title: "Box" }} />
    <Tabs.Screen name="family" options={{ title: "Family" }} />
    <Tabs.Screen name="account" options={{ title: "Account" }} />
  </Tabs>
);

export default TabsLayout;
