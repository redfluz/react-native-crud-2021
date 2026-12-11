import { Stack, router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { deletePerson, getPeople, type Person } from '@/lib/db';

export default function PeopleScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [people, setPeople] = useState<Person[]>([]);

  const loadPeople = useCallback(async () => {
    setPeople(await getPeople(db));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadPeople();
    }, [loadPeople])
  );

  const editPerson = (person: Person) => {
    router.push({
      pathname: '/form',
      params: { personId: String(person.personId) },
    });
  };

  const confirmDelete = (person: Person) => {
    Alert.alert('Delete person', `Delete ${person.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deletePerson(db, person.personId);
          loadPeople();
        },
      },
    ]);
  };

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push('/form')} hitSlop={Spacing.two}>
              <ThemedText type="linkPrimary">Create</ThemedText>
            </Pressable>
          ),
        }}
      />
      <FlatList
        data={people}
        keyExtractor={(item) => String(item.personId)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <ThemedText themeColor="textSecondary" style={styles.empty}>
            No records yet. Tap Create to add one.
          </ThemedText>
        }
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: theme.backgroundElement }]}>
            <Pressable style={styles.rowMain} onPress={() => editPerson(item)}>
              <ThemedText type="smallBold">{item.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Age {item.age}
              </ThemedText>
            </Pressable>
            <Pressable onPress={() => confirmDelete(item)} hitSlop={Spacing.two}>
              <ThemedText type="small" style={styles.delete}>
                Delete
              </ThemedText>
            </Pressable>
          </View>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.three,
  },
  rowMain: {
    flex: 1,
    gap: Spacing.half,
  },
  delete: {
    color: '#e5484d',
  },
  empty: {
    textAlign: 'center',
    paddingVertical: Spacing.five,
  },
});
