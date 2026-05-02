import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, FlatList, KeyboardAvoidingView,
  Platform, ActivityIndicator, StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { generateResponse } from '../services/api';
import { saveMessage, getCachedResponse, cacheResponse } from '../services/offline';

const SESSION_ID = `session_${Date.now()}`;

const QUICK_TOPICS = [
  { id: 'fever',    color: '#E8F4F0', border: '#5DCAA5', text: '#085041', ps: 'تبه / درد',    fa: 'تب / درد',       num: '١' },
  { id: 'maternal', color: '#FEF3E8', border: '#F0A05A', text: '#7A3B00', ps: 'د مور روغتیا', fa: 'سلامت مادر',    num: '٢' },
  { id: 'child',    color: '#EEF0FE', border: '#8A94E8', text: '#1E2880', ps: 'ماشوم',        fa: 'کودک',          num: '٣' },
];

const PROMPTS = {
  fever:    { ps: 'تبه او د سر درد لپاره مرسته راکړئ', fa: 'برای تب و سردرد کمک کنید' },
  maternal: { ps: 'د حمل پرمهال مهمې لارښوونې راکړئ', fa: 'راهنمایی های مهم دوران بارداری' },
  child:    { ps: 'د ماشوم د روغتیا لارښوونې راکړئ',  fa: 'راهنمایی های سلامت کودک' },
};

const WELCOME = {
  ps: 'سلام! زه صحت AI یم. ستاسو د روغتیا پوښتنه راسره شریکه کړئ.',
  fa: 'سلام! من صحت AI هستم. سوال صحی خود را با من در میان بگذارید.',
};

export default function HomeScreen({ language }) {
  const [messages, setMessages] = useState([
    { id: '0', role: 'bot', text: WELCOME[language] || WELCOME.ps },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const flatRef = useRef(null);

  const send = async (overrideText) => {
    const msg = (overrideText || input).trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg = { id: `u${Date.now()}`, role: 'user', text: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const cached = await getCachedResponse(msg);
      if (cached) {
        setMessages(prev => [...prev, { id: `b${Date.now()}`, role: 'bot', text: cached.response }]);
        setLoading(false);
        return;
      }
      const res = await generateResponse(msg, 'health', language);
      setMessages(prev => [...prev, { id: `b${Date.now()}`, role: 'bot', text: res.response }]);
      saveMessage(SESSION_ID, 'assistant', res.response, language);
      cacheResponse(msg, res.response, language);
    } catch (e) {
      const errText = language === 'ps'
        ? 'ستونزه وشوه — بیا هڅه وکړئ'
        : 'خطا رخ داد — دوباره تلاش کنید';
      setMessages(prev => [...prev, { id: `e${Date.now()}`, role: 'bot', text: errText }]);
    } finally {
      setLoading(false);
    }
  };

  const renderMsg = ({ item }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.row, isUser ? styles.rowUser : styles.rowBot]}>
        {!isUser && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>AI</Text>
          </View>
        )}
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}>
          <Text style={[styles.bubbleText, isUser ? styles.textUser : styles.textBot]}>
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar backgroundColor="#0F6E56" barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerSub}>
          {language === 'ps' ? 'ستاسو د روغتیا مرستیال' : 'دستیار صحی شما'}
        </Text>
        <Text style={styles.headerTitle}>
          {language === 'ps' ? 'صحت AI' : 'صحت AI'}
        </Text>
      </View>

      {/* 3 Topic Buttons */}
      <View style={styles.topicsRow}>
        {QUICK_TOPICS.map(t => (
          <TouchableOpacity
            key={t.id}
            style={[styles.topicBtn, { backgroundColor: t.color, borderColor: t.border }]}
            onPress={() => send(PROMPTS[t.id][language] || PROMPTS[t.id].ps)}
            activeOpacity={0.7}
          >
            <Text style={[styles.topicNum, { color: t.text }]}>{t.num}</Text>
            <Text style={[styles.topicLabel, { color: t.text }]}>
              {language === 'ps' ? t.ps : t.fa}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Chat Area */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={i => i.id}
          renderItem={renderMsg}
          contentContainerStyle={styles.msgList}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
          style={{ flex: 1 }}
        />

        {/* Typing indicator */}
        {loading && (
          <View style={styles.typingRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>AI</Text>
            </View>
            <View style={styles.typingBubble}>
              <ActivityIndicator size="small" color="#0F6E56" />
              <Text style={styles.typingText}>
                {language === 'ps' ? 'فکر کوي...' : 'در حال فکر...'}
              </Text>
            </View>
          </View>
        )}

        {/* Input Bar */}
        <View style={styles.inputBar}>
          {/* Mic Button */}
          <TouchableOpacity style={styles.micBtn} activeOpacity={0.7}>
            <Text style={styles.micLabel}>
              {language === 'ps' ? 'غږ' : 'صدا'}
            </Text>
          </TouchableOpacity>

          {/* Text Input */}
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            placeholder={language === 'ps' ? 'پوښتنه ولیکئ...' : 'سوال بنویسید...'}
            placeholderTextColor="#B4B2A9"
            textAlign="right"
            multiline
            maxLength={500}
          />

          {/* Send Button */}
          <TouchableOpacity
            style={[styles.sendBtn, !input.trim() && styles.sendBtnOff]}
            onPress={() => send()}
            disabled={!input.trim() || loading}
            activeOpacity={0.8}
          >
            <Text style={styles.sendLabel}>
              {language === 'ps' ? 'لیږل' : 'ارسال'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F4F0' },

  // Header
  header: {
    backgroundColor: '#0F6E56',
    paddingTop: 8,
    paddingBottom: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerSub: { fontSize: 12, color: '#9FE1CB', marginBottom: 2 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF', letterSpacing: 0.5 },

  // Topics
  topicsRow: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#EBEBEB',
  },
  topicBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 64,
  },
  topicNum: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  topicLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center', lineHeight: 17 },

  // Messages
  msgList: { padding: 14, paddingBottom: 12, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  rowBot: { justifyContent: 'flex-start' },
  rowUser: { justifyContent: 'flex-end' },

  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0F6E56',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' },

  bubble: {
    maxWidth: '75%',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  bubbleBot: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 4,
    borderWidth: 0.5,
    borderColor: '#E0DED6',
  },
  bubbleUser: {
    backgroundColor: '#0F6E56',
    borderTopRightRadius: 4,
  },
  bubbleText: { fontSize: 15, lineHeight: 24 },
  textBot: { color: '#1A1A1A' },
  textUser: { color: '#FFFFFF' },

  // Typing
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderTopLeftRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 0.5,
    borderColor: '#E0DED6',
  },
  typingText: { fontSize: 13, color: '#888780' },

  // Input Bar
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#EBEBEB',
  },
  micBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0FAF6',
    borderWidth: 1.5,
    borderColor: '#5DCAA5',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  micLabel: { fontSize: 13, color: '#0F6E56', fontWeight: '600' },
  textInput: {
    flex: 1,
    minHeight: 48,
    maxHeight: 100,
    backgroundColor: '#F5F4F0',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#DEDCDA',
  },
  sendBtn: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 24,
    backgroundColor: '#0F6E56',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sendBtnOff: { backgroundColor: '#C8C6BE' },
  sendLabel: { fontSize: 13, color: '#FFFFFF', fontWeight: '600' },
});
