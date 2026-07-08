import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { RequireAuthPrompt } from '@/components/RequireAuthPrompt';
import { strings } from '@/lib/strings';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';
import { useStaffById } from '@/lib/queries/staff';

export default function SazetakRezervacijeScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const { items, staffId, datum, vrijemeOd, napomena, ukupnoTrajanjeMin, ukupnaCijena, setNapomena, removeItem, resetCart } =
    useCart();
  const { data: frizer } = useStaffById(staffId);
  const [posiljanje, setPosiljanje] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);

  if (!session) {
    return <RequireAuthPrompt poruka="Prijavite se da dovršite rezervaciju." />;
  }

  if (items.length === 0 || !staffId || !datum || !vrijemeOd) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Rezervacija nije potpuna. Vratite se na odabir usluga.</ThemedText>
      </ThemedView>
    );
  }

  const imaKonzultaciju = items.some((i) => i.zahtijevaKonzultaciju);

  async function potvrdi() {
    setGreska(null);
    setPosiljanje(true);
    const { error } = await supabase.rpc('create_booking', {
      p_staff_id: staffId!,
      p_datum: datum!,
      p_vrijeme_od: vrijemeOd!,
      p_stavke: items.map((i) => ({ service_id: i.serviceId, varijacija: i.varijacija })),
      p_napomena: napomena || undefined,
    });
    setPosiljanje(false);
    if (error) {
      setGreska(error.message);
      return;
    }
    resetCart();
    router.replace('/(tabs)/termini');
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title">{strings.sazetak.naslov}</ThemedText>

      {items.map((item, index) => (
        <View key={index} style={styles.stavka}>
          <ThemedText style={{ flex: 1 }}>{item.naziv}</ThemedText>
          <ThemedText>{item.cijena} €</ThemedText>
          <Pressable onPress={() => removeItem(index)} style={styles.ukloni}>
            <ThemedText style={styles.ukloniTekst}>✕</ThemedText>
          </Pressable>
        </View>
      ))}

      <View style={styles.redak}>
        <ThemedText>Frizer</ThemedText>
        <ThemedText type="defaultSemiBold">{frizer?.ime ?? '...'}</ThemedText>
      </View>
      <View style={styles.redak}>
        <ThemedText>Termin</ThemedText>
        <ThemedText type="defaultSemiBold">
          {datum} u {vrijemeOd}
        </ThemedText>
      </View>
      <View style={styles.redak}>
        <ThemedText>{strings.sazetak.ukupnoTrajanje}</ThemedText>
        <ThemedText type="defaultSemiBold">{ukupnoTrajanjeMin} min</ThemedText>
      </View>
      <View style={styles.redak}>
        <ThemedText>{strings.sazetak.ukupnaCijena}</ThemedText>
        <ThemedText type="defaultSemiBold">{ukupnaCijena} €</ThemedText>
      </View>

      {imaKonzultaciju && (
        <ThemedText style={styles.upozorenje}>
          Odabrane usluge zahtijevaju konzultaciju — rezervacija će biti na čekanju dok je salon ne potvrdi.
        </ThemedText>
      )}

      <TextInput
        style={styles.napomena}
        placeholder={strings.sazetak.napomena}
        value={napomena}
        onChangeText={setNapomena}
        multiline
      />

      {greska && <ThemedText style={styles.greska}>{greska}</ThemedText>}

      <Pressable style={styles.button} onPress={potvrdi} disabled={posiljanje}>
        {posiljanje ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.buttonText}>{strings.sazetak.potvrdi}</ThemedText>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 10 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  stavka: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ukloni: { padding: 4 },
  ukloniTekst: { color: '#c0392b' },
  redak: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  upozorenje: { color: '#b8860b', marginTop: 8 },
  napomena: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    minHeight: 60,
    marginTop: 12,
  },
  greska: { color: '#c0392b' },
  button: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
});
