import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { createPerson, getPerson, updatePerson } from '@/lib/db';

export default function FormScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { personId: personIdParam } = useLocalSearchParams<{ personId?: string }>();
  const personId = personIdParam ? Number(personIdParam) : undefined;

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (personId == null) {
      return;
    }
    let active = true;
    getPerson(db, personId).then((person) => {
      if (active && person) {
        setName(person.name);
        setAge(String(person.age));
      }
    });
    return () => {
      active = false;
    };
  }, [db, personId]);

  const submit = async () => {
    const trimmedName = name.trim();
    const parsedAge = Number(age);

    if (trimmedName.length === 0) {
      setError('Name is required.');
      return;
    }
    if (!Number.isInteger(parsedAge) || parsedAge <= 0) {
      setError('Age must be a positive whole number.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      if (personId == null) {
        await createPerson(db, trimmedName, parsedAge);
      } else {
        await updatePerson(db, personId, trimmedName, parsedAge);
      }
      router.back();
    } catch (e) {
      console.error(e);
      setError('Could not save. Please try again.');
      setSaving(false);
    }
  };

  const inputStyle = [
    styles.input,
    { color: theme.text, borderColor: theme.backgroundSelected },
  ];

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: personId == null ? 'New person' : 'Edit person' }} />

      <ThemedText type="smallBold">Name</ThemedText>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Name"
        placeholderTextColor={theme.textSecondary}
        style={inputStyle}
      />

      <ThemedText type="smallBold">Age</ThemedText>
      <TextInput
        value={age}
        onChangeText={setAge}
        placeholder="Age"
        placeholderTextColor={theme.textSecondary}
        keyboardType="number-pad"
        style={inputStyle}
      />

      {error.length > 0 && (
        <ThemedText type="small" style={styles.error}>
          {error}
        </ThemedText>
      )}

      <Pressable
        disabled={saving}
        onPress={submit}
        style={({ pressed }) => [
          styles.button,
          { opacity: pressed || saving ? 0.7 : 1 },
        ]}>
        <ThemedText type="smallBold" style={styles.buttonText}>
          {saving ? 'Saving…' : personId == null ? 'Create' : 'Save changes'}
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
    marginBottom: Spacing.two,
  },
  error: {
    color: '#e5484d',
  },
  button: {
    backgroundColor: '#3c87f7',
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  buttonText: {
    color: '#ffffff',
  },
});
