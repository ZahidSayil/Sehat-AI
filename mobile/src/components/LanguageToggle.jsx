import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function LanguageToggle({ language, onChange }) {
  return (
    <View style={styles.row}>
      {[{ code: 'ps', label: 'پښتو' }, { code: 'fa', label: 'دری' }].map(l => (
        <TouchableOpacity
          key={l.code}
          style={[styles.btn, language === l.code && styles.active]}
          onPress={() => onChange(l.code)}
        >
          <Text style={[styles.text, language === l.code && styles.activeText]}>{l.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  btn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: '#9FE1CB' },
  active: { backgroundColor: '#E1F5EE' },
  text: { color: '#9FE1CB', fontSize: 14 },
  activeText: { color: '#0F6E56' },
});
