import 'intl-pluralrules';
import React, { useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Modal,
  Linking,
  ScrollView,
  I18nManager,
} from 'react-native';
import { I18nextProvider } from 'react-i18next';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import pashto from './src/locales/pashto';
import dari from './src/locales/dari';
import HomeScreen from './src/screens/HomeScreen';
import ClinicLocatorScreen from './src/screens/ClinicLocatorScreen';
import SettingsScreen from './src/screens/SettingsScreen';

I18nManager.forceRTL(true);

i18n.use(initReactI18next).init({
  resources: { ps: pashto, fa: dari },
  lng: 'ps',
  fallbackLng: 'ps',
  fallbackNS: 'translation',
  interpolation: { escapeValue: false },
  compatibilityJSON: 'v3',
});

const Tab = createBottomTabNavigator();

/** Parallel to locale emergencyRows[] ? MaterialCommunityIcons glyph names. */
const EMERGENCY_ICONS = ['bandage', 'hospital-building', 'phone-in-talk', 'stethoscope'];
const EMERGENCY_CALLS = [null, null, '102', null];

export default function App() {
  const [language, setLanguage] = useState('ps');
  const [emergencyVisible, setEmergencyVisible] = useState(false);

  const changeLanguage = (lang) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  const t = (key, opts = {}) => i18n.t(key, { lng: language, ...opts });

  const emergencyRows = t('emergencyRows', { returnObjects: true }) || [];

  return (
    <SafeAreaProvider>
      <I18nextProvider i18n={i18n}>
        <NavigationContainer>
          <View style={{ flex: 1 }}>
            <Tab.Navigator
              key={language}
              screenOptions={{
                tabBarActiveTintColor: '#0F6E56',
                tabBarInactiveTintColor: '#B4B2A9',
                tabBarStyle: { height: 60, paddingBottom: 8, paddingTop: 6 },
                tabBarLabelStyle: { fontSize: 11 },
                headerShown: false,
              }}
            >
              <Tab.Screen
                name="Home"
                options={{
                  tabBarLabel: t('home'),
                  tabBarIcon: ({ color }) => (
                    <MaterialCommunityIcons name="home" size={24} color={color} />
                  ),
                }}
              >
                {(props) => (
                  <HomeScreen {...props} language={language} changeLanguage={changeLanguage} />
                )}
              </Tab.Screen>

              <Tab.Screen
                name="Clinics"
                options={{
                  tabBarLabel: t('tabClinics'),
                  tabBarIcon: ({ color }) => (
                    <MaterialCommunityIcons name="hospital-building" size={24} color={color} />
                  ),
                }}
                component={ClinicLocatorScreen}
              />

              <Tab.Screen
                name="Settings"
                options={{
                  tabBarLabel: t('tabSettings'),
                  tabBarIcon: ({ color }) => (
                    <MaterialCommunityIcons name="cog" size={24} color={color} />
                  ),
                }}
              >
                {(props) => (
                  <SettingsScreen {...props} language={language} changeLanguage={changeLanguage} />
                )}
              </Tab.Screen>
            </Tab.Navigator>

            <TouchableOpacity
              style={styles.fab}
              onPress={() => setEmergencyVisible(true)}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons name="phone-alert" size={28} color="#fff" />
            </TouchableOpacity>

            <Modal
              visible={emergencyVisible}
              transparent
              animationType="slide"
              onRequestClose={() => setEmergencyVisible(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalSheet}>
                  <View style={styles.modalHandle} />
                  <View style={styles.modalTitleRow}>
                    <MaterialCommunityIcons name="alert-circle" size={26} color="#C0392B" />
                    <Text style={styles.modalTitle}>{t('emergencyModalTitle')}</Text>
                  </View>
                  <Text style={styles.modalSub}>{t('emergencyPick')}</Text>
                  <ScrollView style={{ width: '100%' }}>
                    {Array.isArray(emergencyRows) &&
                      emergencyRows.map((row, i) => (
                        <TouchableOpacity
                          key={i}
                          style={styles.emergencyCard}
                          onPress={() => {
                            const num = EMERGENCY_CALLS[i];
                            if (num) Linking.openURL(`tel:${num}`);
                            setEmergencyVisible(false);
                          }}
                        >
                          <MaterialCommunityIcons
                            name={EMERGENCY_ICONS[i] || 'help-circle-outline'}
                            size={28}
                            color="#0F6E56"
                            style={styles.emergencyIcon}
                          />
                          <View style={styles.emergencyInfo}>
                            <Text style={styles.emergencyTitle}>{row.title}</Text>
                            <Text style={styles.emergencyDesc}>{row.desc}</Text>
                          </View>
                          <MaterialCommunityIcons
                            name="chevron-left"
                            size={22}
                            color="#B4B2A9"
                          />
                        </TouchableOpacity>
                      ))}
                  </ScrollView>
                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={() => setEmergencyVisible(false)}
                  >
                    <Text style={styles.closeBtnText}>{t('emergencyClose')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          </View>
        </NavigationContainer>
      </I18nextProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#C0392B',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#C0392B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
    alignItems: 'center',
    maxHeight: '80%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0DED6',
    marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#C0392B' },
  modalSub: { fontSize: 13, color: '#888780', marginBottom: 16 },
  emergencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F7F2',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 0.5,
    borderColor: '#E0DED6',
    width: '100%',
  },
  emergencyIcon: { marginRight: 14 },
  emergencyInfo: { flex: 1 },
  emergencyTitle: { fontSize: 15, fontWeight: '500', color: '#2C2C2A', textAlign: 'right' },
  emergencyDesc: { fontSize: 12, color: '#888780', marginTop: 2, textAlign: 'right' },
  closeBtn: {
    marginTop: 12,
    backgroundColor: '#F1EFE8',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 40,
  },
  closeBtnText: { fontSize: 15, color: '#5F5E5A', fontWeight: '500' },
});
