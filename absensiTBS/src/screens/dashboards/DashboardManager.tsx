import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { BASE_URL } from '../../config/api';
import dashboardStyles from '../../styles/dashboardStyles';

export default function DashboardManager(props: any) {
  const user = props.user || props.route?.params?.user;
  const navigation = props.navigation;

  const [loading, setLoading] = useState<boolean>(true);
  const [pendingOvertime, setPendingOvertime] = useState<number>(0);
  const [totalProgress, setTotalProgress] = useState<number>(0);

  const fetchManagerStats = async () => {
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
    { title: 'Approval Lembur', icon: 'check-square' as const, bgStyle: dashboardStyles.bgGoldSoft, color: '#92400E', screen: 'OvertimeApprovalScreen' },
    { title: 'Monitoring Progres', icon: 'clipboard' as const, bgStyle: dashboardStyles.bgNavySoft, color: '#051D5C', screen: 'WorkProgressListScreen' },
    { title: 'Rekap Absensi', icon: 'map-pin' as const, bgStyle: dashboardStyles.bgSlateSoft, color: '#051D5C', screen: 'AttendanceListScreen' },
  ];

  return (
    <View style={dashboardStyles.wrapper}>
      <View style={dashboardStyles.statsRow}>
        <View style={dashboardStyles.statBox}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={[dashboardStyles.statValue, pendingOvertime > 0 && dashboardStyles.statValueAlert]}>
              {pendingOvertime}
            </Text>
          )}
          <Text style={dashboardStyles.statTitle}>Pending Lembur</Text>
        </View>

        <View style={dashboardStyles.statBox}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={dashboardStyles.statValue}>{totalProgress}</Text>
          )}
          <Text style={dashboardStyles.statTitle}>Total Laporan</Text>
        </View>
      </View>

      <Text style={dashboardStyles.sectionLabelSpaced}>Pengawasan & Validasi</Text>

      <View style={dashboardStyles.gridContainer}>
        {managerMenus.map((m, idx) => (
          <TouchableOpacity
            key={idx}
            style={dashboardStyles.gridItem}
            onPress={() => navigation.navigate(m.screen, { user })}
            activeOpacity={0.7}
          >
            <View style={[dashboardStyles.gridIconBox, m.bgStyle]}>
              <Feather name={m.icon} size={16} color={m.color} />
            </View>
            <Text style={dashboardStyles.gridLabel} numberOfLines={1}>
              {m.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}