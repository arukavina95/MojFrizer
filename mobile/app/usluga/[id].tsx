import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { CartBar } from '@/components/CartBar';
import { strings } from '@/lib/strings';
import { useService, useServiceVariations, type ServiceVariation } from '@/lib/queries/services';
import { useCart } from '@/lib/cart-context';

export default function UslugaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: service, isLoading } = useService(id);
  const { data: variations } = useServiceVariations(id);
  const { addItem } = useCart();
  const router = useRouter();
  const [dodano, setDodano] = useState(false);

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
        <ThemedText style={styles.upozorenje}>
          Ova usluga zahtijeva prethodnu konzultaciju sa salonom.
        </ThemedText>
      )}

      {imaVarijacije ? (
        <ThemedView style={styles.varijacije}>
          <ThemedText type="subtitle">Odaberite varijaciju</ThemedText>
          {variations!.map((v: ServiceVariation) => (
            <Pressable key={v.id} style={styles.varijacijaRed} onPress={() => dodajVarijaciju(v)}>
              <ThemedText>{v.naziv}</ThemedText>
              <ThemedText>
                {v.trajanje_min} min — {v.cijena} €
              </ThemedText>
            </Pressable>
          ))}
        </ThemedView>
      ) : (
        <Pressable style={styles.button} onPress={dodajOsnovnu}>
          <ThemedText style={styles.buttonText}>{strings.usluge.dodajURezervaciju}</ThemedText>
        </Pressable>
      )}

      {dodano && (
        <Pressable onPress={() => router.push('/rezervacija/frizer')}>
          <ThemedText type="defaultSemiBold" style={styles.nastaviLink}>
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
  cijena: { fontWeight: '600' },
  upozorenje: { color: '#b8860b' },
  varijacije: { marginTop: 12, gap: 6 },
  varijacijaRed: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ccc',
  },
  button: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
  nastaviLink: { marginTop: 8, textAlign: 'center' },
});
