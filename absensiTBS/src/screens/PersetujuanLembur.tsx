import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
  TextInput,
  Modal,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BASE_URL } from '../config/api';
import styles from '../styles/persetujuanLemburStyles';

export default function OvertimeApprovalScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [overtimeList, setOvertimeList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');

  const [rejectModalVisible, setRejectModalVisible] = useState<boolean>(false);
  const [selectedOvertimeId, setSelectedOvertimeId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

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
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          style={styles.backBtn}
          activeOpacity={0.6}
        >
          <Feather name="arrow-left" size={18} color="#051D5C" />
          <Text style={styles.backBtnText}>Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Persetujuan Lembur (SPK)</Text>
      </View>

      <View style={styles.filterSection}>
        <View style={styles.searchBox}>
          <Feather name="search" size={15} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari nama teknisi, NIP, atau alasan..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.tabRow}>
          {filterTabs.map((tab) => {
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
              fetchOvertimeRequests();
            }}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#051D5C" style={styles.loader} />
        ) : filteredList.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="inbox" size={22} color="#6D83BA" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>Tidak ada data pengajuan lembur.</Text>
          </View>
        ) : (
          filteredList.map((item: any, idx: number) => {
            const isPending = item.status === 'PENDING';
            const isApproved = item.status === 'APPROVED';
            const isOwnRequest = String(item.user_id) === String(user?.id || user?.user_id);
            const hasCheckedOut = item.has_checked_out !== false;

            return (
              <View
                key={item.id || idx}
                style={[
                  styles.card,
                  isApproved
                    ? styles.cardApproved
                    : isPending
                    ? styles.cardPending
                    : styles.cardRejected,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.applicantInfo}>
                    <Text style={styles.applicantName}>
                      {item.applicant_name || 'Karyawan'}
                    </Text>
                    <Text style={styles.applicantNip}>
                      NIP: {item.applicant_nip || '-'}
                    </Text>
                  </View>

                  <View
                    style={
                      isApproved
                        ? styles.statusBadgeApproved
                        : isPending
                        ? styles.statusBadgePending
                        : styles.statusBadgeRejected
                    }
                  >
                    <Text
                      style={
                        isApproved
                          ? styles.textApproved
                          : isPending
                          ? styles.textPending
                          : styles.textRejected
                      }
                    >
                      {item.status_display || item.status}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailBox}>
                  <View style={styles.dateRow}>
                    <Feather name="calendar" size={12} color="#6D83BA" />
                    <Text style={styles.dateText}>
                      <Text style={styles.boldNavy}>{item.date || '-'}</Text>
                      {'  •  '}
                      Durasi: <Text style={styles.boldNavy}>{item.hours} Jam</Text>
                    </Text>
                  </View>
                  <Text style={styles.reasonText}>
                    {item.reason || 'Tidak ada keterangan.'}
                  </Text>
                </View>

                {isPending && !hasCheckedOut && (
                  <View style={styles.warningNote}>
                    <Feather name="alert-circle" size={12} color="#B45309" />
                    <Text style={styles.warningNoteText}>
                      Menunggu teknisi melakukan Absen Pulang sebelum dapat disetujui.
                    </Text>
                  </View>
                )}

                {isPending && (
                  isOwnRequest ? (
                    <View style={styles.lockNote}>
                      <Feather name="lock" size={12} color="#64748B" />
                      <Text style={styles.lockNoteText}>
                        Pengajuan milik sendiri tidak dapat disetujui secara mandiri.
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.buttonRow}>
                      <TouchableOpacity
                        style={[
                          styles.btnApprove,
                          !hasCheckedOut && styles.btnApproveDisabled,
                        ]}
                        onPress={() => handleAction(item.id, 'APPROVED')}
                        disabled={submittingAction || !hasCheckedOut}
                      >
                        <Feather name="check" size={14} color="#F2B705" />
                        <Text style={styles.btnText}>Setujui</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.btnReject}
                        onPress={() => openRejectModal(item.id)}
                        disabled={submittingAction}
                      >
                        <Feather name="x" size={14} color="#DC2626" />
                        <Text style={styles.btnRejectText}>Tolak</Text>
                      </TouchableOpacity>
                    </View>
                  )
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={rejectModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Tolak Pengajuan Lembur</Text>
            <Text style={styles.modalSubtitle}>
              Alasan penolakan wajib diisi agar tercatat pada riwayat teknisi.
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Tuliskan alasan penolakan..."
              placeholderTextColor="#94A3B8"
              multiline
              value={rejectionReason}
              onChangeText={setRejectionReason}
            />

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setRejectModalVisible(false)}
                disabled={submittingAction}
              >
                <Text style={styles.modalCancelText}>Batal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalConfirmBtn,
                  !rejectionReason.trim() && styles.modalConfirmBtnDisabled,
                ]}
                onPress={() =>
                  selectedOvertimeId &&
                  handleAction(selectedOvertimeId, 'REJECTED', rejectionReason)
                }
                disabled={!rejectionReason.trim() || submittingAction}
              >
                <Text style={styles.btnText}>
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