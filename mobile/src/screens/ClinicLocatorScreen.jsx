import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator,
  SafeAreaView, StatusBar, Linking
} from 'react-native';
import * as Location from 'expo-location';
import { getNearestClinics } from '../services/api';

export default function ClinicLocatorScreen() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => { fetchNearest(); }, []);

  const fetchNearest = async () => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('د ځای اجازه نه ده — مرسته نه شو کولای');
        setLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const data = await getNearestClinics(loc.coords.latitude, loc.coords.longitude);
      setClinics(data);
    } catch {
      setError('د کلینیکونو موندلو کې ستونزه وشوه');
    } finally {
      setLoading(false);
    }
  };

  const renderClinic = ({ item, index }) => (
    <View style={styles.card}>
      <View style={styles.cardBadge}>
        <Text style={styles.cardBadgeText}>#{index + 1}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{item.name}</Text>
        <Text style={styles.cardType}>{item.type}</Text>
        <Text style={styles.cardProvince}>��� {item.province}</Text>
        <TouchableOpacity
          style={styles.callBtn}
          onPress={() => Linking.openURL(`tel:${item.phone}`)}
        >
          <Text style={styles.callBtnText}>��� {item.phone}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar backgroundColor="#0F6E56" barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.headerSub}>نږدې کلینیکونه / کلینیک‌های نزدیک</Text>
        <Text style={styles.headerTitle}>��� کلینیک</Text>
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator color="#0F6E56" size="large" />
          <Text style={styles.centerText}>د کلینیکونو لټون...</Text>
        </View>
      )}

      {error && (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchNearest}>
            <Text style={styles.retryText}>بیا هڅه / تلاش مجدد</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={clinics}
          keyExtractor={item => item.id.toString()}
          renderItem={renderClinic}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.centerText}>هیڅ کلینیک ونه موندل شو</Text>
          }
          ListFooterComponent={
            <TouchableOpacity style={styles.refreshBtn} onPress={fetchNearest}>
              <Text style={styles.refreshText}>��� بیا لټول / بروزرسانی</Text>
            </TouchableOpacity>
          }
        />
      )}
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
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#E1F5EE' },
  headerSub: { fontSize: 12, color: '#9FE1CB', marginBottom: 2 },
  list: { padding: 14, gap: 12, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: '#E0DED6',
    elevation: 1,
  },
  cardBadge: {
    width: 44,
    backgroundColor: '#0F6E56',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBadgeText: { color: '#E1F5EE', fontWeight: 'bold', fontSize: 16 },
  cardBody: { flex: 1, padding: 14 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#2C2C2A', textAlign: 'right', marginBottom: 3 },
  cardType: { fontSize: 12, color: '#0F6E56', textAlign: 'right', marginBottom: 3 },
  cardProvince: { fontSize: 12, color: '#888780', textAlign: 'right', marginBottom: 10 },
  callBtn: {
    backgroundColor: '#E1F5EE',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-end',
    borderWidth: 0.5,
    borderColor: '#5DCAA5',
  },
  callBtnText: { fontSize: 13, color: '#085041', fontWeight: '500' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  centerText: { fontSize: 14, color: '#888780', textAlign: 'center', marginTop: 12 },
  errorText: { fontSize: 14, color: '#C0392B', textAlign: 'center', marginBottom: 16 },
  retryBtn: {
    backgroundColor: '#E1F5EE',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderWidth: 0.5,
    borderColor: '#1D9E75',
  },
  retryText: { color: '#0F6E56', fontSize: 14, fontWeight: '500' },
  refreshBtn: {
    margin: 16,
    backgroundColor: '#F1EFE8',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#E0DED6',
  },
  refreshText: { color: '#0F6E56', fontSize: 14, fontWeight: '500' },
});
