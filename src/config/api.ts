import { Platform } from 'react-native';

/**
 * NexCommerce Headless API URL Network Config
 */

// Android Emulator connects to localhost via 10.0.2.2, while iOS uses standard localhost/127.0.0.1
export const API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:8000/api',
  ios: 'http://localhost:8000/api',
  default: 'http://localhost:8000/api',
});

export const CONFIG = {
  baseUrl: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
};

export default API_BASE_URL;
