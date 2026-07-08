import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { RequireAuthPrompt } from "@/components/RequireAuthPrompt";
import { strings } from "@/lib/strings";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useProfile, useUpdateProfile } from "@/lib/queries/profile";

export default function ProfilScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const { data: profile, isLoading } = useProfile(session?.user.id);
  const updateProfile = useUpdateProfile(session?.user.id);

  const [ime, setIme] = useState("");
  const [prezime, setPrezime] = useState("");
  const [telefon, setTelefon] = useState("");

  useEffect(() => {
    if (profile) {
      setIme(profile.ime);
      setPrezime(profile.prezime);
      setTelefon(profile.telefon ?? "");
    }
  }, [profile]);

  if (!session) {
    return <RequireAuthPrompt poruka="Prijavite se da uredite svoj profil." />;
  }

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">{strings.profil.naslov}</ThemedText>

      <TextInput style={styles.input} placeholder={strings.auth.ime} value={ime} onChangeText={setIme} />
      <TextInput style={styles.input} placeholder={strings.auth.prezime} value={prezime} onChangeText={setPrezime} />
      <TextInput
        style={styles.input}
        placeholder={strings.auth.telefon}
        value={telefon}
        onChangeText={setTelefon}
        keyboardType="phone-pad"
      />

      <Pressable
        style={styles.button}
        onPress={() => updateProfile.mutate({ ime, prezime, telefon })}
        disabled={updateProfile.isPending}
      >
        {updateProfile.isPending ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <ThemedText style={styles.buttonText}>Spremi</ThemedText>
        )}
      </Pressable>

      <Pressable style={styles.infoLink} onPress={() => router.push('/info')}>
        <ThemedText>{strings.info.naslov}</ThemedText>
      </Pressable>

      <Pressable style={styles.odjavaButton} onPress={() => supabase.auth.signOut()}>
        <ThemedText>{strings.profil.odjava}</ThemedText>
      </Pressable>
    </ThemedView>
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
  infoLink: { marginTop: 16, alignItems: "center" },
  odjavaButton: { marginTop: 12, alignItems: "center" },
});
