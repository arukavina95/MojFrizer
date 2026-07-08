import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useCart } from "@/lib/cart-context";
import { useThemeColor } from "@/hooks/useThemeColor";

export function CartBar() {
  const { items, ukupnoTrajanjeMin, ukupnaCijena } = useCart();
  const router = useRouter();
  const primary = useThemeColor({}, "primary");

  if (items.length === 0) return null;

  return (
    <View style={[styles.bar, { backgroundColor: primary }]}>
      <View>
        <ThemedText style={styles.tekstBijeli}>
          {items.length} {items.length === 1 ? "usluga" : "usluge"} — {ukupnoTrajanjeMin} min — {ukupnaCijena} €
        </ThemedText>
      </View>
      <Pressable style={styles.button} onPress={() => router.push("/rezervacija/frizer")}>
        <ThemedText style={[styles.buttonText, { color: primary }]}>Nastavi</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tekstBijeli: { color: "#fff", fontFamily: "Nunito_600SemiBold" },
  button: { backgroundColor: "#fff", borderRadius: 14, paddingVertical: 8, paddingHorizontal: 16 },
  buttonText: { fontFamily: "Nunito_700Bold" },
});
