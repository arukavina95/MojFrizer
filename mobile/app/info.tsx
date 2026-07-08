import { Linking, Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Skeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/ErrorState';
import { strings } from '@/lib/strings';
import { useSalonSettings } from '@/lib/queries/settings';

const DANI: [string, string][] = [
  ['pon', 'Ponedjeljak'],
  ['uto', 'Utorak'],
  ['sri', 'Srijeda'],
  ['cet', 'Četvrtak'],
  ['pet', 'Petak'],
  ['sub', 'Subota'],
  ['ned', 'Nedjelja'],
];

type RadnoVrijemeDan = { od: string; do: string } | null;

export default function InfoScreen() {
  const { data: settings, isLoading, isError, refetch } = useSalonSettings();

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <Skeleton style={styles.skeletonNaslov} />
        <Skeleton style={styles.skeletonRedak} />
        <Skeleton style={styles.skeletonRedak} />
      </ThemedView>
    );
  }

  if (isError || !settings) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const radnoVrijeme = (settings.radno_vrijeme_salona as Record<string, RadnoVrijemeDan>) ?? {};

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title">{settings.naziv}</ThemedText>

      {settings.adresa && (
        <Pressable
          onPress={() =>
            Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.adresa!)}`)
          }
        >
          <ThemedText type="subtitle">{strings.info.adresa}</ThemedText>
          <ThemedText style={styles.link}>{settings.adresa}</ThemedText>
        </Pressable>
      )}

      {settings.telefon && (
        <Pressable onPress={() => Linking.openURL(`tel:${settings.telefon}`)}>
          <ThemedText type="subtitle">{strings.info.telefon}</ThemedText>
          <ThemedText style={styles.link}>{settings.telefon}</ThemedText>
        </Pressable>
      )}

      <ThemedView style={styles.sekcija}>
        <ThemedText type="subtitle">{strings.info.radnoVrijeme}</ThemedText>
        {DANI.map(([kod, naziv]) => {
          const vrijeme = radnoVrijeme[kod];
          return (
            <ThemedView key={kod} style={styles.redak}>
              <ThemedText>{naziv}</ThemedText>
              <ThemedText>{vrijeme ? `${vrijeme.od} – ${vrijeme.do}` : 'Zatvoreno'}</ThemedText>
            </ThemedView>
          );
        })}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 16 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  link: { color: '#2563eb', marginTop: 2 },
  sekcija: { gap: 4 },
  redak: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  skeletonNaslov: { height: 32, width: '60%', marginBottom: 8 },
  skeletonRedak: { height: 20, marginBottom: 8 },
});
