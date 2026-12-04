import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Modal,
  SafeAreaView,
  Linking,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BASE_URL } from '../config/api';
import styles from '../styles/daftarAbsensiStyles';

const resolveMediaUrl = (rawUrl?: string | null) => {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('http://127.0.0.1:8000')) {
    return rawUrl.replace('http://127.0.0.1:8000', BASE_URL);
  }
  if (rawUrl.startsWith('http://localhost:8000')) {
    return rawUrl.replace('http://localhost:8000', BASE_URL);
  }
  if (rawUrl.startsWith('/')) {
    return `${BASE_URL}${rawUrl}`;
  }
  return rawUrl;
};

export default function AttendanceListScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};
  const isTechnician = String(user?.role || '').toUpperCase() === 'TECHNICIAN';

  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  const fetchAttendance = async () => {
    try {
      const userId = user?.id || user?.user_id;
      const endpoint = isTechnician
        ? `${BASE_URL}/api/attendance/list/?user_id=${userId}`
        : `${BASE_URL}/api/attendance/list/`;

      const res = await fetch(endpoint);
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setAttendanceList(data);
      }
    } catch (e) {
      console.error('Error fetch attendance:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const filteredList = attendanceList.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      String(item.user_name || '').toLowerCase().includes(q) ||
      String(item.nip || '').toLowerCase().includes(q) ||
      String(item.date || '').includes(q)
    );
  });

  const openGoogleMaps = (lat: number, lon: number) => {
    Linking.openURL(`https://www.google.com/maps?q=${lat},${lon}`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={18} color="#051D5C" />
          <Text style={styles.backBtnText}>Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Log & Audit Presensi</Text>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Feather name="search" size={15} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari nama karyawan, NIP, atau tanggal..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchAttendance();
            }}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#051D5C" style={styles.loader} />
        ) : filteredList.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Data presensi tidak ditemukan.</Text>
          </View>
        ) : (
          filteredList.map((item, idx) => {
            const isValidRadius = item.in_radius !== false;
            const checkInUrl = resolveMediaUrl(item.check_in_photo);
            const checkOutUrl = resolveMediaUrl(item.check_out_photo);

            return (
              <View
                key={item.id || idx}
                style={[styles.card, isValidRadius ? styles.borderValid : styles.borderOut]}
              >
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.userName}>{item.user_name}</Text>
                    <Text style={styles.userSub}>
                      NIP: {item.nip}  •  {item.date}
                    </Text>
                  </View>

                  <View style={[styles.radiusBadge, isValidRadius ? styles.bgValid : styles.bgOut]}>
                    <Text style={[styles.radiusText, isValidRadius ? styles.textValid : styles.textOut]}>
                      {isValidRadius ? 'GPS VALID' : `LUAR RADIUS (${item.distance_meters}m)`}
                    </Text>
                  </View>
                </View>

                <View style={styles.timeBox}>
                  <View style={styles.timeCol}>
                    <Text style={styles.timeLabel}>Jam Masuk (WITA)</Text>
                    <Text style={styles.timeValue}>{item.check_in_time || '-'}</Text>
                  </View>
                  <View style={styles.timeDivider} />
                  <View style={styles.timeCol}>
                    <Text style={styles.timeLabel}>Jam Pulang (WITA)</Text>
                    <Text style={styles.timeValue}>{item.check_out_time || '-'}</Text>
                  </View>
                </View>

                <View style={styles.actionRow}>
                  {checkInUrl && (
                    <TouchableOpacity onPress={() => setPreviewPhoto(checkInUrl)} style={styles.linkBtn}>
                      <Feather name="camera" size={13} color="#051D5C" />
                      <Text style={styles.photoLinkText}>Foto Masuk</Text>
                    </TouchableOpacity>
                  )}

                  {checkOutUrl && (
                    <TouchableOpacity onPress={() => setPreviewPhoto(checkOutUrl)} style={styles.linkBtn}>
                      <Feather name="camera" size={13} color="#051D5C" />
                      <Text style={styles.photoLinkText}>Foto Pulang</Text>
                    </TouchableOpacity>
                  )}

                  {item.check_in_lat && item.check_in_lon && (
                    <TouchableOpacity
                      onPress={() => openGoogleMaps(item.check_in_lat, item.check_in_lon)}
                      style={styles.mapBtn}
                    >
                      <Feather name="map-pin" size={13} color="#6D83BA" />
                      <Text style={styles.mapLinkText}>Peta Lokasi</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={!!previewPhoto} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {previewPhoto && (
              <Image source={{ uri: previewPhoto }} style={styles.previewImage} resizeMode="contain" />
            )}
            <TouchableOpacity onPress={() => setPreviewPhoto(null)} style={styles.closeModalBtn}>
              <Text style={styles.closeModalText}>Tutup Foto</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}