import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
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

export default function WorkProgressScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState<boolean>(false);

  const [statusPekerjaan, setStatusPekerjaan] = useState<'IN_PROGRESS' | 'COMPLETED'>('IN_PROGRESS');
  const [description, setDescription] = useState<string>('');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loadingSubmit, setLoadingSubmit] = useState<boolean>(false);

  const BASE_URL = 'http://127.0.0.1:8000';

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        try {
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          setLocation(loc);
        } catch (e) {
          console.warn('GPS belum terkunci:', e);
        }
      }
    })();
  }, []);

  const handleOpenCamera = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert('Izin Ditolak', 'Aktifkan izin kamera untuk mengambil foto bukti pekerjaan.');
        return;
      }
    }
    setShowCamera(true);
  };

  const handleTakePhoto = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
        if (photo?.uri) {
          setCapturedPhoto(photo.uri);
          setShowCamera(false);
        }
      } catch {
        Alert.alert('Error', 'Gagal mengambil foto.');
      }
    }
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert('Validasi', 'Uraian pekerjaan wajib diisi.');
      return;
    }
    if (!capturedPhoto) {
      Alert.alert('Validasi', 'Foto bukti pekerjaan wajib diambil langsung dari kamera.');
      return;
    }

    const userId = user?.id || user?.user_id;
    if (!userId) {
      Alert.alert('Sesi Berakhir', 'Silakan login ulang.');
      return;
    }

    setLoadingSubmit(true);
    const formData = new FormData();
    formData.append('user_id', String(userId));
    formData.append('status', statusPekerjaan);
    formData.append('description', description.trim());

    if (location) {
      formData.append('latitude', String(location.coords.latitude));
      formData.append('longitude', String(location.coords.longitude));
    }

    if (Platform.OS === 'web') {
      try {
        const res = await fetch(capturedPhoto);
        const blob = await res.blob();
        const file = new File([blob], `progress_${Date.now()}.jpg`, { type: 'image/jpeg' });
        formData.append('photo', file);
      } catch (e) {
        console.error('Konversi foto web gagal:', e);
      }
    } else {
      const filename = capturedPhoto.split('/').pop() || `progress_${Date.now()}.jpg`;
      formData.append('photo', {
        uri: capturedPhoto,
        name: filename,
        type: 'image/jpeg',
      } as any);
    }

    try {
      const response = await fetch(`${BASE_URL}/api/work-progress/submit/`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      const resJson = await response.json();
      if (response.ok) {
        Alert.alert('Tersimpan', resJson.message || 'Laporan progres pekerjaan berhasil dikirim.');
        navigation.goBack();
      } else {
        Alert.alert('Ditolak', resJson.error || 'Gagal menyimpan laporan.');
      }
    } catch {
      Alert.alert('Error Koneksi', 'Tidak dapat terhubung ke server.');
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F2F2F2' }}>
      {/* TOP HEADER */}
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
        >
          <Feather name="arrow-left" size={18} color="#051D5C" />
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#051D5C' }}>Kembali</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#09090B' }}>
          Lapor Progres Lapangan
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {/* STATUS PEKERJAAN */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 8, padding: 14, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 14 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#051D5C', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 10 }}>
            Status Pekerjaan
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 11,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: statusPekerjaan === 'IN_PROGRESS' ? '#051D5C' : '#CBD5E1',
                backgroundColor: statusPekerjaan === 'IN_PROGRESS' ? 'rgba(5, 29, 92, 0.08)' : '#FFFFFF',
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 6,
              }}
              onPress={() => setStatusPekerjaan('IN_PROGRESS')}
            >
              <Feather name="loader" size={14} color={statusPekerjaan === 'IN_PROGRESS' ? '#051D5C' : '#64748B'} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: statusPekerjaan === 'IN_PROGRESS' ? '#051D5C' : '#64748B' }}>
                Dalam Proses
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 11,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: statusPekerjaan === 'COMPLETED' ? '#051D5C' : '#CBD5E1',
                backgroundColor: statusPekerjaan === 'COMPLETED' ? 'rgba(5, 29, 92, 0.08)' : '#FFFFFF',
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 6,
              }}
              onPress={() => setStatusPekerjaan('COMPLETED')}
            >
              <Feather name="check-circle" size={14} color={statusPekerjaan === 'COMPLETED' ? '#051D5C' : '#64748B'} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: statusPekerjaan === 'COMPLETED' ? '#051D5C' : '#64748B' }}>
                Selesai
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* URAIAN PEKERJAAN */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 8, padding: 14, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 14 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#051D5C', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
            Uraian & Detail Pekerjaan
          </Text>
          <TextInput
            style={{
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 6,
              padding: 12,
              minHeight: 100,
              textAlignVertical: 'top',
              fontSize: 13,
              color: '#09090B',
            }}
            placeholder="Tuliskan deskripsi perbaikan, unit alat berat, atau kendala di jobsite..."
            placeholderTextColor="#94A3B8"
            multiline
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* FOTO BUKTI LAPANGAN */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 8, padding: 14, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#051D5C', letterSpacing: 0.5, textTransform: 'uppercase' }}>
              Dokumentasi Foto
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Feather name="map-pin" size={12} color={location ? '#051D5C' : '#94A3B8'} />
              <Text style={{ fontSize: 10, fontWeight: '700', color: location ? '#051D5C' : '#94A3B8', fontVariant: ['tabular-nums'] }}>
                {location ? `${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}` : 'Mencari GPS...'}
              </Text>
            </View>
          </View>

          {showCamera ? (
            <View style={{ height: 280, borderRadius: 8, overflow: 'hidden', backgroundColor: '#09090B', position: 'relative' }}>
              <CameraView ref={cameraRef} style={{ width: '100%', height: '100%' }} facing="back" />
              <View style={{ position: 'absolute', bottom: 14, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 14 }}>
                <TouchableOpacity
                  onPress={() => setShowCamera(false)}
                  style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 6 }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#09090B' }}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleTakePhoto}
                  style={{ backgroundColor: '#051D5C', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 6, flexDirection: 'row', alignItems: 'center', gap: 6 }}
                >
                  <Feather name="camera" size={14} color="#F2B705" />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>Ambil Gambar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : capturedPhoto ? (
            <View style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#CBD5E1' }}>
              <Image source={{ uri: capturedPhoto }} style={{ width: '100%', height: 220 }} />
              <TouchableOpacity
                onPress={handleOpenCamera}
                style={{
                  position: 'absolute',
                  bottom: 10,
                  right: 10,
                  backgroundColor: '#FFFFFF',
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: '#051D5C',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Feather name="refresh-cw" size={13} color="#051D5C" />
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#051D5C' }}>Foto Ulang</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              onPress={handleOpenCamera}
              style={{
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: '#6D83BA',
                backgroundColor: '#F8FAFC',
                borderRadius: 8,
                paddingVertical: 28,
                alignItems: 'center',
                gap: 6,
              }}
            >
              <View style={{ width: 38, height: 38, borderRadius: 8, backgroundColor: 'rgba(5, 29, 92, 0.08)', justifyContent: 'center', alignItems: 'center' }}>
                <Feather name="camera" size={18} color="#051D5C" />
              </View>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C' }}>Buka Kamera Bukti Kerja</Text>
              <Text style={{ fontSize: 11, color: '#64748B' }}>Wajib foto langsung di area pekerjaan</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* TOMBOL KIRIM */}
        <TouchableOpacity
          style={{
            backgroundColor: loadingSubmit ? '#6D83BA' : '#051D5C',
            paddingVertical: 14,
            borderRadius: 8,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 8,
          }}
          onPress={handleSubmit}
          disabled={loadingSubmit}
        >
          {loadingSubmit ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Feather name="send" size={15} color="#F2B705" />
              <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700' }}>Kirim Laporan Progres</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}