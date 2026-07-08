import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { strings } from '@/lib/strings';

export default function SazetakRezervacijeScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">{strings.sazetak.naslov}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
