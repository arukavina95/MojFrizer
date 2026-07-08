import { Stack } from "expo-router";
import { strings } from "@/lib/strings";

export default function RezervacijaLayout() {
  return (
    <Stack>
      <Stack.Screen name="frizer" options={{ title: strings.frizeri.naslov }} />
      <Stack.Screen name="termin" options={{ title: strings.termin.naslov }} />
      <Stack.Screen name="sazetak" options={{ title: strings.sazetak.naslov }} />
    </Stack>
  );
}
