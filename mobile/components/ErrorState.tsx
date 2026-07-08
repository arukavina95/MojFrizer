import { View, StyleSheet } from "react-native";
import { ThemedText } from "./ThemedText";
import { Button } from "./Button";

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
      {onRetry && <Button title="Pokušaj ponovno" onPress={onRetry} variant="secondary" />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  poruka: { textAlign: "center" },
});
