import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Linking, Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { RequireAuthPrompt } from "@/components/RequireAuthPrompt";
import { Skeleton } from "@/components/Skeleton";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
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
        <Skeleton style={styles.skeletonRedak} />
        <Skeleton style={styles.skeletonRedak} />
        <Skeleton style={styles.skeletonRedak} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">{strings.profil.naslov}</ThemedText>

      <Input placeholder={strings.auth.ime} value={ime} onChangeText={setIme} />
      <Input placeholder={strings.auth.prezime} value={prezime} onChangeText={setPrezime} />
      <Input placeholder={strings.auth.telefon} value={telefon} onChangeText={setTelefon} keyboardType="phone-pad" />

      <View style={styles.spacingTop}>
        <Button
          title="Spremi"
          onPress={() => updateProfile.mutate({ ime, prezime, telefon })}
          loading={updateProfile.isPending}
        />
      </View>

      <Pressable style={styles.infoLink} onPress={() => router.push('/info')}>
        <ThemedText type="link">{strings.info.naslov}</ThemedText>
      </Pressable>

      {!!process.env.EXPO_PUBLIC_PRIVACY_URL && (
        <Pressable style={styles.infoLink} onPress={() => Linking.openURL(process.env.EXPO_PUBLIC_PRIVACY_URL!)}>
          <ThemedText type="link">Pravila privatnosti</ThemedText>
        </Pressable>
      )}

      {!!process.env.EXPO_PUBLIC_TERMS_URL && (
        <Pressable style={styles.infoLink} onPress={() => Linking.openURL(process.env.EXPO_PUBLIC_TERMS_URL!)}>
          <ThemedText type="link">Uvjeti korištenja</ThemedText>
        </Pressable>
      )}

      <Pressable style={styles.odjavaButton} onPress={() => supabase.auth.signOut()}>
        <ThemedText>{strings.profil.odjava}</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
  spacingTop: { marginTop: 8 },
  skeletonRedak: { height: 48 },
  infoLink: { marginTop: 16, alignItems: "center" },
  odjavaButton: { marginTop: 12, alignItems: "center" },
});
