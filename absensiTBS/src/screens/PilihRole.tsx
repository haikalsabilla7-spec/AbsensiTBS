import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';

export default function PilihRoleScreen({ route, navigation }: any) {
  const user = route?.params?.user || {};
  const baseRole = String(user?.role || 'TECHNICIAN').toUpperCase();

  // Daftar peran yang dapat diakses sesuai hierarki akun
  const availableRoles = [
    {
      key: 'TECHNICIAN',
      title: 'Teknisi Lapangan',
      subtitle: 'Presensi swafoto GPS, laporan progres kerja & SPK lembur',
      icon: 'tool' as const,
      accentBg: 'rgba(5, 29, 92, 0.08)',
      iconColor: '#051D5C',
      visible: true,
    },
    {
      key: 'TECHNICAL_MANAGER',
      title: 'Manager Teknisi',
      subtitle: 'Validasi pengajuan lembur & monitoring progres tim',
      icon: 'check-square' as const,
      accentBg: 'rgba(242, 183, 5, 0.18)',
      iconColor: '#92400E',
      visible: baseRole.includes('MANAGER') || baseRole.includes('ADMIN'),
    },
    {
      key: 'HR_ADMIN',
      title: 'Admin HR / Supervisor',
      subtitle: 'Kelola data karyawan, audit log presensi & rekapitulasi',
      icon: 'users' as const,
      accentBg: 'rgba(109, 131, 186, 0.18)',
      iconColor: '#051D5C',
      visible: baseRole.includes('ADMIN'),
    },
  ].filter((item) => item.visible);

  const handleSelectRole = (selectedRole: string) => {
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
    await AsyncStorage.removeItem('user_session');
    navigation.reset({
      index: 0,
      routes: [{ name: 'LoginScreen' }],
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F2F2F2' }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 20,
          paddingVertical: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER IDENTITAS */}
        <View style={{ marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '800',
              color: '#6D83BA',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              marginBottom: 4,
            }}
          >
            Sesi Terautentikasi
          </Text>
          <Text
            style={{
              fontSize: 20,
              fontWeight: '800',
              color: '#051D5C',
            }}
          >
            Pilih Modalitas Peran
          </Text>
          <Text style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
            Halo,{' '}
            <Text style={{ fontWeight: '700', color: '#09090B' }}>
              {user?.first_name || user?.username || 'Pengguna'}
            </Text>{' '}
            (NIP: {user?.nip || '-'}). Pilih peran operasional untuk sesi ini.
          </Text>
        </View>

        {/* DAFTAR KARTU PERAN */}
        <View style={{ gap: 12, marginBottom: 24 }}>
          {availableRoles.map((roleItem) => (
            <TouchableOpacity
              key={roleItem.key}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 10,
                padding: 16,
                borderWidth: 1,
                borderColor: '#E2E8F0',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
              }}
              onPress={() => handleSelectRole(roleItem.key)}
              activeOpacity={0.75}
            >
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 8,
                  backgroundColor: roleItem.accentBg,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Feather
                  name={roleItem.icon}
                  size={19}
                  color={roleItem.iconColor}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: '#051D5C',
                    marginBottom: 2,
                  }}
                >
                  {roleItem.title}
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    color: '#64748B',
                    lineHeight: 16,
                  }}
                >
                  {roleItem.subtitle}
                </Text>
              </View>

              <Feather name="chevron-right" size={18} color="#6D83BA" />
            </TouchableOpacity>
          ))}
        </View>

        {/* TOMBOL KELUAR AKUN */}
        <TouchableOpacity
          style={{
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: '#CBD5E1',
            borderRadius: 8,
            paddingVertical: 12,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 8,
          }}
          onPress={handleLogout}
          activeOpacity={0.75}
        >
          <Feather name="log-out" size={15} color="#09090B" />
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#09090B' }}>
            Ganti Akun / Keluar
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}