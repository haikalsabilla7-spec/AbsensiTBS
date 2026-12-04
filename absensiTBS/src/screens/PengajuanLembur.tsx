import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BASE_URL } from '../config/api';
import styles from '../styles/pengajuanLemburStyles';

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
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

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

  const showNotice = (type: 'error' | 'success', title: string, text: string) => {
    setFeedback({ type, text });
    Alert.alert(title, text);
  };

  const validateOvertimeInput = (): string | null => {
    const cleanDate = dateStr.trim();
    const cleanStart = startTime.trim();
    const cleanEnd = endTime.trim();

    if (!cleanDate || !cleanStart || !cleanEnd || !reason.trim()) {
      return 'Seluruh kolom pengajuan lembur wajib diisi.';
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      return 'Format tanggal harus YYYY-MM-DD (contoh: 2026-12-04).';
    }

    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!timeRegex.test(cleanStart) || !timeRegex.test(cleanEnd)) {
      return 'Format jam harus HH:MM 24 jam (contoh: 17:00 dan 20:00).';
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const [y, m, d] = cleanDate.split('-').map(Number);
    const selectedDate = new Date(y, m - 1, d);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate > today) {
      return 'Tidak dapat mengajukan lembur untuk tanggal yang belum terjadi.';
    }
    if (selectedDate < yesterday) {
      return 'Pengajuan lembur susulan maksimal H-1 dari tanggal kejadian.';
    }

    const [startH, startM] = cleanStart.split(':').map(Number);
    const [endH, endM] = cleanEnd.split(':').map(Number);

    if (startH < 17) {
      return 'Jam mulai lembur minimal pukul 17:00 WITA (setelah jam kerja reguler).';
    }

    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    if (endMinutes <= startMinutes) {
      return 'Jam selesai lembur harus lebih akhir dari jam mulai.';
    }

    const durationHours = Math.max(1, Math.round((endMinutes - startMinutes) / 60));
    if (durationHours > 6) {
      return 'Durasi lembur maksimal adalah 6 jam per hari.';
    }

    return null;
  };

  const handleSubmit = async () => {
    setFeedback(null);
    const validationError = validateOvertimeInput();
    if (validationError) {
      showNotice('error', 'Validasi', validationError);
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
        showNotice('success', 'Terkirim', resJson.message || 'Pengajuan lembur berhasil dikirim.');
        setReason('');
        fetchMyOvertimes();
      } else {
        showNotice('error', 'Ditolak Sistem', resJson.error || 'Periksa kembali data pengajuan lembur.');
      }
    } catch {
      showNotice('error', 'Error Koneksi', 'Tidak dapat terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={18} color="#051D5C" />
          <Text style={styles.backBtnText}>Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pengajuan Lembur (SPK)</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.formSectionTitle}>Formulir Surat Perintah Lembur</Text>

          {feedback && (
            <View
              style={
                feedback.type === 'success' ? styles.badgeApproved : styles.badgeRejected
              }
            >
              <Text
                style={
                  feedback.type === 'success'
                    ? styles.badgeTextApproved
                    : styles.badgeTextRejected
                }
              >
                {feedback.text}
              </Text>
            </View>
          )}

          <Text style={styles.label}>Tanggal (YYYY-MM-DD — Hari Ini / Maks. H-1)</Text>
          <TextInput
            style={styles.input}
            value={dateStr}
            onChangeText={setDateStr}
            placeholder="2026-12-04"
            placeholderTextColor="#94A3B8"
          />

          <View style={styles.timeRow}>
            <View style={styles.timeCol}>
              <Text style={styles.label}>Jam Mulai (Min. 17:00)</Text>
              <TextInput
                style={styles.input}
                value={startTime}
                onChangeText={setStartTime}
                placeholder="17:00"
                placeholderTextColor="#94A3B8"
              />
            </View>
            <View style={styles.timeCol}>
              <Text style={styles.label}>Jam Selesai (Maks. 6 Jam)</Text>
              <TextInput
                style={styles.input}
                value={endTime}
                onChangeText={setEndTime}
                placeholder="20:00"
                placeholderTextColor="#94A3B8"
              />
            </View>
          </View>

          <Text style={styles.label}>Alasan & Referensi Pekerjaan</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={reason}
            onChangeText={setReason}
            multiline
            placeholder="Contoh: Penyelesaian overhaul unit excavator di Site Samarinda..."
            placeholderTextColor="#94A3B8"
          />

          <TouchableOpacity
            style={[styles.btnSubmit, submitting && styles.btnSubmitDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Feather name="check" size={16} color="#F2B705" />
                <Text style={styles.btnText}>Kirim Pengajuan Lembur</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.historyLabel}>Riwayat Pengajuan Saya</Text>

        {loadingHistory ? (
          <ActivityIndicator size="small" color="#051D5C" />
        ) : myOvertimes.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Belum ada riwayat pengajuan lembur.</Text>
          </View>
        ) : (
          myOvertimes.map((item, idx) => {
            const isApproved = item.status === 'APPROVED';
            const isRejected = item.status === 'REJECTED';
            return (
              <View
                key={item.id || idx}
                style={[
                  styles.historyCard,
                  isApproved
                    ? styles.borderApproved
                    : isRejected
                    ? styles.borderRejected
                    : styles.borderPending,
                ]}
              >
                <View style={styles.historyHeader}>
                  <Text style={styles.historyDate}>
                    {item.date}  •  {item.hours} Jam
                  </Text>
                  <View
                    style={
                      isApproved
                        ? styles.badgeApproved
                        : isRejected
                        ? styles.badgeRejected
                        : styles.badgePending
                    }
                  >
                    <Text
                      style={
                        isApproved
                          ? styles.badgeTextApproved
                          : isRejected
                          ? styles.badgeTextRejected
                          : styles.badgeTextPending
                      }
                    >
                      {item.status_display || item.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.historyReason}>{item.reason}</Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}