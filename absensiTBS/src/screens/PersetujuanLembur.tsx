import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Platform,
  SafeAreaView,
  TextInput,
  Modal,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function OvertimeApprovalScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [overtimeList, setOvertimeList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');

  // State Modal Alasan Penolakan Wajib
  const [rejectModalVisible, setRejectModalVisible] = useState<boolean>(false);
  const [selectedOvertimeId, setSelectedOvertimeId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  const BASE_URL = 'http://127.0.0.1:8000';

  const fetchOvertimeRequests = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/overtime/list/`);
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setOvertimeList(data);
      } else {
        Alert.alert('Gagal', 'Gagal memuat daftar pengajuan lembur.');
      }
    } catch {
      Alert.alert('Error', 'Gagal terhubung ke server backend.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOvertimeRequests();
  }, []);

  const openRejectModal = (overtimeId: number) => {
    setSelectedOvertimeId(overtimeId);
    setRejectionReason('');
    setRejectModalVisible(true);
  };

  const handleAction = async (
    overtimeId: number,
    action: 'APPROVED' | 'REJECTED',
    reasonText: string = ''
  ) => {
    if (action === 'REJECTED' && !reasonText.trim()) {
      Alert.alert('Validasi', 'Alasan penolakan wajib diisi.');
      return;
    }

    setSubmittingAction(true);
    try {
      const res = await fetch(`${BASE_URL}/api/overtime/approve/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          overtime_id: overtimeId,
          manager_id: user?.id || user?.user_id,
          action: action,
          rejection_reason: reasonText.trim(),
        }),
      });

      const responseJson = await res.json();
      if (res.ok) {
        setRejectModalVisible(false);
        Alert.alert(
          'Keputusan Tersimpan',
          `Pengajuan lembur telah ${action === 'APPROVED' ? 'disetujui' : 'ditolak'}.`
        );
        fetchOvertimeRequests();
      } else {
        Alert.alert('Ditolak Sistem', responseJson.error || 'Terjadi kesalahan.');
      }
    } catch {
      Alert.alert('Error', 'Gagal menyambung ke server.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const filteredList = overtimeList.filter((item) => {
    const matchesStatus = filterStatus === 'ALL' || item.status === filterStatus;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      String(item.applicant_name || '').toLowerCase().includes(q) ||
      String(item.applicant_nip || '').toLowerCase().includes(q) ||
      String(item.reason || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filterTabs: { key: 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'; label: string }[] = [
    { key: 'ALL', label: 'Semua' },
    { key: 'PENDING', label: 'Menunggu' },
    { key: 'APPROVED', label: 'Disetujui' },
    { key: 'REJECTED', label: 'Ditolak' },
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
          activeOpacity={0.6}
        >
          <Feather name="arrow-left" size={18} color="#051D5C" />
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#051D5C' }}>Kembali</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#09090B' }}>
          Persetujuan Lembur (SPK)
        </Text>
      </View>

      {/* PENCARIAN & FILTER STATUS */}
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
            placeholder="Cari nama teknisi, NIP, atau alasan..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={{ flexDirection: 'row', gap: 6 }}>
          {filterTabs.map((tab) => {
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
                <Text style={{ fontSize: 10, fontWeight: '700', color: active ? '#FFFFFF' : '#64748B' }}>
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
              fetchOvertimeRequests();
            }}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#051D5C" style={{ marginTop: 24 }} />
        ) : filteredList.length === 0 ? (
          <View style={{ backgroundColor: '#FFFFFF', padding: 24, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Feather name="inbox" size={22} color="#6D83BA" style={{ marginBottom: 8 }} />
            <Text style={{ fontSize: 12, color: '#64748B' }}>Tidak ada data pengajuan lembur.</Text>
          </View>
        ) : (
          filteredList.map((item: any, idx: number) => {
            const isPending = item.status === 'PENDING';
            const isApproved = item.status === 'APPROVED';
            const isOwnRequest = String(item.user_id) === String(user?.id || user?.user_id);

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
                  borderLeftColor: isApproved ? '#051D5C' : isPending ? '#F2B705' : '#DC2626',
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#051D5C' }}>
                      {item.applicant_name || 'Karyawan'}
                    </Text>
                    <Text style={{ fontSize: 11, color: '#64748B', fontVariant: ['tabular-nums'], marginTop: 2 }}>
                      NIP: {item.applicant_nip || '-'}
                    </Text>
                  </View>

                  <View
                    style={{
                      backgroundColor: isApproved
                        ? 'rgba(5, 29, 92, 0.08)'
                        : isPending
                        ? 'rgba(242, 183, 5, 0.18)'
                        : '#FEF2F2',
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: '800',
                        color: isApproved ? '#051D5C' : isPending ? '#92400E' : '#DC2626',
                      }}
                    >
                      {item.status_display || item.status}
                    </Text>
                  </View>
                </View>

                <View style={{ backgroundColor: '#F8FAFC', padding: 10, borderRadius: 6, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Feather name="calendar" size={12} color="#6D83BA" />
                    <Text style={{ fontSize: 12, color: '#3F3F46', fontVariant: ['tabular-nums'] }}>
                      <Text style={{ fontWeight: '700', color: '#051D5C' }}>{item.date || '-'}</Text>
                      {'  •  '}
                      Durasi: <Text style={{ fontWeight: '700', color: '#051D5C' }}>{item.hours} Jam</Text>
                    </Text>
                  </View>
                  <Text style={{ fontSize: 12, color: '#09090B', lineHeight: 17, marginTop: 2 }}>
                    {item.reason || 'Tidak ada keterangan.'}
                  </Text>
                </View>

                {isPending && (
                  isOwnRequest ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Feather name="lock" size={12} color="#64748B" />
                      <Text style={{ fontSize: 11, color: '#64748B', fontStyle: 'italic' }}>
                        Pengajuan milik sendiri tidak dapat disetujui secara mandiri.
                      </Text>
                    </View>
                  ) : (
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <TouchableOpacity
                        style={{
                          flex: 1,
                          backgroundColor: '#051D5C',
                          paddingVertical: 10,
                          borderRadius: 6,
                          alignItems: 'center',
                          flexDirection: 'row',
                          justifyContent: 'center',
                          gap: 6,
                        }}
                        onPress={() => handleAction(item.id, 'APPROVED')}
                        disabled={submittingAction}
                      >
                        <Feather name="check" size={14} color="#F2B705" />
                        <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Setujui</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{
                          flex: 1,
                          backgroundColor: '#FFFFFF',
                          borderWidth: 1,
                          borderColor: '#DC2626',
                          paddingVertical: 10,
                          borderRadius: 6,
                          alignItems: 'center',
                          flexDirection: 'row',
                          justifyContent: 'center',
                          gap: 6,
                        }}
                        onPress={() => openRejectModal(item.id)}
                        disabled={submittingAction}
                      >
                        <Feather name="x" size={14} color="#DC2626" />
                        <Text style={{ color: '#DC2626', fontWeight: '700', fontSize: 12 }}>Tolak</Text>
                      </TouchableOpacity>
                    </View>
                  )
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* MODAL ALASAN PENOLAKAN WAJIB */}
      <Modal visible={rejectModalVisible} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(5, 29, 92, 0.65)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 10, padding: 18, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: '#051D5C', marginBottom: 4 }}>
              Tolak Pengajuan Lembur
            </Text>
            <Text style={{ fontSize: 12, color: '#64748B', marginBottom: 12 }}>
              Alasan penolakan wajib diisi agar tercatat pada riwayat teknisi.
            </Text>

            <TextInput
              style={{
                backgroundColor: '#F8FAFC',
                borderWidth: 1,
                borderColor: '#CBD5E1',
                borderRadius: 6,
                padding: 10,
                minHeight: 84,
                textAlignVertical: 'top',
                fontSize: 13,
                color: '#09090B',
                marginBottom: 14,
              }}
              placeholder="Tuliskan alasan penolakan..."
              placeholderTextColor="#94A3B8"
              multiline
              value={rejectionReason}
              onChangeText={setRejectionReason}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={{ flex: 1, paddingVertical: 10, borderRadius: 6, borderWidth: 1, borderColor: '#CBD5E1', alignItems: 'center' }}
                onPress={() => setRejectModalVisible(false)}
                disabled={submittingAction}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B' }}>Batal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 6,
                  backgroundColor: rejectionReason.trim() ? '#DC2626' : '#FCA5A5',
                  alignItems: 'center',
                }}
                onPress={() => selectedOvertimeId && handleAction(selectedOvertimeId, 'REJECTED', rejectionReason)}
                disabled={!rejectionReason.trim() || submittingAction}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>
                  {submittingAction ? 'Memproses...' : 'Konfirmasi Tolak'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}