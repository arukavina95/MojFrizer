import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { strings } from '@/lib/strings';
import { useStaff, type Staff } from '@/lib/queries/staff';

export default function OdabirFrizeraScreen() {
  const { data: staff, isLoading } = useStaff();

  if (isLoading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        contentContainerStyle={styles.list}
        data={staff ?? []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <Pressable style={styles.bilokoji}>
            <ThemedText type="defaultSemiBold">{strings.frizeri.bilokojiFrizer}</ThemedText>
          </Pressable>
        }
        renderItem={({ item }: { item: Staff }) => (
          <Pressable style={styles.kartica}>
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
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 10 },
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
});
