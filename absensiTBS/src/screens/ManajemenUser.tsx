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
  SafeAreaView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BASE_URL } from '../config/api';
import styles from '../styles/manajemenUserStyles';

export default function UserManagementScreen({ route, navigation }: any) {
  const currentUser = route?.params?.user || {};
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nip, setNip] = useState('');
  const [firstName, setFirstName] = useState('');
  const [role, setRole] = useState<'TECHNICIAN' | 'TECHNICAL_MANAGER' | 'HR_ADMIN'>('TECHNICIAN');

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
          requester_id: currentUser?.id || currentUser?.user_id,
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
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
            <Feather name="arrow-left" size={18} color="#051D5C" />
            <Text style={styles.backBtnText}>Kembali</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Data Karyawan</Text>
        </View>

        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.addBtn}>
          <Feather name="user-plus" size={14} color="#F2B705" />
          <Text style={styles.addBtnText}>Tambah</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color="#051D5C" style={styles.loader} />
        ) : (
          users.map((u, idx) => (
            <View key={u.id || idx} style={styles.card}>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{u.first_name || u.username}</Text>
                <Text style={styles.userDetailText}>
                  NIP: {u.nip || '-'}  •  @{u.username}
                </Text>
              </View>

              <View style={styles.userRoleBadge}>
                <Text style={styles.userRoleText}>{u.role_display || u.role}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Tambah Akun Karyawan</Text>

            <TextInput
              style={styles.input}
              placeholder="Nama Lengkap"
              placeholderTextColor="#94A3B8"
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              style={[styles.input, styles.tabular]}
              placeholder="NIP / NIK Karyawan"
              placeholderTextColor="#94A3B8"
              value={nip}
              onChangeText={setNip}
            />
            <TextInput
              style={styles.input}
              placeholder="Username Login"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
            />
            <TextInput
              style={[styles.input, styles.inputLast]}
              placeholder="Kata Sandi Awal"
              placeholderTextColor="#94A3B8"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <Text style={styles.label}>Peran Utama</Text>
            <View style={styles.roleRow}>
              {(['TECHNICIAN', 'TECHNICAL_MANAGER', 'HR_ADMIN'] as const).map((r) => {
                const active = role === r;
                return (
                  <TouchableOpacity
                    key={r}
                    onPress={() => setRole(r)}
                    style={[styles.roleOption, active && styles.roleOptionActive]}
                  >
                    <Text style={[styles.roleOptionText, active && styles.roleOptionTextActive]}>
                      {r === 'TECHNICIAN' ? 'TEKNISI' : r === 'TECHNICAL_MANAGER' ? 'MANAGER' : 'ADMIN HR'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.cancelBtn}
                disabled={submitting}
              >
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreateUser}
                disabled={submitting}
                style={styles.submitButton}
              >
                <Text style={styles.submitButtonText}>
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