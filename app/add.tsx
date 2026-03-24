import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { addStretch } from '../lib/firebase';

const AREAS = ['Shoulder', 'Neck', 'Knee', 'Lower back', 'Hip', 'Wrist'];

export default function AddScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [how, setHow] = useState('');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !area || !how.trim()) {
      Alert.alert('Missing fields', 'Please fill in name, area, and instructions.');
      return;
    }
    setLoading(true);
    try {
      await addStretch({ name: name.trim(), area, how: how.trim(), duration: duration.trim() || 'Not specified' });
      Alert.alert('Added!', 'Your stretch has been submitted. Others can now vote on it.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        <Text style={styles.label}>Stretch name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Chin tuck"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#bbb"
        />

        <Text style={styles.label}>Body area</Text>
        <View style={styles.areaGrid}>
          {AREAS.map((a) => (
            <TouchableOpacity
              key={a}
              style={[styles.areaChip, area === a && styles.areaChipActive]}
              onPress={() => setArea(a)}
            >
              <Text style={[styles.areaChipText, area === a && styles.areaChipTextActive]}>{a}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>How to do it</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          placeholder="Briefly describe the steps..."
          value={how}
          onChangeText={setHow}
          multiline
          numberOfLines={3}
          placeholderTextColor="#bbb"
        />

        <Text style={styles.label}>Duration / reps</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Hold 30s, repeat 3x"
          value={duration}
          onChangeText={setDuration}
          placeholderTextColor="#bbb"
        />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>Submit stretch</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.hint}>Your stretch will appear in the list and others can vote if it helped them.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingBottom: 60 },
  label: { fontSize: 13, fontWeight: '500', color: '#555', marginBottom: 6 },
  input: {
    borderWidth: 0.5, borderColor: '#ddd', borderRadius: 10,
    padding: 12, fontSize: 14, color: '#1a1a1a', marginBottom: 16,
    backgroundColor: '#fafafa',
  },
  textarea: { height: 80, textAlignVertical: 'top' },
  areaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  areaChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
    borderWidth: 0.5, borderColor: '#ddd', backgroundColor: '#fafafa',
  },
  areaChipActive: { backgroundColor: '#EEEDFE', borderColor: '#AFA9EC' },
  areaChipText: { fontSize: 13, color: '#666', fontWeight: '500' },
  areaChipTextActive: { color: '#534AB7' },
  submitBtn: {
    backgroundColor: '#534AB7', borderRadius: 12,
    padding: 14, alignItems: 'center', marginTop: 8,
  },
  submitBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  hint: { textAlign: 'center', color: '#bbb', fontSize: 12, marginTop: 12 },
});
