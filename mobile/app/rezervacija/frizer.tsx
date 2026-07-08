import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Skeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/ErrorState';
import { strings } from '@/lib/strings';
import { useStaffZaUsluge, type Staff } from '@/lib/queries/staff';
import { useCart } from '@/lib/cart-context';

export default function OdabirFrizeraScreen() {
  const router = useRouter();
  const { items, setStaffId } = useCart();
  const serviceIds = useMemo(() => [...new Set(items.map((i) => i.serviceId))], [items]);
  const { data: staff, isLoading, isError, refetch } = useStaffZaUsluge(serviceIds);

  if (items.length === 0) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Prvo odaberite barem jednu uslugu.</ThemedText>
      </ThemedView>
    );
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

  function odaberi(staffId: string | null) {
    setStaffId(staffId);
    router.push('/rezervacija/termin');
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        contentContainerStyle={styles.list}
        data={staff ?? []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <Pressable style={styles.bilokoji} onPress={() => odaberi(null)}>
            <ThemedText type="defaultSemiBold">{strings.frizeri.bilokojiFrizer}</ThemedText>
          </Pressable>
        }
        ListEmptyComponent={
          <ThemedText style={styles.prazno}>Nijedan frizer trenutno ne radi sve odabrane usluge.</ThemedText>
        }
        renderItem={({ item }: { item: Staff }) => (
          <Pressable style={styles.kartica} onPress={() => odaberi(item.id)}>
            {item.foto_url ? (
              <Image source={{ uri: item.foto_url }} style={styles.foto} />
            ) : (
              <View style={[styles.foto, styles.fotoPlaceholder]} />
            )}
            <View style={{ flex: 1 }}>
              <ThemedText type="defaultSemiBold">{item.ime}</ThemedText>
              {item.bio && <ThemedText style={styles.bio}>{item.bio}</ThemedText>}
            </View>
          </Pressable>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  list: { padding: 16, gap: 10 },
  prazno: { textAlign: 'center', marginTop: 24, opacity: 0.6 },
  bilokoji: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
    marginBottom: 8,
  },
  kartica: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
  },
  foto: { width: 56, height: 56, borderRadius: 28 },
  fotoPlaceholder: { backgroundColor: '#ddd' },
  bio: { fontSize: 13, opacity: 0.7 },
  skeletonKartica: { height: 80, borderRadius: 10 },
});
