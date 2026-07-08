import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { CartBar } from '@/components/CartBar';
import { Skeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/ErrorState';
import { Card } from '@/components/Card';
import { strings } from '@/lib/strings';
import { useServices, type Service } from '@/lib/queries/services';

type ListItem = { type: 'kategorija'; naziv: string } | { type: 'usluga'; service: Service };

export default function UslugeScreen() {
  const router = useRouter();
  const { data: services, isLoading, isError, refetch } = useServices();

  if (isLoading) {
    return (
      <ThemedView style={styles.list}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} style={styles.skeletonRedak} />
        ))}
      </ThemedView>
    );
  }

  if (isError) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const items: ListItem[] = [];
  let zadnjaKategorija = '';
  for (const service of services ?? []) {
    if (service.kategorija !== zadnjaKategorija) {
      items.push({ type: 'kategorija', naziv: service.kategorija });
      zadnjaKategorija = service.kategorija;
    }
    items.push({ type: 'usluga', service });
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        contentContainerStyle={styles.list}
        data={items}
        keyExtractor={(item, index) => (item.type === 'kategorija' ? `k-${item.naziv}` : item.service.id) + index}
        ListHeaderComponent={<ThemedText type="title">{strings.usluge.naslov}</ThemedText>}
        renderItem={({ item }) =>
          item.type === 'kategorija' ? (
            <ThemedText type="subtitle" style={styles.kategorija}>
              {item.naziv}
            </ThemedText>
          ) : (
            <Pressable
              onPress={() => router.push({ pathname: '/usluga/[id]', params: { id: item.service.id } })}
            >
              <Card style={styles.usluga}>
                <View style={{ flex: 1 }}>
                  <ThemedText style={styles.uslugaNaziv}>{item.service.naziv}</ThemedText>
                  <ThemedText style={styles.uslugaMeta}>{item.service.trajanje_min} min</ThemedText>
                </View>
                <ThemedText style={styles.uslugaCijena}>{item.service.cijena} €</ThemedText>
              </Card>
            </Pressable>
          )
        }
      />
      <CartBar />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 4 },
  skeletonRedak: { height: 60, marginBottom: 8, borderRadius: 16 },
  kategorija: { marginTop: 16, marginBottom: 6 },
  usluga: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  uslugaNaziv: { fontSize: 16 },
  uslugaMeta: { fontSize: 13, opacity: 0.6 },
  uslugaCijena: { fontFamily: 'Nunito_700Bold', fontSize: 16 },
});
