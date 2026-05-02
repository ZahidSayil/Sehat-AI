import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';

// Voice input placeholder — wire up expo-av or react-native-voice for full implementation
export default function VoiceButton({ onResult }) {
  const [listening, setListening] = useState(false);

  const handlePress = () => {
    if (listening) {
      setListening(false);
      return;
    }
    setListening(true);
    Alert.alert(
      'Voice Input',
      'Voice input requires expo-av setup. See docs/voice-setup.md',
      [{ text: 'OK', onPress: () => setListening(false) }]
    );
  };

  return (
    <TouchableOpacity style={[styles.btn, listening && styles.active]} onPress={handlePress}>
      <Text style={styles.icon}>{listening ? '⏹' : '🎙'}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: '#C8C6BE', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F7F2' },
  active: { backgroundColor: '#E1F5EE', borderColor: '#1D9E75' },
  icon: { fontSize: 18 },
});
