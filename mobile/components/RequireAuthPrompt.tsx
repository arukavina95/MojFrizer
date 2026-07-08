import { Link } from "expo-router";
import { StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

export function RequireAuthPrompt({ poruka }: { poruka: string }) {
  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.poruka}>{poruka}</ThemedText>
      <Link href="/(auth)/prijava">
        <ThemedText type="defaultSemiBold">Prijavi se</ThemedText>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
  poruka: { textAlign: "center" },
});
