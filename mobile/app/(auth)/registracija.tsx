import { StyleSheet, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { strings } from "@/lib/strings";

export default function RegistracijaScreen() {
  return (
    <View style={styles.container}>
      <ThemedText type="title">{strings.auth.registracijaNaslov}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
