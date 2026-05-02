import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, StatusBar, ScrollView
} from 'react-native';

export default function SettingsScreen({ language, changeLanguage }) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar backgroundColor="#0F6E56" barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.headerSub}>
          {language === 'ps' ? 'ترتیبات' : 'تنظیمات'}
        </Text>
        <Text style={styles.headerTitle}>⚙️ Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {/* Language Section */}
        <Text style={styles.sectionLabel}>
          {language === 'ps' ? 'ژبه / زبان' : 'زبان / ژبه'}
        </Text>
        <View style={styles.card}>
          {[
            { code: 'ps', label: 'پښتو', sub: 'Pashto' },
            { code: 'fa', label: 'دری', sub: 'Dari' },
          ].map(l => (
            <TouchableOpacity
              key={l.code}
              style={[styles.langOption, language === l.code && styles.langOptionActive]}
              onPress={() => changeLanguage(l.code)}
            >
              <View>
                <Text style={[styles.langLabel, language === l.code && styles.langLabelActive]}>
                  {l.label}
                </Text>
                <Text style={styles.langSub}>{l.sub}</Text>
              </View>
              {language === l.code && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>

        {/* Emergency Numbers */}
        <Text style={styles.sectionLabel}>
          {language === 'ps' ? 'د بیړني حالت شمېرې' : 'شماره های اورژانسی'}
        </Text>
        <View style={styles.card}>
          {[
            { label: language === 'ps' ? 'طبي اورژانس' : 'اورژانس طبی', number: '102' },
            { label: language === 'ps' ? 'پولیس' : 'پلیس', number: '119' },
            { label: language === 'ps' ? 'اور مخنیوی' : 'آتش‌نشانی', number: '101' },
          ].map((e, i) => (
            <View key={i} style={[styles.emergencyRow, i < 2 && styles.emergencyRowBorder]}>
              <Text style={styles.emergencyNum}>{e.number}</Text>
              <Text style={styles.emergencyLabel}>{e.label}</Text>
            </View>
          ))}
        </View>

        {/* About */}
        <Text style={styles.sectionLabel}>
          {language === 'ps' ? 'د اپلیکیشن په اړه' : 'درباره برنامه'}
        </Text>
        <View style={styles.card}>
          <Text style={styles.aboutText}>
            {language === 'ps'
              ? 'صحت AI د افغانستان د ټولنو لپاره یو وړیا روغتیايي مرستیال دی. د Qehwa پښتو LLM لخوا پرمخ وړل کیږي.'
              : 'صحت AI یک دستیار صحی رایگان برای جوامع افغانستان است. توسط Qehwa Pashto LLM پشتیبانی می‌شود.'}
          </Text>
          <Text style={styles.version}>v1.0.0 · Sehat AI</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F7F2' },
  header: {
    backgroundColor: '#0F6E56',
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#E1F5EE' },
  headerSub: { fontSize: 12, color: '#9FE1CB', marginBottom: 2 },
  content: { padding: 16, gap: 8, paddingBottom: 100 },
  sectionLabel: {
    fontSize: 12,
    color: '#888780',
    textAlign: 'right',
    marginTop: 12,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: '#E0DED6',
    overflow: 'hidden',
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 0.5,
    borderColor: '#F1EFE8',
  },
  langOptionActive: { backgroundColor: '#F1FAF7' },
  langLabel: { fontSize: 18, color: '#2C2C2A', textAlign: 'right' },
  langLabelActive: { color: '#0F6E56', fontWeight: '600' },
  langSub: { fontSize: 12, color: '#888780', textAlign: 'right' },
  checkmark: { fontSize: 18, color: '#0F6E56', fontWeight: 'bold' },
  emergencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  emergencyRowBorder: { borderBottomWidth: 0.5, borderColor: '#F1EFE8' },
  emergencyNum: { fontSize: 22, fontWeight: 'bold', color: '#C0392B' },
  emergencyLabel: { fontSize: 14, color: '#2C2C2A' },
  aboutText: {
    fontSize: 14,
    color: '#5F5E5A',
    lineHeight: 22,
    textAlign: 'right',
    padding: 16,
    paddingBottom: 8,
  },
  version: {
    fontSize: 11,
    color: '#B4B2A9',
    textAlign: 'center',
    padding: 12,
  },
});
