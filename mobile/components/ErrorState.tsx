import { Pressable, StyleSheet, View } from "react-native";
import { ThemedText } from "./ThemedText";

export function ErrorState({
  poruka = "Došlo je do greške. Provjerite internetsku vezu.",
  onRetry,
}: {
  poruka?: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.container}>
      <ThemedText style={styles.poruka}>{poruka}</ThemedText>
      {onRetry && (
        <Pressable onPress={onRetry} style={styles.button}>
          <ThemedText style={styles.buttonText}>Pokušaj ponovno</ThemedText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  poruka: { textAlign: "center" },
  button: { backgroundColor: "#111", borderRadius: 8, paddingVertical: 8, paddingHorizontal: 16 },
  buttonText: { color: "#fff", fontWeight: "600" },
});
