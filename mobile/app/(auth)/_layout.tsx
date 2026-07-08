import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen name="prijava" options={{ headerShown: false }} />
      <Stack.Screen name="registracija" options={{ headerShown: false }} />
    </Stack>
  );
}
