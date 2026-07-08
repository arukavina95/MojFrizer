import { useState } from "react";
import { Link } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { strings } from "@/lib/strings";
import { supabase } from "@/lib/supabase";
import { prevediGresku } from "@/lib/prijevod-gresaka";

export default function PrijavaScreen() {
  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [loading, setLoading] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);

  async function handlePrijava() {
    setGreska(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: lozinka });
    setLoading(false);
    if (error) setGreska(prevediGresku(error.message));
  }

  return (
    <View style={styles.container}>
      <ThemedText type="title">{strings.auth.prijavaNaslov}</ThemedText>

      <TextInput
        style={styles.input}
        placeholder={strings.auth.email}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder={strings.auth.lozinka}
        value={lozinka}
        onChangeText={setLozinka}
        secureTextEntry
      />

      {greska && <ThemedText style={styles.greska}>{greska}</ThemedText>}

      <Pressable style={styles.button} onPress={handlePrijava} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.buttonText}>{strings.auth.prijaviSe}</ThemedText>}
      </Pressable>

      <Link href="/(auth)/registracija" style={styles.link}>
        <ThemedText>{strings.auth.nemasRacun}</ThemedText>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#111",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  link: { marginTop: 12, alignItems: "center" },
  greska: { color: "#c0392b" },
});
