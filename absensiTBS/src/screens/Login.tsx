import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import { BASE_URL } from '../config/api';

export default function LoginScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Validasi', 'NIK/Username dan Kata Sandi wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.user) {
        await AsyncStorage.setItem('user_session', JSON.stringify(data.user));
        const role = String(data.user.role || '').toUpperCase();

        if (role.includes('ADMIN') || role.includes('MANAGER')) {
          navigation.replace('PilihRole', { user: data.user });
        } else {
          navigation.replace('Beranda', {
            user: data.user,
            activeRole: data.user.role,
          });
        }
      } else {
        Alert.alert('Gagal Masuk', data.error || 'NIK/Username atau Kata Sandi salah.');
      }
    } catch {
      Alert.alert('Koneksi Gagal', 'Tidak dapat terhubung ke server. Pastikan server aktif.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F2F2F2' }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}
      >
        {/* LOGO PERUSAHAAN */}
        <View style={{ marginBottom: 22 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              backgroundColor: '#FFFFFF',
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#E2E8F0',
              marginBottom: 14,
              padding: 8,
            }}
          >
            <Image
              source={require('../../assets/logo-tbs.png')}
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
            />
          </View>

          <Text
            style={{
              fontSize: 11,
              fontWeight: '800',
              color: '#6D83BA',
              letterSpacing: 1,
              marginBottom: 4,
            }}
          >
            PT TAMA BUANA SERVICE
          </Text>
          <Text
            style={{
              fontSize: 22,
              fontWeight: '800',
              color: '#051D5C',
              marginBottom: 6,
            }}
          >
            Sistem Presensi & Lapangan
          </Text>
          <Text style={{ fontSize: 12, color: '#64748B', lineHeight: 18 }}>
            Masuk menggunakan NIK atau akun karyawan yang terdaftar.
          </Text>
        </View>

        {/* FORM CARD */}
        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            padding: 20,
            borderWidth: 1,
            borderColor: '#E2E8F0',
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C', marginBottom: 6 }}>
            NIK atau Username
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 8,
              paddingHorizontal: 12,
              marginBottom: 14,
              height: 46,
            }}
          >
            <Feather name="user" size={16} color="#94A3B8" style={{ marginRight: 10 }} />
            <TextInput
              style={{ flex: 1, fontSize: 13, color: '#09090B' }}
              placeholder="Masukkan NIK / Username"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
            />
          </View>

          <Text style={{ fontSize: 12, fontWeight: '700', color: '#051D5C', marginBottom: 6 }}>
            Kata Sandi
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 8,
              paddingHorizontal: 12,
              marginBottom: 20,
              height: 46,
            }}
          >
            <Feather name="lock" size={16} color="#94A3B8" style={{ marginRight: 10 }} />
            <TextInput
              style={{ flex: 1, fontSize: 13, color: '#09090B' }}
              placeholder="Masukkan kata sandi"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Feather name={showPassword ? 'eye-off' : 'eye'} size={16} color="#64748B" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: loading ? '#6D83BA' : '#051D5C',
              height: 46,
              borderRadius: 8,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
            }}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>
                  Masuk ke Sistem
                </Text>
                <Feather name="arrow-right" size={16} color="#F2B705" />
              </>
            )}
          </TouchableOpacity>
        </View>

        <Text
          style={{
            textAlign: 'center',
            fontSize: 11,
            color: '#64748B',
            marginTop: 20,
          }}
        >
          Sinkronisasi Waktu Baku Server (WITA)
        </Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}