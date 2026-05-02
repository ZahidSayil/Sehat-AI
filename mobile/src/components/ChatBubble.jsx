import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ChatBubble({ message, role }) {
  const isUser = role === 'user';
  return (
    <View style={[styles.bubble, isUser ? styles.user : styles.bot]}>
      <Text style={[styles.text, isUser ? styles.userText : styles.botText]}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 14, marginVertical: 3 },
  user: { backgroundColor: '#0F6E56', alignSelf: 'flex-end', borderTopRightRadius: 2 },
  bot: { backgroundColor: '#fff', alignSelf: 'flex-start', borderTopLeftRadius: 2, borderWidth: 0.5, borderColor: '#E0DED6' },
  text: { fontSize: 15, lineHeight: 22 },
  userText: { color: '#E1F5EE' },
  botText: { color: '#2C2C2A' },
});
