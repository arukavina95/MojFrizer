import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Skeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/ErrorState';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { strings } from '@/lib/strings';
import { useAuth } from '@/lib/auth-context';
import { useServices, type Service } from '@/lib/queries/services';
import { useAktivnePromocije } from '@/lib/queries/promotions';
import { useSljedeciTermin, type MojTermin } from '@/lib/queries/bookings';
import { useThemeColor } from '@/hooks/useThemeColor';

type Promotion = { id: string; naslov: string; opis: string | null };

export default function PocetnaScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const { data: usluge, isLoading: uslugeUcitavanje, isError: uslugeGreska, refetch: ponoviUsluge } = useServices();
  const { data: promocije } = useAktivnePromocije();
  const { data: sljedeciTermin } = useSljedeciTermin(session?.user.id);
  const primaryTint = useThemeColor({}, 'primaryTint');
  const primary = useThemeColor({}, 'primary');

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title">{strings.pocetna.naslov}</ThemedText>

      <Button title={strings.pocetna.rezervirajTermin} onPress={() => router.push('/(tabs)/usluge')} style={styles.cta} />

      {sljedeciTermin && (
        <ThemedView style={styles.sekcija}>
          <ThemedText type="subtitle">{strings.pocetna.sljedeciTermin}</ThemedText>
          <Card>
            <ThemedText type="defaultSemiBold">
              {sljedeciTermin.datum} u {sljedeciTermin.vrijeme_od.slice(0, 5)}
            </ThemedText>
            <ThemedText>{sljedeciTermin.staff?.ime}</ThemedText>
            <ThemedText style={styles.opis}>
              {sljedeciTermin.booking_items.map((i: MojTermin['booking_items'][number]) => i.services?.naziv).join(', ')}
            </ThemedText>
          </Card>
        </ThemedView>
      )}

      {promocije && promocije.length > 0 && (
        <ThemedView style={styles.sekcija}>
          <ThemedText type="subtitle">{strings.pocetna.promocije}</ThemedText>
          {promocije.map((p: Promotion) => (
            <Card key={p.id} style={[styles.karticaPromo, { backgroundColor: primaryTint, borderColor: primary }]}>
              <ThemedText type="defaultSemiBold">{p.naslov}</ThemedText>
              {p.opis && <ThemedText style={styles.opis}>{p.opis}</ThemedText>}
            </Card>
          ))}
        </ThemedView>
      )}

      <ThemedView style={styles.sekcija}>
        <ThemedText type="subtitle">{strings.usluge.naslov}</ThemedText>
        {uslugeUcitavanje ? (
          <>
            <Skeleton style={styles.skeletonRedak} />
            <Skeleton style={styles.skeletonRedak} />
          </>
        ) : uslugeGreska ? (
          <ErrorState poruka="Usluge se ne mogu učitati." onRetry={() => ponoviUsluge()} />
        ) : (
          (usluge ?? []).slice(0, 4).map((s: Service) => (
            <Pressable key={s.id} onPress={() => router.push({ pathname: '/usluga/[id]', params: { id: s.id } })}>
              <Card style={styles.karticaUsluga}>
                <ThemedText>{s.naziv}</ThemedText>
                <ThemedText type="defaultSemiBold">{s.cijena} €</ThemedText>
              </Card>
            </Pressable>
          ))
        )}
      </ThemedView>

      <Pressable style={styles.infoLink} onPress={() => router.push('/info')}>
        <ThemedText type="link">{strings.info.naslov}</ThemedText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 12 },
  cta: { marginTop: 8 },
  sekcija: { marginTop: 20, gap: 8 },
  opis: { opacity: 0.7 },
  karticaPromo: { gap: 2 },
  karticaUsluga: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLink: { marginTop: 24, marginBottom: 8, alignItems: 'center' },
  skeletonRedak: { height: 44, marginBottom: 8, borderRadius: 16 },
});
