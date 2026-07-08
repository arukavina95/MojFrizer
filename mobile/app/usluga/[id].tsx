import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { strings } from '@/lib/strings';
import { useService, useServiceVariations, type ServiceVariation } from '@/lib/queries/services';

export default function UslugaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: service, isLoading } = useService(id);
  const { data: variations } = useServiceVariations(id);

  if (isLoading || !service) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title">{service.naziv}</ThemedText>
      {service.opis && <ThemedText style={styles.opis}>{service.opis}</ThemedText>}

      <ThemedView style={styles.osnovno}>
        <ThemedText>{service.trajanje_min} min</ThemedText>
        <ThemedText style={styles.cijena}>{service.cijena} €</ThemedText>
      </ThemedView>

      {service.zahtijeva_konzultaciju && (
        <ThemedText style={styles.upozorenje}>
          Ova usluga zahtijeva prethodnu konzultaciju sa salonom.
        </ThemedText>
      )}

      {variations && variations.length > 0 && (
        <ThemedView style={styles.varijacije}>
          <ThemedText type="subtitle">Varijacije</ThemedText>
          {variations.map((v: ServiceVariation) => (
            <ThemedView key={v.id} style={styles.varijacijaRed}>
              <ThemedText>{v.naziv}</ThemedText>
              <ThemedText>
                {v.trajanje_min} min — {v.cijena} €
              </ThemedText>
            </ThemedView>
          ))}
        </ThemedView>
      )}

      <Pressable style={styles.button}>
        <ThemedText style={styles.buttonText}>{strings.usluge.dodajURezervaciju}</ThemedText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 12 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  opis: { opacity: 0.7 },
  osnovno: { flexDirection: 'row', justifyContent: 'space-between' },
  cijena: { fontWeight: '600' },
  upozorenje: { color: '#b8860b' },
  varijacije: { marginTop: 12, gap: 6 },
  varijacijaRed: { flexDirection: 'row', justifyContent: 'space-between' },
  button: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
});
