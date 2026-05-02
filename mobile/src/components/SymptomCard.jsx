import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function SymptomCard({ icon, labelPs, labelFa, selected, onPress }) {
  return (
    <TouchableOpacity style={[styles.card, selected && styles.selected]} onPress={onPress}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.ps, selected && styles.selectedText]}>{labelPs}</Text>
      <Text style={styles.fa}>{labelFa}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { width: '47%', backgroundColor: '#fff', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 0.5, borderColor: '#E0DED6' },
  selected: { backgroundColor: '#E1F5EE', borderColor: '#1D9E75' },
  icon: { fontSize: 26, marginBottom: 6 },
  ps: { fontSize: 13, color: '#2C2C2A', textAlign: 'center' },
  fa: { fontSize: 11, color: '#888780', textAlign: 'center' },
  selectedText: { color: '#085041' },
});
