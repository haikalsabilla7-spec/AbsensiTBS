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
  Platform,
  SafeAreaView,
  Linking,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function WorkProgressListScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};
  const isTechnician = String(user?.role || '').toUpperCase() === 'TECHNICIAN';

  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [progressList, setProgressList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'IN_PROGRESS' | 'COMPLETED'>('ALL');
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  const BASE_URL = 'http://127.0.0.1:8000';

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
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F2F2F2' }}>
      {/* HEADER */}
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
          {isTechnician ? 'Riwayat Progres Saya' : 'Monitoring Progres Pekerjaan'}
        </Text>
      </View>

      {/* PENCARIAN & FILTER */}
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: '#CBD5E1',
            borderRadius: 8,
            paddingHorizontal: 12,
            marginBottom: 10,
          }}
        >
          <Feather name="search" size={15} color="#64748B" />
          <TextInput
            style={{ flex: 1, paddingVertical: 9, paddingHorizontal: 8, fontSize: 12, color: '#09090B' }}
            placeholder="Cari nama teknisi atau uraian pekerjaan..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          {statusTabs.map((tab) => {
            const active = filterStatus === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setFilterStatus(tab.key)}
                style={{
                  flex: 1,
                  paddingVertical: 7,
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: active ? '#051D5C' : '#CBD5E1',
                  backgroundColor: active ? '#051D5C' : '#FFFFFF',
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: active ? '#FFFFFF' : '#64748B' }}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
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
          <ActivityIndicator size="large" color="#051D5C" style={{ marginTop: 24 }} />
        ) : filteredList.length === 0 ? (
          <View style={{ backgroundColor: '#FFFFFF', padding: 24, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Feather name="clipboard" size={22} color="#6D83BA" style={{ marginBottom: 8 }} />
            <Text style={{ fontSize: 12, color: '#64748B' }}>Tidak ada data laporan pekerjaan.</Text>
          </View>
        ) : (
          filteredList.map((item, idx) => {
            const isCompleted = item.status === 'COMPLETED';
            return (
              <View
                key={item.id || idx}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 8,
                  padding: 14,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                  borderLeftWidth: 3.5,
                  borderLeftColor: isCompleted ? '#051D5C' : '#F2B705',
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: '#051D5C' }}>
                      {item.user_name}
                    </Text>
                    <Text style={{ fontSize: 10, color: '#64748B', fontVariant: ['tabular-nums'], marginTop: 2 }}>
                      {item.created_at} WITA
                    </Text>
                  </View>

                  <View
                    style={{
                      backgroundColor: isCompleted ? 'rgba(5, 29, 92, 0.08)' : 'rgba(242, 183, 5, 0.18)',
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 4,
                    }}
                  >
                    <Text style={{ fontSize: 9, fontWeight: '800', color: isCompleted ? '#051D5C' : '#92400E' }}>
                      {item.status_display || item.status}
                    </Text>
                  </View>
                </View>

                <Text style={{ fontSize: 12, color: '#09090B', lineHeight: 18, marginBottom: 10 }}>
                  {item.description}
                </Text>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 10 }}>
                  {item.photo_url ? (
                    <TouchableOpacity
                      onPress={() => setPreviewPhoto(item.photo_url)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                    >
                      <Feather name="image" size={14} color="#051D5C" />
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#051D5C' }}>Lihat Foto Bukti</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={{ fontSize: 11, color: '#94A3B8' }}>Tanpa foto</Text>
                  )}

                  {item.latitude && item.longitude && (
                    <TouchableOpacity
                      onPress={() => openGoogleMaps(item.latitude, item.longitude)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                    >
                      <Feather name="map-pin" size={13} color="#6D83BA" />
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#6D83BA' }}>Peta Lokasi</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* MODAL PREVIEW FOTO */}
      <Modal visible={!!previewPhoto} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(5, 29, 92, 0.85)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 10, padding: 12, width: '100%' }}>
            {previewPhoto && (
              <Image source={{ uri: previewPhoto }} style={{ width: '100%', height: 360, borderRadius: 6 }} resizeMode="contain" />
            )}
            <TouchableOpacity
              onPress={() => setPreviewPhoto(null)}
              style={{ marginTop: 12, backgroundColor: '#051D5C', paddingVertical: 11, borderRadius: 6, alignItems: 'center' }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Tutup Pratinjau</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}