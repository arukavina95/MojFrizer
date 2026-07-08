import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { RequireAuthPrompt } from '@/components/RequireAuthPrompt';
import { strings } from '@/lib/strings';
import { useAuth } from '@/lib/auth-context';

export default function MojiTerminiScreen() {
  const { session } = useAuth();

  if (!session) {
    return <RequireAuthPrompt poruka="Prijavite se da vidite svoje termine." />;
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">{strings.mojiTermini.naslov}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
