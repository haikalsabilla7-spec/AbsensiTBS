import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  SafeAreaView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function OvertimeRequestScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};
  const todayDefault = new Date().toLocaleDateString('en-CA');

  const [dateStr, setDateStr] = useState<string>(todayDefault);
  const [startTime, setStartTime] = useState<string>('17:00');
  const [endTime, setEndTime] = useState<string>('20:00');
  const [reason, setReason] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [myOvertimes, setMyOvertimes] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);

  const BASE_URL = 'http://127.0.0.1:8000';

  const fetchMyOvertimes = async () => {
    try {
      const userId = user?.id || user?.user_id;
      const res = await fetch(`${BASE_URL}/api/overtime/list/`);
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setMyOvertimes(data.filter((item: any) => String(item.user_id) === String(userId)));
      }
    } catch (e) {
      console.error('Error fetch overtime:', e);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchMyOvertimes();
  }, []);

  const handleSubmit = async () => {
    if (!dateStr.trim() || !startTime.trim() || !endTime.trim() || !reason.trim()) {
      Alert.alert('Validasi', 'Seluruh kolom pengajuan lembur wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/api/overtime/request/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id || user?.user_id,
          date: dateStr.trim(),
          start_time: startTime.trim(),
          end_time: endTime.trim(),
          reason: reason.trim(),
        }),
      });

      const resJson = await res.json();
      if (res.ok) {
        Alert.alert('Terkirim', resJson.message || 'Pengajuan lembur berhasil dikirim.');
        setReason('');
        fetchMyOvertimes();
      } else {
        Alert.alert('Gagal', resJson.error || 'Periksa kembali format tanggal dan jam.');
      }
    } catch {
      Alert.alert('Error Koneksi', 'Tidak dapat terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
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
          Pengajuan Lembur (SPK)
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {/* FORMULIR PENGAJUAN */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 8, padding: 16, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#051D5C', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 12 }}>
            Formulir Surat Perintah Lembur
          </Text>

          <Text style={{ fontSize: 11, fontWeight: '700', color: '#09090B', marginBottom: 5 }}>Tanggal (YYYY-MM-DD)</Text>
          <TextInput
            style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, fontSize: 13, color: '#09090B', fontVariant: ['tabular-nums'], marginBottom: 12 }}
            value={dateStr}
            onChangeText={setDateStr}
            placeholder="2026-11-12"
          />

          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#09090B', marginBottom: 5 }}>Jam Mulai (HH:MM)</Text>
              <TextInput
                style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, fontSize: 13, color: '#09090B', fontVariant: ['tabular-nums'] }}
                value={startTime}
                onChangeText={setStartTime}
                placeholder="17:00"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#09090B', marginBottom: 5 }}>Jam Selesai (HH:MM)</Text>
              <TextInput
                style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, fontSize: 13, color: '#09090B', fontVariant: ['tabular-nums'] }}
                value={endTime}
                onChangeText={setEndTime}
                placeholder="20:00"
              />
            </View>
          </View>

          <Text style={{ fontSize: 11, fontWeight: '700', color: '#09090B', marginBottom: 5 }}>Alasan & Referensi Pekerjaan</Text>
          <TextInput
            style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, minHeight: 80, textAlignVertical: 'top', fontSize: 13, color: '#09090B', marginBottom: 16 }}
            value={reason}
            onChangeText={setReason}
            multiline
            placeholder="Contoh: Penyelesaian overhaul unit excavator di Site Samarinda..."
            placeholderTextColor="#94A3B8"
          />

          <TouchableOpacity
            style={{
              backgroundColor: submitting ? '#6D83BA' : '#051D5C',
              paddingVertical: 13,
              borderRadius: 6,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 8,
            }}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Feather name="check" size={16} color="#F2B705" />
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>Kirim Pengajuan Lembur</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* RIWAYAT PENGAJUAN LEMBUR SAYA */}
        <Text style={{ fontSize: 10, fontWeight: '800', color: '#64748B', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 8 }}>
          Riwayat Pengajuan Saya
        </Text>

        {loadingHistory ? (
          <ActivityIndicator size="small" color="#051D5C" />
        ) : myOvertimes.length === 0 ? (
          <View style={{ backgroundColor: '#FFFFFF', padding: 16, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Text style={{ fontSize: 12, color: '#64748B' }}>Belum ada riwayat pengajuan lembur.</Text>
          </View>
        ) : (
          myOvertimes.map((item, idx) => {
            const isApproved = item.status === 'APPROVED';
            const isRejected = item.status === 'REJECTED';
            return (
              <View
                key={item.id || idx}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 10,
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                  borderLeftWidth: 3,
                  borderLeftColor: isApproved ? '#051D5C' : isRejected ? '#DC2626' : '#F2B705',
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C', fontVariant: ['tabular-nums'] }}>
                    {item.date}  •  {item.hours} Jam
                  </Text>
                  <View
                    style={{
                      backgroundColor: isApproved ? 'rgba(5, 29, 92, 0.08)' : isRejected ? '#FEF2F2' : 'rgba(242, 183, 5, 0.18)',
                      paddingHorizontal: 7,
                      paddingVertical: 2,
                      borderRadius: 4,
                    }}
                  >
                    <Text style={{ fontSize: 9, fontWeight: '800', color: isApproved ? '#051D5C' : isRejected ? '#DC2626' : '#92400E' }}>
                      {item.status_display || item.status}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 12, color: '#3F3F46', lineHeight: 17 }}>{item.reason}</Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}