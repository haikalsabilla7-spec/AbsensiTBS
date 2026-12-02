import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';

export default function DashboardTeknisi(props: any) {
  const user = props.user || props.route?.params?.user;
  const navigation = props.navigation;

  const [loading, setLoading] = useState<boolean>(true);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [myProgressList, setMyProgressList] = useState<any[]>([]);
  const [currentHour, setCurrentHour] = useState<number>(new Date().getHours());

  const fetchTeknisiData = async () => {
    const BASE_URL = 'http://127.0.0.1:8000';

    try {
      const userId = user?.id || user?.user_id;
      if (!userId) return;

      const resAbsen = await fetch(`${BASE_URL}/api/attendance/list/?user_id=${userId}`);
      const dataAbsen = await resAbsen.json();
      if (Array.isArray(dataAbsen)) {
        const todayStr = new Date().toLocaleDateString('en-CA');
        const matchToday = dataAbsen.find((a: any) => a.date === todayStr);
        setTodayAttendance(matchToday || null);
      }

      const resProgres = await fetch(`${BASE_URL}/api/work-progress/list/?user_id=${userId}`);
      const dataProgres = await resProgres.json();
      if (Array.isArray(dataProgres)) {
        setMyProgressList(dataProgres.slice(0, 3));
      }
    } catch (e) {
      console.error('Error fetching teknisi data:', e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTeknisiData();
    }, [user?.id, user?.user_id])
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHour(new Date().getHours());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const isCheckedIn = !!todayAttendance?.check_in_time && todayAttendance?.check_in_time !== '-';
  const isCheckedOut = !!todayAttendance?.check_out_time && todayAttendance?.check_out_time !== '-';

  const WORK_END_HOUR = 17;
  const isTimeToGoHome = currentHour >= WORK_END_HOUR;

  const renderAttendanceReminder = () => {
    if (loading) return null;

    if (!isCheckedIn) {
      return (
        <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderLeftWidth: 3.5, borderLeftColor: '#F2B705', borderRadius: 8, padding: 12, marginBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 30, height: 30, borderRadius: 6, backgroundColor: 'rgba(242, 183, 5, 0.14)', justifyContent: 'center', alignItems: 'center' }}>
            <Feather name="clock" size={16} color="#B45309" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C' }}>Pengingat Presensi Datang</Text>
            <Text style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>Belum tercatat hari ini. Ambil swafoto & kunci GPS.</Text>
          </View>
        </View>
      );
    }

    if (isCheckedIn && !isCheckedOut) {
      if (isTimeToGoHome) {
        return (
          <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderLeftWidth: 3.5, borderLeftColor: '#F2B705', borderRadius: 8, padding: 12, marginBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 30, height: 30, borderRadius: 6, backgroundColor: 'rgba(242, 183, 5, 0.16)', justifyContent: 'center', alignItems: 'center' }}>
              <Feather name="bell" size={16} color="#B45309" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C' }}>Waktunya Absen Pulang</Text>
              <Text style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>Jam kerja telah selesai. Segera lakukan presensi pulang.</Text>
            </View>
          </View>
        );
      } else {
        return (
          <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderLeftWidth: 3.5, borderLeftColor: '#051D5C', borderRadius: 8, padding: 12, marginBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 30, height: 30, borderRadius: 6, backgroundColor: 'rgba(5, 29, 92, 0.08)', justifyContent: 'center', alignItems: 'center' }}>
              <Feather name="check-circle" size={16} color="#051D5C" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C' }}>Presensi Datang Tercatat</Text>
              <Text style={{ fontSize: 11, color: '#64748B', fontVariant: ['tabular-nums'], marginTop: 1 }}>
                Jam Masuk: {todayAttendance?.check_in_time} WITA. Selamat bekerja.
              </Text>
            </View>
          </View>
        );
      }
    }

    if (isCheckedOut) {
      return (
        <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderLeftWidth: 3.5, borderLeftColor: '#6D83BA', borderRadius: 8, padding: 12, marginBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 30, height: 30, borderRadius: 6, backgroundColor: 'rgba(109, 131, 186, 0.14)', justifyContent: 'center', alignItems: 'center' }}>
            <Feather name="award" size={16} color="#051D5C" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C' }}>Presensi Hari Ini Lengkap</Text>
            <Text style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>Terima kasih atas kontribusi Anda hari ini.</Text>
          </View>
        </View>
      );
    }

    return null;
  };

  return (
    <View style={{ padding: 16 }}>
      {/* BANNER PENGINGAT */}
      {renderAttendanceReminder()}

      {/* 2 KARTU UTAMA - IKON BERWARNA SESUAI PALET */}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: '#FFFFFF',
            borderRadius: 8,
            paddingVertical: 14,
            paddingHorizontal: 12,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}
          onPress={() => navigation.navigate('AttendanceScreen', { user })}
          activeOpacity={0.7}
        >
          <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: 'rgba(5, 29, 92, 0.08)', justifyContent: 'center', alignItems: 'center' }}>
            <Feather name="camera" size={17} color="#051D5C" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#051D5C' }} numberOfLines={1}>
              {!isCheckedIn ? 'Presensi' : !isCheckedOut ? 'Absen Pulang' : 'Presensi'}
            </Text>
            <Text style={{ fontSize: 10, color: '#64748B', marginTop: 1 }}>GPS & Swafoto</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: '#FFFFFF',
            borderRadius: 8,
            paddingVertical: 14,
            paddingHorizontal: 12,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}
          onPress={() => navigation.navigate('WorkProgressScreen', { user })}
          activeOpacity={0.7}
        >
          <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: 'rgba(109, 131, 186, 0.16)', justifyContent: 'center', alignItems: 'center' }}>
            <Feather name="file-text" size={17} color="#051D5C" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#051D5C' }} numberOfLines={1}>Lapor Progres</Text>
            <Text style={{ fontSize: 10, color: '#64748B', marginTop: 1 }}>Bukti Kerja</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* TOMBOL LEMBUR MINIMALIS */}
      <TouchableOpacity
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 8,
          paddingVertical: 12,
          paddingHorizontal: 14,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderWidth: 1,
          borderColor: '#E2E8F0',
          marginBottom: 20,
        }}
        onPress={() => navigation.navigate('OvertimeRequestScreen', { user })}
        activeOpacity={0.7}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 30, height: 30, borderRadius: 7, backgroundColor: 'rgba(242, 183, 5, 0.15)', justifyContent: 'center', alignItems: 'center' }}>
            <Feather name="watch" size={15} color="#051D5C" />
          </View>
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C' }}>Pengajuan Lembur (SPK)</Text>
        </View>
        <Feather name="chevron-right" size={16} color="#6D83BA" />
      </TouchableOpacity>

      {/* SECTION PRESENSI HARI INI */}
      <Text style={{ fontSize: 10, fontWeight: '800', color: '#64748B', letterSpacing: 0.8, marginBottom: 8, textTransform: 'uppercase' }}>
        Presensi Hari Ini
      </Text>
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 8, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 30, height: 30, borderRadius: 7, backgroundColor: 'rgba(5, 29, 92, 0.06)', justifyContent: 'center', alignItems: 'center' }}>
            <Feather name="calendar" size={15} color="#051D5C" />
          </View>
          <View>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C', fontVariant: ['tabular-nums'] }}>
              {new Date().toLocaleDateString('en-CA')}
            </Text>
            <Text style={{ fontSize: 11, color: '#64748B', fontVariant: ['tabular-nums'], marginTop: 1 }}>
              Masuk: {todayAttendance?.check_in_time || '-'}  •  Keluar: {todayAttendance?.check_out_time || '-'}
            </Text>
          </View>
        </View>
        <View
          style={{
            backgroundColor: isCheckedOut ? 'rgba(5, 29, 92, 0.08)' : isCheckedIn ? 'rgba(242, 183, 5, 0.18)' : '#F2F2F2',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 4,
          }}
        >
          <Text style={{ fontSize: 9, fontWeight: '800', color: isCheckedOut ? '#051D5C' : isCheckedIn ? '#92400E' : '#64748B' }}>
            {isCheckedOut ? 'SELESAI' : isCheckedIn ? 'TERCATAT' : 'BELUM'}
          </Text>
        </View>
      </View>

      {/* SECTION PROGRES TERAKHIR */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <Text style={{ fontSize: 10, fontWeight: '800', color: '#64748B', letterSpacing: 0.8, textTransform: 'uppercase' }}>
          Progres Terakhir
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('WorkProgressListScreen', { user })}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: '#051D5C' }}>Lihat Semua →</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color="#051D5C" />
      ) : myProgressList.length === 0 ? (
        <View style={{ backgroundColor: '#FFFFFF', padding: 14, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
          <Text style={{ fontSize: 11, color: '#64748B' }}>Belum ada laporan pekerjaan.</Text>
        </View>
      ) : (
        myProgressList.map((item, idx) => (
          <View key={item.id || idx} style={{ backgroundColor: '#FFFFFF', borderRadius: 8, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#E2E8F0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#09090B' }} numberOfLines={1}>
                {item.description}
              </Text>
              <Text style={{ fontSize: 10, color: '#64748B', fontVariant: ['tabular-nums'], marginTop: 2 }}>{item.created_at}</Text>
            </View>
            <View style={{ backgroundColor: 'rgba(109, 131, 186, 0.14)', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4 }}>
              <Text style={{ fontSize: 9, fontWeight: '700', color: '#051D5C' }}>
                {item.status_display || 'IN_PROGRESS'}
              </Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}