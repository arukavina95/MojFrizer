import { useState } from "react";
import { Link } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { strings } from "@/lib/strings";
import { supabase } from "@/lib/supabase";
import { prevediGresku } from "@/lib/prijevod-gresaka";

export default function RegistracijaScreen() {
  const [ime, setIme] = useState("");
  const [prezime, setPrezime] = useState("");
  const [telefon, setTelefon] = useState("");
  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [loading, setLoading] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);

  async function handleRegistracija() {
    setGreska(null);
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password: lozinka,
      options: { data: { ime, prezime, telefon } },
    });
    setLoading(false);
    if (error) setGreska(prevediGresku(error.message));
  }

  return (
    <View style={styles.container}>
      <ThemedText type="title">{strings.auth.registracijaNaslov}</ThemedText>

      <TextInput
        style={styles.input}
        placeholder={strings.auth.ime}
        value={ime}
        onChangeText={setIme}
        autoCapitalize="words"
      />
      <TextInput
        style={styles.input}
        placeholder={strings.auth.prezime}
        value={prezime}
        onChangeText={setPrezime}
        autoCapitalize="words"
      />
      <TextInput
        style={styles.input}
        placeholder={strings.auth.telefon}
        value={telefon}
        onChangeText={setTelefon}
        keyboardType="phone-pad"
      />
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

      <Pressable style={styles.button} onPress={handleRegistracija} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.buttonText}>{strings.auth.registrirajSe}</ThemedText>}
      </Pressable>

      <Link href="/(auth)/prijava" style={styles.link}>
        <ThemedText>{strings.auth.imasRacun}</ThemedText>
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
