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

export default function AttendanceListScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};
  const isTechnician = String(user?.role || '').toUpperCase() === 'TECHNICIAN';

  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  const BASE_URL = 'http://127.0.0.1:8000';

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
          Log & Audit Presensi
        </Text>
      </View>

      {/* PENCARIAN NAMA / NIP */}
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: '#CBD5E1',
            borderRadius: 8,
            paddingHorizontal: 12,
          }}
        >
          <Feather name="search" size={15} color="#64748B" />
          <TextInput
            style={{ flex: 1, paddingVertical: 9, paddingHorizontal: 8, fontSize: 12, color: '#09090B' }}
            placeholder="Cari nama karyawan, NIP, atau tanggal..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAttendance(); }} />}
        showsVerticalScrollIndicator={false}
      >
        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#051D5C" style={{ marginTop: 24 }} />
        ) : filteredList.length === 0 ? (
          <View style={{ backgroundColor: '#FFFFFF', padding: 24, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Text style={{ fontSize: 12, color: '#64748B' }}>Data presensi tidak ditemukan.</Text>
          </View>
        ) : (
          filteredList.map((item, idx) => {
            const isValidRadius = item.in_radius !== false;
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
                  borderLeftWidth: 3,
                  borderLeftColor: isValidRadius ? '#051D5C' : '#F2B705',
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <View>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#051D5C' }}>{item.user_name}</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', fontVariant: ['tabular-nums'], marginTop: 1 }}>
                      NIP: {item.nip}  •  {item.date}
                    </Text>
                  </View>

                  <View
                    style={{
                      backgroundColor: isValidRadius ? 'rgba(5, 29, 92, 0.08)' : 'rgba(242, 183, 5, 0.2)',
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 4,
                    }}
                  >
                    <Text style={{ fontSize: 9, fontWeight: '800', color: isValidRadius ? '#051D5C' : '#92400E' }}>
                      {isValidRadius ? 'GPS VALID' : `LUAR RADIUS (${item.distance_meters}m)`}
                    </Text>
                  </View>
                </View>

                {/* KOLOM JAM MASUK & PULANG */}
                <View style={{ flexDirection: 'row', gap: 10, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 6, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '600' }}>Jam Masuk (WITA)</Text>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: '#09090B', fontVariant: ['tabular-nums'], marginTop: 2 }}>
                      {item.check_in_time || '-'}
                    </Text>
                  </View>
                  <View style={{ width: 1, backgroundColor: '#E2E8F0' }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '600' }}>Jam Pulang (WITA)</Text>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: '#09090B', fontVariant: ['tabular-nums'], marginTop: 2 }}>
                      {item.check_out_time || '-'}
                    </Text>
                  </View>
                </View>

                {/* AKSI FOTO & PETA */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                  {item.check_in_photo && (
                    <TouchableOpacity
                      onPress={() => setPreviewPhoto(item.check_in_photo)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                    >
                      <Feather name="camera" size={13} color="#051D5C" />
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#051D5C' }}>Foto Masuk</Text>
                    </TouchableOpacity>
                  )}

                  {item.check_out_photo && (
                    <TouchableOpacity
                      onPress={() => setPreviewPhoto(item.check_out_photo)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                    >
                      <Feather name="camera" size={13} color="#051D5C" />
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#051D5C' }}>Foto Pulang</Text>
                    </TouchableOpacity>
                  )}

                  {item.check_in_lat && item.check_in_lon && (
                    <TouchableOpacity
                      onPress={() => openGoogleMaps(item.check_in_lat, item.check_in_lon)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 'auto' }}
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

      {/* MODAL PREVIEW FOTO SWAFOTO */}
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
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Tutup Foto</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}