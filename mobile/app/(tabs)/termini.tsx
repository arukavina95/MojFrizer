import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, SectionList, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { RequireAuthPrompt } from '@/components/RequireAuthPrompt';
import { Skeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/ErrorState';
import { Card } from '@/components/Card';
import { strings } from '@/lib/strings';
import { useAuth } from '@/lib/auth-context';
import { useMojiTermini, useOtkaziTermin, type MojTermin } from '@/lib/queries/bookings';
import { useThemeColor } from '@/hooks/useThemeColor';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Na čekanju',
  confirmed: 'Potvrđeno',
  cancelled: 'Otkazano',
  completed: 'Odrađeno',
  no_show: 'Nije se pojavio/la',
};

export default function MojiTerminiScreen() {
  const { session } = useAuth();
  const { data: termini, isLoading, isError, refetch } = useMojiTermini(session?.user.id);
  const otkaziTermin = useOtkaziTermin();
  const [otkazivanjeId, setOtkazivanjeId] = useState<string | null>(null);
  const success = useThemeColor({}, 'success');
  const warningColor = useThemeColor({}, 'warning');
  const danger = useThemeColor({}, 'danger');
  const muted = useThemeColor({}, 'textMuted');

  const STATUS_COLORS: Record<string, string> = {
    pending: warningColor,
    confirmed: success,
    cancelled: muted,
    completed: muted,
    no_show: danger,
  };

  const danas = new Date().toISOString().slice(0, 10);

  const sekcije = useMemo(() => {
    const nadolazeci = (termini ?? []).filter(
      (t: MojTermin) => t.datum >= danas && (t.status === 'pending' || t.status === 'confirmed')
    );
    const prosli = (termini ?? []).filter(
      (t: MojTermin) => !(t.datum >= danas && (t.status === 'pending' || t.status === 'confirmed'))
    );
    return [
      { title: strings.mojiTermini.nadolazeci, data: nadolazeci },
      { title: strings.mojiTermini.prosli, data: prosli },
    ];
  }, [termini, danas]);

  if (!session) {
    return <RequireAuthPrompt poruka="Prijavite se da vidite svoje termine." />;
  }

  if (isLoading) {
    return (
      <ThemedView style={styles.list}>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} style={styles.skeletonKartica} />
        ))}
      </ThemedView>
    );
  }

  if (isError) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  function otkazi(termin: MojTermin) {
    Alert.alert('Otkazivanje termina', 'Jeste li sigurni da želite otkazati ovaj termin?', [
      { text: 'Ne', style: 'cancel' },
      {
        text: 'Da, otkaži',
        style: 'destructive',
        onPress: async () => {
          setOtkazivanjeId(termin.id);
          try {
            await otkaziTermin.mutateAsync(termin.id);
          } catch (e) {
            Alert.alert('Greška', e instanceof Error ? e.message : 'Otkazivanje nije uspjelo.');
          } finally {
            setOtkazivanjeId(null);
          }
        },
      },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <SectionList
        contentContainerStyle={styles.list}
        sections={sekcije}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<ThemedText type="title">{strings.mojiTermini.naslov}</ThemedText>}
        renderSectionHeader={({ section }) =>
          section.data.length > 0 ? (
            <ThemedText type="subtitle" style={styles.sekcija}>
              {section.title}
            </ThemedText>
          ) : null
        }
        renderItem={({ item }) => (
          <Card style={styles.kartica}>
            <View style={styles.redak}>
              <ThemedText type="defaultSemiBold">
                {item.datum} u {item.vrijeme_od.slice(0, 5)}
              </ThemedText>
              <ThemedText style={[styles.status, { color: STATUS_COLORS[item.status] }]}>
                {STATUS_LABELS[item.status] ?? item.status}
              </ThemedText>
            </View>
            <ThemedText style={styles.frizer}>{item.staff?.ime ?? 'Frizer'}</ThemedText>
            {item.booking_items.map((stavka: MojTermin['booking_items'][number]) => (
              <ThemedText key={stavka.id} style={styles.stavka}>
                • {stavka.services?.naziv ?? 'Usluga'}
                {stavka.varijacija ? ` — ${stavka.varijacija}` : ''}
              </ThemedText>
            ))}
            <ThemedText style={styles.ukupno}>
              {item.ukupno_trajanje_min} min — {item.ukupna_cijena} €
            </ThemedText>
            {(item.status === 'pending' || item.status === 'confirmed') && (
              <Pressable style={styles.otkaziButton} onPress={() => otkazi(item)} disabled={otkazivanjeId === item.id}>
                {otkazivanjeId === item.id ? (
                  <ActivityIndicator size="small" />
                ) : (
                  <ThemedText style={{ color: danger }}>{strings.mojiTermini.otkazi}</ThemedText>
                )}
              </Pressable>
            )}
          </Card>
        )}
        ListEmptyComponent={<ThemedText style={styles.prazno}>Još nemate rezervacija.</ThemedText>}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 8 },
  sekcija: { marginTop: 16, marginBottom: 6 },
  prazno: { textAlign: 'center', marginTop: 24, opacity: 0.6 },
  skeletonKartica: { height: 90, borderRadius: 16 },
  kartica: {
    marginBottom: 8,
    gap: 4,
  },
  redak: { flexDirection: 'row', justifyContent: 'space-between' },
  status: { fontSize: 13, fontFamily: 'Nunito_700Bold' },
  frizer: { opacity: 0.7 },
  stavka: { fontSize: 14 },
  ukupno: { marginTop: 4, fontFamily: 'Nunito_700Bold' },
  otkaziButton: { marginTop: 8, alignItems: 'flex-start' },
});
