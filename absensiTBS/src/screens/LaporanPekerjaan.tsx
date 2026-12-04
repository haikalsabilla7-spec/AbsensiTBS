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
import { BASE_URL } from '../config/api';
import styles from '../styles/laporanPekerjaanStyles';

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
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={18} color="#051D5C" />
          <Text style={styles.backBtnText}>Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lapor Progres Lapangan</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Status Pekerjaan</Text>
          <View style={styles.statusRow}>
            <TouchableOpacity
              style={[styles.statusBtn, statusPekerjaan === 'IN_PROGRESS' && styles.statusBtnActive]}
              onPress={() => setStatusPekerjaan('IN_PROGRESS')}
            >
              <Feather
                name="loader"
                size={14}
                color={statusPekerjaan === 'IN_PROGRESS' ? '#051D5C' : '#64748B'}
              />
              <Text
                style={[
                  styles.statusBtnText,
                  statusPekerjaan === 'IN_PROGRESS' && styles.statusBtnTextActive,
                ]}
              >
                Dalam Proses
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.statusBtn, statusPekerjaan === 'COMPLETED' && styles.statusBtnActive]}
              onPress={() => setStatusPekerjaan('COMPLETED')}
            >
              <Feather
                name="check-circle"
                size={14}
                color={statusPekerjaan === 'COMPLETED' ? '#051D5C' : '#64748B'}
              />
              <Text
                style={[
                  styles.statusBtnText,
                  statusPekerjaan === 'COMPLETED' && styles.statusBtnTextActive,
                ]}
              >
                Selesai
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitleCompact}>Uraian & Detail Pekerjaan</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Tuliskan deskripsi perbaikan, unit alat berat, atau kendala di jobsite..."
            placeholderTextColor="#94A3B8"
            multiline
            value={description}
            onChangeText={setDescription}
          />
        </View>

        <View style={styles.cardPhoto}>
          <View style={styles.photoHeader}>
            <Text style={styles.sectionTitleNoMargin}>Dokumentasi Foto</Text>
            <View style={styles.gpsBadge}>
              <Feather name="map-pin" size={12} color={location ? '#051D5C' : '#94A3B8'} />
              <Text style={[styles.gpsText, location && styles.gpsTextActive]}>
                {location
                  ? `${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}`
                  : 'Mencari GPS...'}
              </Text>
            </View>
          </View>

          {showCamera ? (
            <View style={styles.cameraWrapper}>
              <CameraView ref={cameraRef} style={styles.cameraView} facing="back" />
              <View style={styles.cameraControls}>
                <TouchableOpacity onPress={() => setShowCamera(false)} style={styles.cancelCamBtn}>
                  <Text style={styles.cancelCamText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleTakePhoto} style={styles.captureBtn}>
                  <Feather name="camera" size={14} color="#F2B705" />
                  <Text style={styles.captureBtnText}>Ambil Gambar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : capturedPhoto ? (
            <View style={styles.previewWrapper}>
              <Image source={{ uri: capturedPhoto }} style={styles.previewImage} />
              <TouchableOpacity onPress={handleOpenCamera} style={styles.retakeBtn}>
                <Feather name="refresh-cw" size={13} color="#051D5C" />
                <Text style={styles.retakeBtnText}>Foto Ulang</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={handleOpenCamera} style={styles.uploadPlaceholder}>
              <View style={styles.uploadIconBox}>
                <Feather name="camera" size={18} color="#051D5C" />
              </View>
              <Text style={styles.uploadTitle}>Buka Kamera Bukti Kerja</Text>
              <Text style={styles.uploadSub}>Wajib foto langsung di area pekerjaan</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, loadingSubmit && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loadingSubmit}
        >
          {loadingSubmit ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Feather name="send" size={15} color="#F2B705" />
              <Text style={styles.submitBtnText}>Kirim Laporan Progres</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}