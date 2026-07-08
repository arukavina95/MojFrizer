import { StyleSheet, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { strings } from "@/lib/strings";

export default function PrijavaScreen() {
  return (
    <View style={styles.container}>
      <ThemedText type="title">{strings.auth.prijavaNaslov}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
