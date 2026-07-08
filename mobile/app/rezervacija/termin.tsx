import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useQueries, useQuery } from '@tanstack/react-query';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Skeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/ErrorState';
import { Card } from '@/components/Card';
import { strings } from '@/lib/strings';
import { useCart } from '@/lib/cart-context';
import { useStaffZaUsluge, type Staff } from '@/lib/queries/staff';
import { dohvatiSlobodneSlotove } from '@/lib/queries/schedule';
import { useThemeColor } from '@/hooks/useThemeColor';

function sljedecihNDana(n: number): string[] {
  const datumi: string[] = [];
  const danas = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(danas);
    d.setDate(danas.getDate() + i);
    datumi.push(d.toISOString().slice(0, 10));
  }
  return datumi;
}

function formatirajDan(datumISO: string): { dan: string; broj: string } {
  const d = new Date(datumISO + 'T00:00:00');
  const dani = ['Ned', 'Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub'];
  return { dan: dani[d.getDay()], broj: String(d.getDate()) };
}

export default function OdabirTerminaScreen() {
  const router = useRouter();
  const { items, staffId, ukupnoTrajanjeMin, setStaffId, setTermin } = useCart();
  const serviceIds = useMemo(() => [...new Set(items.map((i) => i.serviceId))], [items]);
  const [odabraniDatum, setOdabraniDatum] = useState(sljedecihNDana(1)[0]);
  const dani = useMemo(() => sljedecihNDana(21), []);
  const primary = useThemeColor({}, 'primary');
  const border = useThemeColor({}, 'border');

  const { data: kandidati } = useStaffZaUsluge(staffId ? [] : serviceIds);
  const kandidatIds: string[] = staffId ? [staffId] : (kandidati ?? []).map((s: Staff) => s.id);

  const jedanFrizerUpit = useQuery<string[]>({
    queryKey: ['slobodni-slotovi', staffId, odabraniDatum, ukupnoTrajanjeMin],
    queryFn: () => dohvatiSlobodneSlotove(staffId!, odabraniDatum, ukupnoTrajanjeMin),
    enabled: !!staffId,
  });

  const viseFrizeraUpiti = useQueries({
    queries: (!staffId ? kandidatIds : []).map((id: string) => ({
      queryKey: ['slobodni-slotovi', id, odabraniDatum, ukupnoTrajanjeMin],
      queryFn: (): Promise<string[]> => dohvatiSlobodneSlotove(id, odabraniDatum, ukupnoTrajanjeMin),
    })),
  });

  const ucitavanje = staffId ? jedanFrizerUpit.isLoading : viseFrizeraUpiti.some((q) => q.isLoading);
  const greska = staffId ? jedanFrizerUpit.isError : viseFrizeraUpiti.some((q) => q.isError);

  function ponoviUcitavanje() {
    if (staffId) {
      jedanFrizerUpit.refetch();
    } else {
      viseFrizeraUpiti.forEach((q) => q.refetch());
    }
  }

  // Za "bilo koji frizer": mapiraj svaki slobodan termin na prvog dostupnog frizera.
  const slotoviSaFrizerom = useMemo(() => {
    if (staffId) {
      return (jedanFrizerUpit.data ?? []).map((vrijeme: string) => ({ vrijeme, staffId }));
    }
    const mapa = new Map<string, string>();
    kandidatIds.forEach((id: string, index: number) => {
      const slotovi: string[] = (viseFrizeraUpiti[index]?.data as string[]) ?? [];
      for (const vrijeme of slotovi) {
        if (!mapa.has(vrijeme)) mapa.set(vrijeme, id);
      }
    });
    return [...mapa.entries()]
      .sort(([a]: [string, string], [b]: [string, string]) => a.localeCompare(b))
      .map(([vrijeme, id]: [string, string]) => ({ vrijeme, staffId: id }));
  }, [staffId, jedanFrizerUpit.data, viseFrizeraUpiti, kandidatIds]);

  function odaberiSlot(vrijeme: string, resolvedStaffId: string) {
    if (!staffId) setStaffId(resolvedStaffId);
    setTermin(odabraniDatum, vrijeme);
    router.push('/rezervacija/sazetak');
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daniScroll}>
        {dani.map((datum) => {
          const { dan, broj } = formatirajDan(datum);
          const aktivan = datum === odabraniDatum;
          return (
            <Pressable
              key={datum}
              style={[
                styles.danItem,
                { borderColor: border },
                aktivan && { backgroundColor: primary, borderColor: primary },
              ]}
              onPress={() => setOdabraniDatum(datum)}
            >
              <ThemedText style={aktivan ? styles.danTekstAktivan : undefined}>{dan}</ThemedText>
              <ThemedText style={aktivan ? styles.danTekstAktivan : undefined} type="defaultSemiBold">
                {broj}
              </ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>

      {ucitavanje ? (
        <View style={styles.list}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} style={styles.skeletonSlot} />
          ))}
        </View>
      ) : greska ? (
        <ErrorState onRetry={ponoviUcitavanje} />
      ) : (
        <FlatList
          contentContainerStyle={styles.list}
          data={slotoviSaFrizerom}
          keyExtractor={(item) => item.vrijeme}
          ListEmptyComponent={<ThemedText style={styles.prazno}>Nema slobodnih termina ovog dana.</ThemedText>}
          numColumns={3}
          renderItem={({ item }) => (
            <Pressable onPress={() => odaberiSlot(item.vrijeme, item.staffId)} style={styles.slotWrapper}>
              <Card style={styles.slot}>
                <ThemedText>{item.vrijeme}</ThemedText>
              </Card>
            </Pressable>
          )}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  daniScroll: { flexGrow: 0, padding: 12 },
  danItem: {
    width: 52,
    alignItems: 'center',
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  danTekstAktivan: { color: '#fff' },
  list: { padding: 12, gap: 8 },
  prazno: { textAlign: 'center', marginTop: 24, opacity: 0.6 },
  slotWrapper: { flex: 1, margin: 4 },
  slot: {
    alignItems: 'center',
  },
  skeletonSlot: { width: '31%', height: 44, marginRight: '2%', marginBottom: 8, borderRadius: 14 },
});
