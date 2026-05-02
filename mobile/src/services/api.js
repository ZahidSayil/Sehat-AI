import axios from 'axios';
import { Platform, NativeModules } from 'react-native';
import Constants from 'expo-constants';

/** Metro / Hermes bundle URL — usually has the real LAN IP on a physical phone. */
function getHostFromScriptUrl() {
  try {
    let scriptURL;
    const src = NativeModules.SourceCode;
    if (src?.getConstants) {
      scriptURL = src.getConstants().scriptURL;
    }
    if (!scriptURL) {
      try {
        const mod = require('react-native/Libraries/NativeModules/specs/NativeSourceCode');
        const NativeSourceCode = mod.default ?? mod;
        scriptURL = NativeSourceCode?.getConstants?.()?.scriptURL;
      } catch {
        /* optional fallback path */
      }
    }
    if (!scriptURL || typeof scriptURL !== 'string') return null;
    const m = scriptURL.match(/https?:\/\/([^/:?]+)/);
    return m?.[1]?.trim() ?? null;
  } catch {
    return null;
  }
}

function deriveDevMachineHost() {
  const uri =
    Constants.expoConfig?.hostUri ??
    Constants.manifest?.debuggerHost ??
    Constants.expoGoConfig?.debuggerHost;
  if (!uri || typeof uri !== 'string') return null;
  const host = uri.split(':')[0]?.trim();
  return host || null;
}

/** Host is useless for reaching a PC-bound API (phone localhost, tunnel URL, etc.). */
function isLikelyReachableBackendHost(host) {
  if (!host) return false;
  const h = host.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' || h === '::1') return false;
  if (
    h.includes('.exp.direct') ||
    h.includes('exp.host') ||
    h.includes('expo.dev') ||
    h.includes('ngrok') ||
    h.includes('tunnel')
  ) {
    return false;
  }
  return true;
}

function pickDevBackendHost() {
  const fromScript = getHostFromScriptUrl();
  if (isLikelyReachableBackendHost(fromScript)) return fromScript;
  const fromExpo = deriveDevMachineHost();
  if (isLikelyReachableBackendHost(fromExpo)) return fromExpo;
  return null;
}

export function getApiBaseUrl() {
  const extra = Constants.expoConfig?.extra ?? Constants.manifest?.extra;
  const fromExtra = extra?.apiUrl;
  if (fromExtra != null && String(fromExtra).trim() !== '' && String(fromExtra) !== 'undefined') {
    return String(fromExtra).replace(/\/$/, '');
  }

  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return String(fromEnv).replace(/\/$/, '');

  if (!__DEV__) {
    console.warn('[api] Production build without EXPO_PUBLIC_API_URL — set your deployed API URL.');
    return 'http://127.0.0.1:8000';
  }

  const picked = pickDevBackendHost();
  if (picked) return `http://${picked}:8000`;

  if (Platform.OS === 'android') return 'http://10.0.2.2:8000';
  return 'http://localhost:8000';
}

const api = axios.create({
  timeout: 120000,
});

api.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl();
  return config;
});

export const getApiBaseUrlForDebug = () => getApiBaseUrl();

/** Quick connectivity check — uses fetch so behavior matches Safari on the device. */
export async function pingBackend() {
  const url = getApiBaseUrl();
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    const res = await fetch(`${url}/health`, {
      method: 'GET',
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    const text = await res.text();
    return {
      ok: res.ok,
      url,
      status: res.status,
      body: text,
    };
  } catch (e) {
    return {
      ok: false,
      url,
      error: e?.message || String(e),
    };
  }
}

function explainNetworkFailure(err) {
  const url = getApiBaseUrl();
  const hint = [
    `Trying to reach: ${url}`,
    'Create mobile/.env with: EXPO_PUBLIC_API_URL=http://YOUR_PC_IP:8000 (see ipconfig / Metro URL)',
    'Backend: python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000',
    'Same Wi‑Fi as phone; Windows Firewall: allow Python on port 8000',
    'On iPhone Safari open: http://YOUR_PC_IP:8000/health — if that fails, the app cannot connect either.',
  ].join('\n');

  if (err.code === 'ECONNABORTED') {
    return `Request timed out.\n${hint}`;
  }
  if (!err.response) {
    return `Network error (${err.message || err.code || 'no connection'}).\n${hint}`;
  }
  return null;
}

export const generateResponse = async (
  message,
  mode = 'health',
  language = null,
  backend = 'auto'
) => {
  try {
    const res = await api.post('/api/generate', {
      message,
      mode,
      language,
      backend: backend || 'auto',
    });
    return res.data;
  } catch (err) {
    if (err.response?.status === 503) {
      throw new Error('MODEL_LOADING');
    }
    const detail = err.response?.data?.detail;
    const fromServer =
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map((d) => d.msg || d).join(', ')
          : null;
    if (fromServer) throw new Error(fromServer);

    const explained = explainNetworkFailure(err);
    if (explained) throw new Error(explained);

    throw new Error(err.message || 'Network error');
  }
};

export const getClinics = async (province = null) => {
  const params = province ? { province } : {};
  const res = await api.get('/api/clinics', { params });
  return res.data;
};

export const getNearestClinics = async (lat, lng) => {
  const res = await api.get('/api/clinics/nearest', { params: { lat, lng } });
  return res.data;
};

export default api;
