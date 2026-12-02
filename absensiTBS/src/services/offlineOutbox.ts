import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import { Platform } from 'react-native';
import { BASE_URL } from '../config/api';

const OUTBOX_KEY = 'offline_sync_outbox_v1';

export type OutboxItemType = 'CHECK_IN' | 'CHECK_OUT' | 'WORK_PROGRESS';

export interface OutboxItem {
  client_uuid: string;
  user_id: string;
  type: OutboxItemType;
  endpoint: string;
  fields: Record<string, string>;
  photoUri: string;
  status: 'MENUNGGU' | 'MENYINKRONKAN' | 'GAGAL';
  retryCount: number;
  errorMessage?: string;
  createdAt: string;
}

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Helper konversi URI (data:image atau blob:) menjadi File di Web
 */
async function uriToWebFile(uri: string, filename: string): Promise<File> {
  if (uri.startsWith('data:')) {
    const arr = uri.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  }

  const res = await fetch(uri);
  const blob = await res.blob();
  return new File([blob], filename, { type: blob.type || 'image/jpeg' });
}

/**
 * Kompres foto maksimal lebar 1024px (kualitas 0.7) dan simpan ke direktori persisten
 */
export async function preparePersistentPhoto(rawUri: string): Promise<string> {
  try {
    // Di Web, langsung gunakan URI hasil tangkapan kamera agar tidak rusak saat di-fetch ulang
    if (Platform.OS === 'web') {
      return rawUri;
    }

    const manipulated = await ImageManipulator.manipulateAsync(
      rawUri,
      [{ resize: { width: 1024 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
    );

    const dir = `${FileSystem.documentDirectory}offline_photos/`;
    const dirInfo = await FileSystem.getInfoAsync(dir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    }

    const permanentUri = `${dir}img_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`;
    await FileSystem.copyAsync({
      from: manipulated.uri,
      to: permanentUri,
    });
    return permanentUri;
  } catch (e) {
    console.warn('Fallback ke URI foto asli:', e);
    return rawUri;
  }
}

export async function getOutboxQueue(): Promise<OutboxItem[]> {
  try {
    const raw = await AsyncStorage.getItem(OUTBOX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function saveOutboxQueue(items: OutboxItem[]): Promise<void> {
  await AsyncStorage.setItem(OUTBOX_KEY, JSON.stringify(items));
}

/**
 * Mengirim item ke server (mengembalikan ok: true jika sukses tersimpan di server)
 */
async function sendItemToServer(item: OutboxItem): Promise<{ ok: boolean; message?: string }> {
  const formData = new FormData();
  formData.append('client_uuid', item.client_uuid);

  Object.entries(item.fields).forEach(([key, val]) => {
    if (val !== undefined && val !== null) {
      formData.append(key, String(val));
    }
  });

  if (Platform.OS === 'web') {
    const file = await uriToWebFile(item.photoUri, `upload_${item.client_uuid}.jpg`);
    formData.append('photo', file);
  } else {
    const filename = item.photoUri.split('/').pop() || `upload_${item.client_uuid}.jpg`;
    formData.append('photo', {
      uri: item.photoUri,
      name: filename,
      type: 'image/jpeg',
    } as any);
  }

  const response = await fetch(`${BASE_URL}${item.endpoint}`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: formData,
  });

  const rawText = await response.text();
  try {
    const json = JSON.parse(rawText);
    if (response.ok) {
      return { ok: true, message: json.message };
    }
    return { ok: false, message: json.error || json.detail || 'Server menolak data.' };
  } catch {
    console.error(`Server mengembalikan non-JSON (${response.status}) di ${item.endpoint}:`, rawText.slice(0, 300));
    return { ok: false, message: `Server Error (${response.status})` };
  }
}

/**
 * Mencoba kirim langsung; jika benar-benar offline/gagal jaringan, simpan ke antrean lokal (Outbox)
 */
export async function submitWithOfflineFallback(params: {
  user_id: string;
  type: OutboxItemType;
  endpoint: string;
  fields: Record<string, string>;
  rawPhotoUri: string;
}): Promise<{
  status: 'SYNCED' | 'QUEUED' | 'REJECTED';
  message: string;
}> {
  const persistentPhoto = await preparePersistentPhoto(params.rawPhotoUri);
  const item: OutboxItem = {
    client_uuid: generateUUID(),
    user_id: String(params.user_id),
    type: params.type,
    endpoint: params.endpoint,
    fields: params.fields,
    photoUri: persistentPhoto,
    status: 'MENUNGGU',
    retryCount: 0,
    createdAt: new Date().toISOString(),
  };

  try {
    const directResult = await sendItemToServer(item);
    if (directResult.ok) {
      return {
        status: 'SYNCED',
        message: directResult.message || 'Data berhasil terkirim ke server.',
      };
    } else {
      return {
        status: 'REJECTED',
        message: directResult.message || 'Validasi server gagal.',
      };
    }
  } catch (err) {
    console.error('Gagal kirim langsung ke server, masuk antrean offline:', err);
    const queue = await getOutboxQueue();
    queue.push(item);
    await saveOutboxQueue(queue);

    return {
      status: 'QUEUED',
      message: 'Sinyal lemah/offline. Data tersimpan aman di perangkat dan akan dikirim otomatis saat online.',
    };
  }
}

let isSyncingLock = false;

/**
 * Memproses antrean offline secara berurutan (FIFO) untuk user yang sedang aktif
 */
export async function processOutboxQueue(activeUserId?: string): Promise<number> {
  if (isSyncingLock) return 0;
  isSyncingLock = true;

  let syncedCount = 0;
  try {
    const queue = await getOutboxQueue();
    if (queue.length === 0) return 0;

    const remainingQueue: OutboxItem[] = [];

    for (const item of queue) {
      if (activeUserId && String(item.user_id) !== String(activeUserId)) {
        remainingQueue.push(item);
        continue;
      }

      try {
        const res = await sendItemToServer(item);
        if (res.ok) {
          syncedCount++;
          if (Platform.OS !== 'web' && item.photoUri.includes('offline_photos')) {
            FileSystem.deleteAsync(item.photoUri, { idempotent: true }).catch(() => {});
          }
        } else {
          remainingQueue.push({
            ...item,
            status: 'GAGAL',
            retryCount: item.retryCount + 1,
            errorMessage: res.message,
          });
        }
      } catch (err) {
        console.error('Retry sync gagal untuk item:', item.client_uuid, err);
        remainingQueue.push({
          ...item,
          status: 'MENUNGGU',
          retryCount: item.retryCount + 1,
        });
      }
    }

    await saveOutboxQueue(remainingQueue);
  } finally {
    isSyncingLock = false;
  }

  return syncedCount;
}