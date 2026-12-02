import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  Platform,
  SafeAreaView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function UserManagementScreen({ navigation }: any) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nip, setNip] = useState('');
  const [firstName, setFirstName] = useState('');
  const [role, setRole] = useState<'TECHNICIAN' | 'TECHNICAL_MANAGER' | 'HR_ADMIN'>('TECHNICIAN');

  const BASE_URL = 'http://127.0.0.1:8000';

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/users/`);
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setUsers(data);
      }
    } catch {
      Alert.alert('Error', 'Gagal memuat daftar karyawan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async () => {
    if (!username.trim() || !password.trim() || !nip.trim()) {
      Alert.alert('Validasi', 'Username, Password, dan NIP wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/api/users/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password: password,
          nip: nip.trim(),
          first_name: firstName.trim(),
          role: role,
        }),
      });

      const resJson = await res.json();
      if (res.ok) {
        Alert.alert('Berhasil', 'Akun karyawan baru berhasil ditambahkan.');
        setModalVisible(false);
        setUsername('');
        setPassword('');
        setNip('');
        setFirstName('');
        fetchUsers();
      } else {
        Alert.alert('Gagal', resJson.error || 'Gagal menambahkan karyawan.');
      }
    } catch {
      Alert.alert('Error', 'Tidak dapat terhubung ke server.');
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
          justifyContent: 'space-between',
          backgroundColor: '#FFFFFF',
          paddingHorizontal: 16,
          paddingTop: Platform.OS === 'ios' ? 10 : 16,
          paddingBottom: 14,
          borderBottomWidth: 1,
          borderBottomColor: '#E2E8F0',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => navigation?.goBack()}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 14 }}
          >
            <Feather name="arrow-left" size={18} color="#051D5C" />
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#051D5C' }}>Kembali</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#09090B' }}>
            Data Karyawan
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={{
            backgroundColor: '#051D5C',
            paddingHorizontal: 10,
            paddingVertical: 7,
            borderRadius: 6,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <Feather name="user-plus" size={14} color="#F2B705" />
          <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>Tambah</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color="#051D5C" style={{ marginTop: 24 }} />
        ) : (
          users.map((u, idx) => (
            <View
              key={u.id || idx}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 8,
                padding: 14,
                marginBottom: 10,
                borderWidth: 1,
                borderColor: '#E2E8F0',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#051D5C' }}>
                  {u.first_name || u.username}
                </Text>
                <Text style={{ fontSize: 11, color: '#64748B', fontVariant: ['tabular-nums'], marginTop: 2 }}>
                  NIP: {u.nip || '-'}  •  @{u.username}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor: 'rgba(109, 131, 186, 0.16)',
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 4,
                }}
              >
                <Text style={{ fontSize: 9, fontWeight: '800', color: '#051D5C' }}>
                  {u.role_display || u.role}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* MODAL TAMBAH USER BARU */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(5, 29, 92, 0.6)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 10, padding: 18, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: '#051D5C', marginBottom: 14 }}>
              Tambah Akun Karyawan
            </Text>

            <TextInput
              style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, fontSize: 13, marginBottom: 10 }}
              placeholder="Nama Lengkap"
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, fontSize: 13, fontVariant: ['tabular-nums'], marginBottom: 10 }}
              placeholder="NIP / NIK Karyawan"
              value={nip}
              onChangeText={setNip}
            />
            <TextInput
              style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, fontSize: 13, marginBottom: 10 }}
              placeholder="Username Login"
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
            />
            <TextInput
              style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 10, fontSize: 13, marginBottom: 12 }}
              placeholder="Kata Sandi Awal"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <Text style={{ fontSize: 11, fontWeight: '700', color: '#051D5C', marginBottom: 6 }}>Peran Utama</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 16 }}>
              {(['TECHNICIAN', 'TECHNICAL_MANAGER', 'HR_ADMIN'] as const).map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setRole(r)}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    borderRadius: 6,
                    borderWidth: 1,
                    borderColor: role === r ? '#051D5C' : '#CBD5E1',
                    backgroundColor: role === r ? 'rgba(5, 29, 92, 0.08)' : '#FFFFFF',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 9, fontWeight: '800', color: role === r ? '#051D5C' : '#64748B' }}>
                    {r === 'TECHNICIAN' ? 'TEKNISI' : r === 'TECHNICAL_MANAGER' ? 'MANAGER' : 'ADMIN HR'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={{ flex: 1, paddingVertical: 11, borderRadius: 6, borderWidth: 1, borderColor: '#CBD5E1', alignItems: 'center' }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B' }}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreateUser}
                disabled={submitting}
                style={{ flex: 1, paddingVertical: 11, borderRadius: 6, backgroundColor: '#051D5C', alignItems: 'center' }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>
                  {submitting ? 'Menyimpan...' : 'Simpan Akun'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}