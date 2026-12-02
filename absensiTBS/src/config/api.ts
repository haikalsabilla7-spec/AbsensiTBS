import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const DEV_SERVER_URL = 'http://127.0.0.1:8000';

export const BASE_URL =
  Platform.OS === 'web'
    ? 'http://127.0.0.1:8000'
    : DEV_SERVER_URL;

const getAuthToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('userToken');
  } catch (e) {
    console.error('Gagal mengambil token dari storage:', e);
    return null;
  }
};

// ---------------------------------------------------------
// FITUR AUTHENTICATION
// ---------------------------------------------------------
export const login = async (username: string, pass: string) => {
  try {
    const response = await fetch(`${BASE_URL}/login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password: pass }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Gagal login');
    }

    if (data.token) {
      await AsyncStorage.setItem('userToken', data.token);
    }
    return data;
  } catch (error) {
    console.error('Error login:', error);
    throw error;
  }
};

// ---------------------------------------------------------
// FITUR ABSENSI (CHECK-IN & CHECK-OUT)
// ---------------------------------------------------------
export const checkInAttendance = async (
  userId: number,
  latitude: number,
  longitude: number,
  photoUri: string
) => {
  try {
    const token = await getAuthToken();
    const formData = new FormData();
    formData.append('user_id', userId.toString());
    formData.append('latitude', latitude.toString());
    formData.append('longitude', longitude.toString());

    if (photoUri) {
      const filename = photoUri.split('/').pop() || 'selfie.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      // @ts-ignore
      formData.append('photo', { uri: photoUri, name: filename, type });
    }

    const response = await fetch(`${BASE_URL}/check-in/`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Gagal absen masuk');
    }
    return data;
  } catch (error) {
    console.error('Error checkInAttendance:', error);
    throw error;
  }
};

export const checkOutAttendance = async (
  userId: number,
  latitude: number,
  longitude: number,
  photoUri: string
) => {
  try {
    const token = await getAuthToken();
    const formData = new FormData();
    formData.append('user_id', userId.toString());
    formData.append('latitude', latitude.toString());
    formData.append('longitude', longitude.toString());

    if (photoUri) {
      const filename = photoUri.split('/').pop() || 'selfie_out.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      // @ts-ignore
      formData.append('photo', { uri: photoUri, name: filename, type });
    }

    const response = await fetch(`${BASE_URL}/check-out/`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Gagal absen pulang');
    }
    return data;
  } catch (error) {
    console.error('Error checkOutAttendance:', error);
    throw error;
  }
};

// ---------------------------------------------------------
// FITUR OVERTIME (PERMINTAAN & APPROVAL LEMBURAN)
// ---------------------------------------------------------
export const getOvertimeRequests = async () => {
  try {
    const token = await getAuthToken();
    const response = await fetch(`${BASE_URL}/overtime/list/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      console.warn(`[Overtime API Status]: ${response.status}`);
      return [];
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching overtime requests:', error);
    return [];
  }
};

export const updateOvertimeStatus = async (overtimeId: number, status: 'APPROVED' | 'REJECTED') => {
  try {
    const token = await getAuthToken();
    
    // Django backend minta parameter 'action' ('approve' / 'reject') dan 'overtime_id'
    const actionValue = status === 'APPROVED' ? 'approve' : 'reject';

    const response = await fetch(`${BASE_URL}/overtime/approve/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        overtime_id: overtimeId,
        id: overtimeId,
        action: actionValue,
        status: status,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || data.error || 'Gagal mengubah status lembur');
    }
    return data;
  } catch (error) {
    console.error('Error updateOvertimeStatus:', error);
    throw error;
  }
};