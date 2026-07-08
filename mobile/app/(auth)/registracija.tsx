import { useState } from "react";
import { Link } from "expo-router";
import { StyleSheet, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { strings } from "@/lib/strings";
import { supabase } from "@/lib/supabase";
import { prevediGresku } from "@/lib/prijevod-gresaka";
import { useThemeColor } from "@/hooks/useThemeColor";

export default function RegistracijaScreen() {
  const [ime, setIme] = useState("");
  const [prezime, setPrezime] = useState("");
  const [telefon, setTelefon] = useState("");
  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [loading, setLoading] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);
  const danger = useThemeColor({}, "danger");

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
    <ThemedView style={styles.container}>
      <ThemedText type="title">{strings.auth.registracijaNaslov}</ThemedText>

      <Input placeholder={strings.auth.ime} value={ime} onChangeText={setIme} autoCapitalize="words" />
      <Input placeholder={strings.auth.prezime} value={prezime} onChangeText={setPrezime} autoCapitalize="words" />
      <Input placeholder={strings.auth.telefon} value={telefon} onChangeText={setTelefon} keyboardType="phone-pad" />
      <Input
        placeholder={strings.auth.email}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Input placeholder={strings.auth.lozinka} value={lozinka} onChangeText={setLozinka} secureTextEntry />

      {greska && <ThemedText style={{ color: danger }}>{greska}</ThemedText>}

      <View style={styles.spacingTop}>
        <Button title={strings.auth.registrirajSe} onPress={handleRegistracija} loading={loading} />
      </View>

      <Link href="/(auth)/prijava" style={styles.link}>
        <ThemedText type="link">{strings.auth.imasRacun}</ThemedText>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
  spacingTop: { marginTop: 8 },
  link: { marginTop: 12, alignItems: "center" },
});
