import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../config/api';

const ANCHOR_STORAGE_KEY = 'server_time_anchor_v1';

interface TimeAnchorData {
  serverTimestampMs: number;
  monotonicAtAnchorMs: number;
  deviceTimestampAtAnchorMs: number;
}

let memoryAnchor: TimeAnchorData | null = null;

/**
 * Mengambil waktu baku server dan menyimpannya sebagai jangkar monotonik
 */
export async function syncServerTimeAnchor(): Promise<boolean> {
  try {
    const reqStart = performance.now();
    const res = await fetch(`${BASE_URL}/api/server-time/`);
    const reqEnd = performance.now();

    if (!res.ok) return false;

    const data = await res.json();
    // Kompensasi setengah Round-Trip Time (RTT)
    const halfRtt = (reqEnd - reqStart) / 2;
    const serverMs = new Date(data.iso_datetime).getTime() + halfRtt;

    const anchor: TimeAnchorData = {
      serverTimestampMs: serverMs,
      monotonicAtAnchorMs: reqEnd,
      deviceTimestampAtAnchorMs: Date.now(),
    };

    memoryAnchor = anchor;
    await AsyncStorage.setItem(ANCHOR_STORAGE_KEY, JSON.stringify(anchor));
    return true;
  } catch {
    // Jika offline, muat jangkar terakhir dari penyimpanan lokal bila belum ada di memori
    if (!memoryAnchor) {
      const saved = await AsyncStorage.getItem(ANCHOR_STORAGE_KEY);
      if (saved) {
        memoryAnchor = JSON.parse(saved);
      }
    }
    return false;
  }
}

/**
 * Menghitung waktu terverifikasi saat ini (WITA) tanpa bergantung pada jam dinding HP
 */
export function getVerifiedNow(): {
  date: Date;
  isAnchored: boolean;
  driftSeconds: number;
} {
  const nowDeviceMs = Date.now();

  if (memoryAnchor) {
    const elapsedMonotonic = performance.now() - memoryAnchor.monotonicAtAnchorMs;

    // Jika elapsedMonotonic < 0 berarti perangkat baru saja di-restart sehingga timer monotonik reset
    if (elapsedMonotonic >= 0) {
      const verifiedMs = memoryAnchor.serverTimestampMs + elapsedMonotonic;
      const driftSeconds = Math.round((nowDeviceMs - verifiedMs) / 1000);
      return {
        date: new Date(verifiedMs),
        isAnchored: true,
        driftSeconds,
      };
    }
  }

  return {
    date: new Date(nowDeviceMs),
    isAnchored: false,
    driftSeconds: 0,
  };
}

/**
 * Format objek Date menjadi string HH:MM:SS WITA (Asia/Makassar)
 */
export function formatWitaClock(dateObj: Date): {
  timeString: string;
  dateString: string;
  hourWita: number;
} {
  try {
    const timePart = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(dateObj);

    const datePart = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Makassar',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(dateObj);

    const hourStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      hour12: false,
    }).format(dateObj);

    return {
      timeString: `${timePart} WITA`,
      dateString: datePart,
      hourWita: parseInt(hourStr, 10),
    };
  } catch {
    const h = String(dateObj.getHours()).padStart(2, '0');
    const m = String(dateObj.getMinutes()).padStart(2, '0');
    const s = String(dateObj.getSeconds()).padStart(2, '0');
    return {
      timeString: `${h}:${m}:${s} WITA`,
      dateString: dateObj.toLocaleDateString('id-ID'),
      hourWita: dateObj.getHours(),
    };
  }
}