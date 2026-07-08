import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { RequireAuthPrompt } from '@/components/RequireAuthPrompt';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { strings } from '@/lib/strings';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';
import { useStaffById } from '@/lib/queries/staff';
import { useThemeColor } from '@/hooks/useThemeColor';

export default function SazetakRezervacijeScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const { items, staffId, datum, vrijemeOd, napomena, ukupnoTrajanjeMin, ukupnaCijena, setNapomena, removeItem, resetCart } =
    useCart();
  const { data: frizer } = useStaffById(staffId);
  const [posiljanje, setPosiljanje] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);
  const danger = useThemeColor({}, 'danger');
  const warning = useThemeColor({}, 'warning');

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

      <Card style={styles.kartica}>
        {items.map((item, index) => (
          <View key={index} style={styles.stavka}>
            <ThemedText style={{ flex: 1 }}>{item.naziv}</ThemedText>
            <ThemedText>{item.cijena} €</ThemedText>
            <Pressable onPress={() => removeItem(index)} style={styles.ukloni}>
              <ThemedText style={{ color: danger }}>✕</ThemedText>
            </Pressable>
          </View>
        ))}

        <View style={styles.razdjelnik} />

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
      </Card>

      {imaKonzultaciju && (
        <ThemedText style={[styles.upozorenje, { color: warning }]}>
          Odabrane usluge zahtijevaju konzultaciju — rezervacija će biti na čekanju dok je salon ne potvrdi.
        </ThemedText>
      )}

      <Input
        style={styles.napomena}
        placeholder={strings.sazetak.napomena}
        value={napomena}
        onChangeText={setNapomena}
        multiline
      />

      {greska && <ThemedText style={{ color: danger }}>{greska}</ThemedText>}

      <View style={styles.spacingTop}>
        <Button title={strings.sazetak.potvrdi} onPress={potvrdi} loading={posiljanje} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 10 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  kartica: { gap: 4 },
  stavka: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ukloni: { padding: 4 },
  razdjelnik: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(128,128,128,0.3)', marginVertical: 8 },
  redak: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  upozorenje: { marginTop: 4 },
  napomena: { minHeight: 60, marginTop: 4, textAlignVertical: 'top' },
  spacingTop: { marginTop: 4 },
});
