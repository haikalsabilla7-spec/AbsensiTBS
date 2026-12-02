import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';

export default function DashboardManager(props: any) {
  const user = props.user || props.route?.params?.user;
  const navigation = props.navigation;

  const [loading, setLoading] = useState<boolean>(true);
  const [pendingOvertime, setPendingOvertime] = useState<number>(0);
  const [totalProgress, setTotalProgress] = useState<number>(0);

  const fetchManagerStats = async () => {
    const BASE_URL = 'http://127.0.0.1:8000';

    try {
      const resOvertime = await fetch(`${BASE_URL}/api/overtime/list/`);
      const dataOvertime = await resOvertime.json();
      const pendingCount = Array.isArray(dataOvertime)
        ? dataOvertime.filter((item: any) => item.status === 'PENDING').length
        : 0;

      const resProgress = await fetch(`${BASE_URL}/api/work-progress/list/`);
      const dataProgress = await resProgress.json();
      const progressCount = Array.isArray(dataProgress) ? dataProgress.length : 0;

      setPendingOvertime(pendingCount);
      setTotalProgress(progressCount);
    } catch (e) {
      console.error('Error fetching manager stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchManagerStats();
    }, [])
  );

  const managerMenus = [
    { title: 'Approval Lembur', icon: 'check-square' as const, bg: 'rgba(242, 183, 5, 0.18)', color: '#92400E', screen: 'OvertimeApprovalScreen' },
    { title: 'Monitoring Progres', icon: 'clipboard' as const, bg: 'rgba(5, 29, 92, 0.08)', color: '#051D5C', screen: 'WorkProgressListScreen' },
    { title: 'Rekap Absensi', icon: 'map-pin' as const, bg: 'rgba(109, 131, 186, 0.16)', color: '#051D5C', screen: 'AttendanceListScreen' },
  ];

  return (
    <View style={{ padding: 16 }}>
      {/* RINGKASAN STATISTIK MANAGER */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 8, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={{ fontSize: 18, fontWeight: '800', color: pendingOvertime > 0 ? '#B45309' : '#051D5C', fontVariant: ['tabular-nums'] }}>
              {pendingOvertime}
            </Text>
          )}
          <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 2 }}>Pending Lembur</Text>
        </View>

        <View style={{ flex: 1, backgroundColor: '#FFFFFF', borderRadius: 8, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#051D5C', fontVariant: ['tabular-nums'] }}>{totalProgress}</Text>
          )}
          <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 2 }}>Total Laporan</Text>
        </View>
      </View>

      {/* MENU UTAMA OPERASIONAL MANAGER */}
      <Text style={{ fontSize: 10, fontWeight: '800', color: '#64748B', letterSpacing: 0.8, marginBottom: 10, textTransform: 'uppercase' }}>
        Pengawasan & Validasi
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {managerMenus.map((m, idx) => (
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