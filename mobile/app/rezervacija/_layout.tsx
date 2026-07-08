import { Stack } from "expo-router";
import { strings } from "@/lib/strings";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";

export default function RezervacijaLayout() {
  const theme = Colors[useColorScheme() === "dark" ? "dark" : "light"];

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        headerTitleStyle: { fontFamily: "Nunito_700Bold" },
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <Stack.Screen name="frizer" options={{ title: strings.frizeri.naslov }} />
      <Stack.Screen name="termin" options={{ title: strings.termin.naslov }} />
      <Stack.Screen name="sazetak" options={{ title: strings.sazetak.naslov }} />
    </Stack>
  );
}
