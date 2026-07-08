import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Skeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/ErrorState';
import { strings } from '@/lib/strings';
import { useAuth } from '@/lib/auth-context';
import { useServices, type Service } from '@/lib/queries/services';
import { useAktivnePromocije } from '@/lib/queries/promotions';
import { useSljedeciTermin, type MojTermin } from '@/lib/queries/bookings';

type Promotion = { id: string; naslov: string; opis: string | null };

export default function PocetnaScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const { data: usluge, isLoading: uslugeUcitavanje, isError: uslugeGreska, refetch: ponoviUsluge } = useServices();
  const { data: promocije } = useAktivnePromocije();
  const { data: sljedeciTermin } = useSljedeciTermin(session?.user.id);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="title">{strings.pocetna.naslov}</ThemedText>

      <Pressable style={styles.cta} onPress={() => router.push('/(tabs)/usluge')}>
        <ThemedText style={styles.ctaTekst}>{strings.pocetna.rezervirajTermin}</ThemedText>
      </Pressable>

      {sljedeciTermin && (
        <ThemedView style={styles.sekcija}>
          <ThemedText type="subtitle">{strings.pocetna.sljedeciTermin}</ThemedText>
          <View style={styles.karticaTermin}>
            <ThemedText type="defaultSemiBold">
              {sljedeciTermin.datum} u {sljedeciTermin.vrijeme_od.slice(0, 5)}
            </ThemedText>
            <ThemedText>{sljedeciTermin.staff?.ime}</ThemedText>
            <ThemedText style={styles.opis}>
              {sljedeciTermin.booking_items.map((i: MojTermin['booking_items'][number]) => i.services?.naziv).join(', ')}
            </ThemedText>
          </View>
        </ThemedView>
      )}

      {promocije && promocije.length > 0 && (
        <ThemedView style={styles.sekcija}>
          <ThemedText type="subtitle">{strings.pocetna.promocije}</ThemedText>
          {promocije.map((p: Promotion) => (
            <View key={p.id} style={styles.karticaPromo}>
              <ThemedText type="defaultSemiBold">{p.naslov}</ThemedText>
              {p.opis && <ThemedText style={styles.opis}>{p.opis}</ThemedText>}
            </View>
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
            <Pressable
              key={s.id}
              style={styles.karticaUsluga}
              onPress={() => router.push({ pathname: '/usluga/[id]', params: { id: s.id } })}
            >
              <ThemedText>{s.naziv}</ThemedText>
              <ThemedText type="defaultSemiBold">{s.cijena} €</ThemedText>
            </Pressable>
          ))
        )}
      </ThemedView>

      <Pressable style={styles.infoLink} onPress={() => router.push('/info')}>
        <ThemedText>{strings.info.naslov}</ThemedText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 12 },
  cta: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  ctaTekst: { color: '#fff', fontWeight: '600', fontSize: 16 },
  sekcija: { marginTop: 20, gap: 8 },
  opis: { opacity: 0.7 },
  karticaTermin: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    gap: 2,
  },
  karticaPromo: {
    borderWidth: 1,
    borderColor: '#e0b84b',
    backgroundColor: 'rgba(224,184,75,0.08)',
    borderRadius: 10,
    padding: 12,
    gap: 2,
  },
  karticaUsluga: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ccc',
  },
  infoLink: { marginTop: 24, marginBottom: 8, alignItems: 'center' },
  skeletonRedak: { height: 44, marginBottom: 8 },
});
