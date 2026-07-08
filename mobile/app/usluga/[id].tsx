import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { CartBar } from '@/components/CartBar';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { strings } from '@/lib/strings';
import { useService, useServiceVariations, type ServiceVariation } from '@/lib/queries/services';
import { useCart } from '@/lib/cart-context';
import { useThemeColor } from '@/hooks/useThemeColor';

export default function UslugaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: service, isLoading } = useService(id);
  const { data: variations } = useServiceVariations(id);
  const { addItem } = useCart();
  const router = useRouter();
  const [dodano, setDodano] = useState(false);
  const warning = useThemeColor({}, 'warning');

  if (isLoading || !service) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  function dodajOsnovnu() {
    addItem({
      serviceId: service!.id,
      naziv: service!.naziv,
      varijacija: null,
      trajanjeMin: service!.trajanje_min,
      cijena: service!.cijena,
      zahtijevaKonzultaciju: service!.zahtijeva_konzultaciju,
    });
    setDodano(true);
  }

  function dodajVarijaciju(v: ServiceVariation) {
    addItem({
      serviceId: service!.id,
      naziv: `${service!.naziv} — ${v.naziv}`,
      varijacija: v.naziv,
      trajanjeMin: v.trajanje_min,
      cijena: v.cijena,
      zahtijevaKonzultaciju: service!.zahtijeva_konzultaciju,
    });
    setDodano(true);
  }

  const imaVarijacije = variations && variations.length > 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title">{service.naziv}</ThemedText>
      {service.opis && <ThemedText style={styles.opis}>{service.opis}</ThemedText>}

      {!imaVarijacije && (
        <ThemedView style={styles.osnovno}>
          <ThemedText>{service.trajanje_min} min</ThemedText>
          <ThemedText style={styles.cijena}>{service.cijena} €</ThemedText>
        </ThemedView>
      )}

      {service.zahtijeva_konzultaciju && (
        <ThemedText style={[styles.upozorenje, { color: warning }]}>
          Ova usluga zahtijeva prethodnu konzultaciju sa salonom.
        </ThemedText>
      )}

      {imaVarijacije ? (
        <ThemedView style={styles.varijacije}>
          <ThemedText type="subtitle">Odaberite varijaciju</ThemedText>
          {variations!.map((v: ServiceVariation) => (
            <Pressable key={v.id} onPress={() => dodajVarijaciju(v)}>
              <Card style={styles.varijacijaRed}>
                <ThemedText>{v.naziv}</ThemedText>
                <ThemedText>
                  {v.trajanje_min} min — {v.cijena} €
                </ThemedText>
              </Card>
            </Pressable>
          ))}
        </ThemedView>
      ) : (
        <Button title={strings.usluge.dodajURezervaciju} onPress={dodajOsnovnu} />
      )}

      {dodano && (
        <Pressable onPress={() => router.push('/rezervacija/frizer')}>
          <ThemedText type="link" style={styles.nastaviLink}>
            Dodano u rezervaciju — nastavi na odabir frizera →
          </ThemedText>
        </Pressable>
      )}

      <CartBar />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 12, paddingBottom: 80 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  opis: { opacity: 0.7 },
  osnovno: { flexDirection: 'row', justifyContent: 'space-between' },
  cijena: { fontFamily: 'Nunito_700Bold' },
  upozorenje: {},
  varijacije: { marginTop: 12, gap: 8 },
  varijacijaRed: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 0,
  },
  nastaviLink: { marginTop: 8, textAlign: 'center' },
});
