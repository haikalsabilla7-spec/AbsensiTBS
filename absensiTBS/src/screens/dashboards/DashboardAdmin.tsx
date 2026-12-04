import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { BASE_URL } from '../../config/api';
import dashboardStyles from '../../styles/dashboardStyles';

export default function DashboardAdmin(props: any) {
  const user = props.user || props.route?.params?.user;
  const navigation = props.navigation;

  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    presentToday: 0,
    progressToday: 0,
  });

  const fetchAdminStats = async () => {
    try {
      const [resUsers, resAttendance, resProgress] = await Promise.all([
        fetch(`${BASE_URL}/api/users/`),
        fetch(`${BASE_URL}/api/attendance/list/`),
        fetch(`${BASE_URL}/api/work-progress/list/`),
      ]);

      const dataUsers = await resUsers.json();
      const dataAttendance = await resAttendance.json();
      const dataProgress = await resProgress.json();
      const todayStr = new Date().toLocaleDateString('en-CA');

      const userCount = Array.isArray(dataUsers) ? dataUsers.length : 0;
      const todayAttendCount = Array.isArray(dataAttendance)
        ? dataAttendance.filter((item: any) => String(item.date).split('T')[0] === todayStr).length
        : 0;
      const todayProgressCount = Array.isArray(dataProgress)
        ? dataProgress.filter((item: any) => String(item.created_at).startsWith(todayStr)).length
        : 0;

      setStats({
        totalUsers: userCount,
        presentToday: todayAttendCount,
        progressToday: todayProgressCount,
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
    { title: 'Karyawan', icon: 'users' as const, bgStyle: dashboardStyles.bgNavySoft, color: '#051D5C', screen: 'UserManagementScreen' },
    { title: 'Rekap Absen', icon: 'map-pin' as const, bgStyle: dashboardStyles.bgSlateSoft, color: '#051D5C', screen: 'AttendanceListScreen' },
    { title: 'Progres Field', icon: 'clipboard' as const, bgStyle: dashboardStyles.bgGoldSoft, color: '#92400E', screen: 'WorkProgressListScreen' },
  ];

  return (
    <View style={dashboardStyles.wrapper}>
      <View style={dashboardStyles.statsRow}>
        <View style={dashboardStyles.statBox}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={dashboardStyles.statValue}>{stats.totalUsers}</Text>
          )}
          <Text style={dashboardStyles.statTitle}>Karyawan</Text>
        </View>

        <View style={dashboardStyles.statBox}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={dashboardStyles.statValue}>{stats.presentToday}</Text>
          )}
          <Text style={dashboardStyles.statTitle}>Hadir Hari Ini</Text>
        </View>

        <View style={dashboardStyles.statBox}>
          {loading ? <ActivityIndicator size="small" color="#051D5C" /> : (
            <Text style={dashboardStyles.statValue}>{stats.progressToday}</Text>
          )}
          <Text style={dashboardStyles.statTitle}>Progres Hari Ini</Text>
        </View>
      </View>

      <Text style={dashboardStyles.sectionLabelSpaced}>Administrasi & Rekap</Text>

      <View style={dashboardStyles.gridContainer}>
        {adminMenus.map((m, idx) => (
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