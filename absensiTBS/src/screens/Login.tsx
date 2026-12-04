import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../config/api';
import loginStyles from '../styles/loginStyles';

export default function LoginScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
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
          navigation.replace('HomeScreen', {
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
    <SafeAreaView style={loginStyles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={loginStyles.container}
      >
        <ScrollView
          contentContainerStyle={loginStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* BRAND HEADER */}
          <View style={loginStyles.brandCard}>
            <Text style={loginStyles.brandTitle}>PT TAMA BUANA SERVICE</Text>
            <Text style={loginStyles.brandSubtitle}>
              Sistem Presensi & Monitoring Lapangan
            </Text>
          </View>

          {/* FORM CARD */}
          <View style={loginStyles.formCard}>
            <Text style={loginStyles.formTitle}>Masuk ke Sistem</Text>

            <View style={loginStyles.inputGroup}>
              <Text style={loginStyles.label}>NIK atau Username</Text>
              <TextInput
                style={loginStyles.input}
                placeholder="Masukkan NIK / Username"
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
              />
            </View>

            <View style={loginStyles.inputGroup}>
              <Text style={loginStyles.label}>Kata Sandi</Text>
              <TextInput
                style={loginStyles.input}
                placeholder="Masukkan kata sandi"
                placeholderTextColor="#94A3B8"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity
              style={loginStyles.loginBtn}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={loginStyles.loginBtnText}>Masuk</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}