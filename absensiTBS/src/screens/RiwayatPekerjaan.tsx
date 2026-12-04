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
import styles from '../styles/riwayatPekerjaanStyles';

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

export default function WorkProgressListScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};
  const isTechnician = String(user?.role || '').toUpperCase() === 'TECHNICIAN';

  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [progressList, setProgressList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'IN_PROGRESS' | 'COMPLETED'>('ALL');
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  const fetchProgress = async () => {
    try {
      const userId = user?.id || user?.user_id;
      const endpoint = isTechnician
        ? `${BASE_URL}/api/work-progress/list/?user_id=${userId}`
        : `${BASE_URL}/api/work-progress/list/`;

      const res = await fetch(endpoint);
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setProgressList(data);
      }
    } catch (e) {
      console.error('Gagal memuat monitoring pekerjaan:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const filteredList = progressList.filter((item) => {
    const matchesStatus = filterStatus === 'ALL' || item.status === filterStatus;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      String(item.user_name || '').toLowerCase().includes(q) ||
      String(item.description || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const openGoogleMaps = (lat: number, lon: number) => {
    Linking.openURL(`https://www.google.com/maps?q=${lat},${lon}`);
  };

  const statusTabs: { key: 'ALL' | 'IN_PROGRESS' | 'COMPLETED'; label: string }[] = [
    { key: 'ALL', label: 'Semua' },
    { key: 'IN_PROGRESS', label: 'Dalam Proses' },
    { key: 'COMPLETED', label: 'Selesai' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={18} color="#051D5C" />
          <Text style={styles.backBtnText}>Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isTechnician ? 'Riwayat Progres Saya' : 'Monitoring Progres Pekerjaan'}
        </Text>
      </View>

      <View style={styles.filterSection}>
        <View style={styles.searchBox}>
          <Feather name="search" size={15} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari nama teknisi atau uraian pekerjaan..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.tabRow}>
          {statusTabs.map((tab) => {
            const active = filterStatus === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setFilterStatus(tab.key)}
                style={[styles.tabBtn, active && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchProgress();
            }}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#051D5C" style={styles.loader} />
        ) : filteredList.length === 0 ? (
          <View style={styles.emptyBox}>
            <Feather name="clipboard" size={22} color="#6D83BA" style={styles.emptyIcon} />
            <Text style={styles.emptySub}>Tidak ada data laporan pekerjaan.</Text>
          </View>
        ) : (
          filteredList.map((item, idx) => {
            const isCompleted = item.status === 'COMPLETED';
            const photoUrl = resolveMediaUrl(item.photo_url);

            return (
              <View
                key={item.id || idx}
                style={[styles.cardItem, isCompleted ? styles.borderCompleted : styles.borderProgress]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.userCol}>
                    <Text style={styles.teknisiName}>{item.user_name}</Text>
                    <Text style={styles.createdDate}>{item.created_at} WITA</Text>
                  </View>

                  <View style={[styles.statusBadge, isCompleted ? styles.bgCompleted : styles.bgProgress]}>
                    <Text style={[styles.statusText, isCompleted ? styles.textCompleted : styles.textProgress]}>
                      {item.status_display || item.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.workDesc}>{item.description}</Text>

                <View style={styles.footerRow}>
                  {photoUrl ? (
                    <TouchableOpacity onPress={() => setPreviewPhoto(photoUrl)} style={styles.linkBtn}>
                      <Feather name="image" size={14} color="#051D5C" />
                      <Text style={styles.photoLinkText}>Lihat Foto Bukti</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.noPhotoText}>Tanpa foto</Text>
                  )}

                  {item.latitude && item.longitude && (
                    <TouchableOpacity
                      onPress={() => openGoogleMaps(item.latitude, item.longitude)}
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
              <Text style={styles.closeModalText}>Tutup Pratinjau</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}