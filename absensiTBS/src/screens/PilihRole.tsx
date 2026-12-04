import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';

export default function PilihRoleScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};
  const baseRole = String(user?.role || 'TECHNICIAN').toUpperCase();

  const availableRoles = [
    {
      key: 'TECHNICIAN',
      title: 'Teknisi Lapangan',
      subtitle: 'Presensi swafoto GPS, laporan progres kerja & SPK lembur',
      icon: 'tool' as const,
      accentStyle: styles.bgNavySoft,
      iconColor: '#051D5C',
      visible: true,
    },
    {
      key: 'TECHNICAL_MANAGER',
      title: 'Manager Teknisi',
      subtitle: 'Validasi pengajuan lembur & monitoring progres tim',
      icon: 'check-square' as const,
      accentStyle: styles.bgGoldSoft,
      iconColor: '#92400E',
      visible: baseRole.includes('MANAGER') || baseRole.includes('ADMIN'),
    },
    {
      key: 'HR_ADMIN',
      title: 'Admin HR / Supervisor',
      subtitle: 'Kelola data karyawan, audit log presensi & rekapitulasi',
      icon: 'users' as const,
      accentStyle: styles.bgSlateSoft,
      iconColor: '#051D5C',
      visible: baseRole.includes('ADMIN'),
    },
  ].filter((item) => item.visible);

  const handleSelectRole = async (selectedRole: string) => {
    await AsyncStorage.setItem('active_role', selectedRole);
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'HomeScreen',
          params: { user, activeRole: selectedRole },
        },
      ],
    });
  };

  const handleLogout = async () => {
    await AsyncStorage.multiRemove(['user_session', 'active_role']);
    navigation.reset({
      index: 0,
      routes: [{ name: 'LoginScreen' }],
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerSection}>
          <Text style={styles.authLabel}>Sesi Terautentikasi</Text>
          <Text style={styles.title}>Pilih Modalitas Peran</Text>
          <Text style={styles.subtitle}>
            Halo,{' '}
            <Text style={styles.userNameBold}>
              {user?.first_name || user?.username || 'Pengguna'}
            </Text>{' '}
            (NIP: {user?.nip || '-'}). Pilih peran operasional untuk sesi ini.
          </Text>
        </View>

        <View style={styles.roleList}>
          {availableRoles.map((roleItem) => (
            <TouchableOpacity
              key={roleItem.key}
              style={styles.roleCard}
              onPress={() => handleSelectRole(roleItem.key)}
              activeOpacity={0.75}
            >
              <View style={[styles.iconBox, roleItem.accentStyle]}>
                <Feather
                  name={roleItem.icon}
                  size={19}
                  color={roleItem.iconColor}
                />
              </View>

              <View style={styles.roleInfo}>
                <Text style={styles.roleTitle}>{roleItem.title}</Text>
                <Text style={styles.roleSubtitle}>{roleItem.subtitle}</Text>
              </View>

              <Feather name="chevron-right" size={18} color="#6D83BA" />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.75}
        >
          <Feather name="log-out" size={15} color="#09090B" />
          <Text style={styles.logoutBtnText}>Ganti Akun / Keluar</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  headerSection: {
    marginBottom: 20,
  },
  authLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6D83BA',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#051D5C',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  userNameBold: {
    fontWeight: '700',
    color: '#09090B',
  },
  roleList: {
    gap: 12,
    marginBottom: 24,
  },
  roleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bgNavySoft: {
    backgroundColor: 'rgba(5, 29, 92, 0.08)',
  },
  bgGoldSoft: {
    backgroundColor: 'rgba(242, 183, 5, 0.18)',
  },
  bgSlateSoft: {
    backgroundColor: 'rgba(109, 131, 186, 0.18)',
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#051D5C',
    marginBottom: 2,
  },
  roleSubtitle: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
  },
  logoutBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  logoutBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#09090B',
  },
});