import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  SafeAreaView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { Feather } from '@expo/vector-icons';
import { getVerifiedNow } from '../services/timeAnchor';
import { submitWithOfflineFallback } from '../services/offlineOutbox';

export default function AttendanceScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [address, setAddress] = useState<string>('Mengambil titik koordinat GPS...');
  const [loadingLocation, setLoadingLocation] = useState<boolean>(true);
  const [loadingSubmit, setLoadingSubmit] = useState<boolean>(false);

  useEffect(() => {
    fetchLocation();
  }, []);

  const fetchLocation = async () => {
    setLoadingLocation(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Aktifkan layanan lokasi (GPS) untuk melakukan presensi.');
      setAddress('Izin GPS ditolak oleh perangkat');
      setLoadingLocation(false);
      return;
    }

    try {
      let currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(currentLocation);

      const lat = currentLocation.coords.latitude;
      const lon = currentLocation.coords.longitude;

      if (Platform.OS === 'web') {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
          );
          const data = await response.json();
          setAddress(data?.display_name || `Koordinat Terkunci (${lat.toFixed(6)}, ${lon.toFixed(6)})`);
        } catch {
          setAddress(`Koordinat Terkunci (${lat.toFixed(6)}, ${lon.toFixed(6)})`);
        }
      } else {
        try {
          let geocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
          if (geocode && geocode.length > 0) {
            const item = geocode[0];
            const formattedAddress = `${item.street || ''} ${item.name || ''}, ${item.district || ''}, ${item.city || ''}`.trim();
            setAddress(formattedAddress || `Koordinat Terkunci (${lat.toFixed(6)}, ${lon.toFixed(6)})`);
          } else {
            setAddress(`Koordinat Terkunci (${lat.toFixed(6)}, ${lon.toFixed(6)})`);
          }
        } catch {
          setAddress(`Koordinat Terkunci (${lat.toFixed(6)}, ${lon.toFixed(6)})`);
        }
      }
    } catch {
      Alert.alert('Gagal GPS', 'Pastikan GPS perangkat aktif dan coba perbarui lokasi.');
      setAddress('Gagal mendapatkan lokasi GPS');
    } finally {
      setLoadingLocation(false);
    }
  };

  if (!permission) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F2F2F2' }}>
        <ActivityIndicator size="large" color="#051D5C" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F2F2F2', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 20, alignItems: 'center', width: '100%' }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#051D5C', marginBottom: 6 }}>
            Akses Kamera Diperlukan
          </Text>
          <Text style={{ fontSize: 12, color: '#64748B', textAlign: 'center', marginBottom: 16 }}>
            Aplikasi memerlukan akses kamera depan untuk pengambilan swafoto presensi lapangan.
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: '#051D5C', paddingVertical: 11, paddingHorizontal: 20, borderRadius: 6 }}
            onPress={requestPermission}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>Izinkan Kamera</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleTakePhoto = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
        if (photo?.uri) {
          setCapturedPhoto(photo.uri);
        }
      } catch {
        Alert.alert('Error', 'Gagal mengambil gambar dari kamera.');
      }
    }
  };

  const handleSubmitAttendance = async (type: 'DATANG' | 'PULANG') => {
    if (!capturedPhoto) {
      Alert.alert('Validasi', 'Silakan ambil foto swafoto terlebih dahulu.');
      return;
    }

    if (!location) {
      Alert.alert('Validasi', 'Aktifkan layanan lokasi (GPS) untuk presensi.');
      return;
    }

    const userId = user?.id || user?.user_id;
    if (!userId) {
      Alert.alert('Sesi Berakhir', 'ID pengguna tidak ditemukan. Silakan login ulang.');
      return;
    }

    setLoadingSubmit(true);

    const verifiedClock = getVerifiedNow();
    const fields: Record<string, string> = {
      user_id: String(userId),
      latitude: String(location.coords.latitude),
      longitude: String(location.coords.longitude),
      device_time: new Date().toISOString(),
      anchored_time: verifiedClock.date.toISOString(),
      time_source: verifiedClock.isAnchored ? 'SERVER_ANCHOR' : 'DEVICE_FALLBACK',
    };

    if (location.coords.accuracy !== null && location.coords.accuracy !== undefined) {
      fields.accuracy = String(location.coords.accuracy);
    }

    const result = await submitWithOfflineFallback({
      user_id: String(userId),
      type: type === 'DATANG' ? 'CHECK_IN' : 'CHECK_OUT',
      endpoint: type === 'DATANG' ? '/api/check-in/' : '/api/check-out/',
      fields,
      rawPhotoUri: capturedPhoto,
    });

    setLoadingSubmit(false);

    if (result.status === 'SYNCED') {
      Alert.alert('Presensi Tercatat', result.message);
      navigation.goBack();
    } else if (result.status === 'QUEUED') {
      Alert.alert('Tersimpan di Perangkat (Offline)', result.message);
      navigation.goBack();
    } else {
      Alert.alert('Gagal Presensi', result.message);
    }
  };

  const accuracyMeters = location?.coords.accuracy ? Math.round(location.coords.accuracy) : null;
  const isPoorAccuracy = accuracyMeters !== null && accuracyMeters > 50;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F2F2F2' }}>
      {/* TOP HEADER MINIMALIS */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
          paddingHorizontal: 16,
          paddingTop: Platform.OS === 'ios' ? 10 : 16,
          paddingBottom: 14,
          borderBottomWidth: 1,
          borderBottomColor: '#E2E8F0',
        }}
      >
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 16 }}
          activeOpacity={0.6}
        >
          <Feather name="arrow-left" size={18} color="#051D5C" />
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#051D5C' }}>Kembali</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#09090B' }}>
          Presensi Lapangan
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {/* KARTU IDENTITAS KARYAWAN */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 8,
            padding: 14,
            marginBottom: 14,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <View>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#051D5C' }}>
              {user?.first_name || user?.username || 'Teknisi'}
            </Text>
            <Text style={{ fontSize: 11, color: '#64748B', fontVariant: ['tabular-nums'], marginTop: 2 }}>
              NIP: {user?.nip || '-'}
            </Text>
          </View>
          <View style={{ backgroundColor: 'rgba(242, 183, 5, 0.18)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 }}>
            <Text style={{ fontSize: 10, fontWeight: '800', color: '#92400E' }}>SWAFOTO WAJIB</Text>
          </View>
        </View>

        {/* FRAME KAMERA SWAFOTO */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 8,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: '#E2E8F0',
            marginBottom: 14,
          }}
        >
          <View style={{ height: 320, backgroundColor: '#09090B', position: 'relative' }}>
            {capturedPhoto ? (
              <Image source={{ uri: capturedPhoto }} style={{ width: '100%', height: '100%' }} />
            ) : (
              <CameraView
                ref={cameraRef}
                style={{ width: '100%', height: '100%' }}
                facing="front"
                mirror={false}
              />
            )}

            <View
              style={{
                position: 'absolute',
                bottom: 16,
                left: 0,
                right: 0,
                alignItems: 'center',
              }}
            >
              {!capturedPhoto ? (
                <TouchableOpacity
                  onPress={handleTakePhoto}
                  activeOpacity={0.8}
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: 2,
                    borderColor: '#FFFFFF',
                  }}
                >
                  <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF' }} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => setCapturedPhoto(null)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 6,
                    borderWidth: 1,
                    borderColor: '#051D5C',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Feather name="refresh-cw" size={13} color="#051D5C" />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C' }}>Ulangi Foto</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* KARTU TELEMETRI GPS */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 8,
            padding: 14,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: '#E2E8F0',
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C' }}>Telemetri Lokasi GPS</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity onPress={fetchLocation} disabled={loadingLocation}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#6D83BA' }}>Perbarui</Text>
              </TouchableOpacity>
              <View
                style={{
                  backgroundColor: location ? 'rgba(5, 29, 92, 0.08)' : '#FEF2F2',
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: 4,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: '800', color: location ? '#051D5C' : '#DC2626' }}>
                  {location ? 'TERKUNCI' : 'MENUNGGU'}
                </Text>
              </View>
            </View>
          </View>

          {loadingLocation ? (
            <ActivityIndicator size="small" color="#051D5C" style={{ marginVertical: 8 }} />
          ) : (
            <>
              <Text style={{ fontSize: 11, fontWeight: '600', color: '#3F3F46', fontVariant: ['tabular-nums'], marginBottom: 4 }}>
                Lat: {location?.coords.latitude.toFixed(6) || '-'}  •  Lng: {location?.coords.longitude.toFixed(6) || '-'}
                {accuracyMeters !== null ? `  •  Akurasi: ±${accuracyMeters}m` : ''}
              </Text>

              {isPoorAccuracy && (
                <Text style={{ fontSize: 11, color: '#B45309', fontWeight: '600', marginBottom: 4 }}>
                  Peringatan: Akurasi GPS lemah ({accuracyMeters}m), presensi akan ditandai untuk audit.
                </Text>
              )}

              <Text style={{ fontSize: 12, color: '#64748B', lineHeight: 17 }}>{address}</Text>
            </>
          )}
        </View>

        {/* TOMBOL AKSI PRESENSI DATANG & PULANG */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: !location || loadingSubmit ? '#6D83BA' : '#051D5C',
              paddingVertical: 13,
              borderRadius: 6,
              alignItems: 'center',
            }}
            onPress={() => handleSubmitAttendance('DATANG')}
            disabled={loadingSubmit || !location}
            activeOpacity={0.8}
          >
            {loadingSubmit ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>Absen Datang</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: '#FFFFFF',
              borderWidth: 1.5,
              borderColor: !location || loadingSubmit ? '#CBD5E1' : '#051D5C',
              paddingVertical: 13,
              borderRadius: 6,
              alignItems: 'center',
            }}
            onPress={() => handleSubmitAttendance('PULANG')}
            disabled={loadingSubmit || !location}
            activeOpacity={0.8}
          >
            {loadingSubmit ? (
              <ActivityIndicator color="#051D5C" />
            ) : (
              <Text style={{ color: !location ? '#94A3B8' : '#051D5C', fontWeight: '700', fontSize: 13 }}>
                Absen Pulang
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}