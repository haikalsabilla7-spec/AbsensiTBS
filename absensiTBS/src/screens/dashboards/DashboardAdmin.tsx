import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';

export default function DashboardAdmin(props: any) {
  const user = props.user || props.route?.params?.user;
  const navigation = props.navigation;

  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    presentToday: 0,
    pendingOvertime: 0,
  });

  const fetchAdminStats = async () => {
    const BASE_URL = 'http://127.0.0.1:8000';

    try {
      const resUsers = await fetch(`${BASE_URL}/api/users/`);
      const dataUsers = await resUsers.json();
      const userCount = Array.isArray(dataUsers) ? dataUsers.length : 0;

      const resAttendance = await fetch(`${BASE_URL}/api/attendance/list/`);
      const dataAttendance = await resAttendance.json();
      const todayStr = new Date().toLocaleDateString('en-CA');
      const todayCount = Array.isArray(dataAttendance)
        ? dataAttendance.filter((item: any) => String(item.date).split('T')[0] === todayStr).length
        : 0;

      const resOvertime = await fetch(`${BASE_URL}/api/overtime/list/`);
      const dataOvertime = await resOvertime.json();
      const pendingCount = Array.isArray(dataOvertime)
        ? dataOvertime.filter((item: any) => item.status === 'PENDING').length
        : 0;

      setStats({
        totalUsers: userCount,
        presentToday: todayCount,
        pendingOvertime: pendingCount,
      });
    } catch (e) {
      console.error('Error fetching admin stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAdminStats();
    }, [])
  );

  const adminMenus = [
    { title: 'Karyawan', icon: 'users' as const, bg: 'rgba(5, 29, 92, 0.08)', color: '#051D5C', screen: 'UserManagementScreen' },
    { title: 'Rekap Absen', icon: 'map-pin' as const, bg: 'rgba(109, 131, 186, 0.16)', color: '#051D5C', screen: 'AttendanceListScreen' },
    { title: 'Progres Field', icon: 'clipboard' as const, bg: 'rgba(5, 29, 92, 0.08)', color: '#051D5C', screen: 'WorkProgressListScreen' },
    { title: 'Approval Lembur', icon: 'clock' as const, bg: 'rgba(242, 183, 5, 0.18)', color: '#92400E', screen: 'OvertimeApprovalScreen' },
  ];

  return (
    <View style={{ padding: 16 }}>
      {/* STATISTIK RINGKASAN */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 8, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#051D5C', fontVariant: ['tabular-nums'] }}>{stats.totalUsers}</Text>
          )}
          <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 2 }}>Karyawan</Text>
        </View>

        <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 8, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#051D5C', fontVariant: ['tabular-nums'] }}>{stats.presentToday}</Text>
          )}
          <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 2 }}>Hadir Hari Ini</Text>
        </View>

        <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 8, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={{ fontSize: 18, fontWeight: '800', color: stats.pendingOvertime > 0 ? '#B45309' : '#051D5C', fontVariant: ['tabular-nums'] }}>
              {stats.pendingOvertime}
            </Text>
          )}
          <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 2 }}>Pending Lembur</Text>
        </View>
      </View>

      {/* MENU UTAMA OPERASIONAL */}
      <Text style={{ fontSize: 10, fontWeight: '800', color: '#64748B', letterSpacing: 0.8, marginBottom: 10, textTransform: 'uppercase' }}>
        Menu Operasional
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {adminMenus.map((m, idx) => (
          <TouchableOpacity
            key={idx}
            style={{
              width: '48%',
              backgroundColor: '#FFFFFF',
              borderRadius: 8,
              padding: 12,
              borderWidth: 1,
              borderColor: '#E2E8F0',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
            onPress={() => navigation.navigate(m.screen, { user })}
            activeOpacity={0.7}
          >
            <View style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: m.bg, justifyContent: 'center', alignItems: 'center' }}>
              <Feather name={m.icon} size={16} color={m.color} />
            </View>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C', flex: 1 }} numberOfLines={1}>
              {m.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}