import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import Screen persis sesuai struktur folder di gambar
import LoginScreen from './src/screens/Login';
import HomeScreen from './src/screens/Beranda';
import PilihRoleScreen from './src/screens/PilihRole';
import AttendanceScreen from './src/screens/Absensi';
import WorkProgressScreen from './src/screens/LaporanPekerjaan';
import WorkProgressListScreen from './src/screens/RiwayatPekerjaan';
import AttendanceListScreen from './src/screens/DaftarAbsensi';
import UserManagementScreen from './src/screens/ManajemenUser';
import OvertimeRequestScreen from './src/screens/PengajuanLembur';
import OvertimeApprovalScreen from './src/screens/PersetujuanLembur';

const Stack = createNativeStackNavigator();

export default function App() {
  const [loadingSession, setLoadingSession] = useState<boolean>(true);
  const [userSession, setUserSession] = useState<any>(null);

  useEffect(() => {
    checkUserSession();
  }, []);

  const checkUserSession = async () => {
    try {
      const savedUser = await AsyncStorage.getItem('user_session');
      if (savedUser) {
        const userObj = JSON.parse(savedUser);
        setUserSession(userObj);
      } else {
        setUserSession(null);
      }
    } catch (e) {
      console.error('Error membaca session di Root App:', e);
      setUserSession(null);
    } finally {
      setLoadingSession(false);
    }
  };

  if (loadingSession) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
        <ActivityIndicator size="large" color="#0D6EFD" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {userSession ? (
          <>
            <Stack.Screen 
              name="HomeScreen" 
              component={HomeScreen} 
              initialParams={{ user: userSession }}
            />
            <Stack.Screen name="LoginScreen" component={LoginScreen} />
            <Stack.Screen name="PilihRole" component={PilihRoleScreen} />
            <Stack.Screen name="AttendanceScreen" component={AttendanceScreen} />
            <Stack.Screen name="WorkProgressScreen" component={WorkProgressScreen} />
            <Stack.Screen name="WorkProgressListScreen" component={WorkProgressListScreen} />
            <Stack.Screen name="AttendanceListScreen" component={AttendanceListScreen} />
            <Stack.Screen name="UserManagementScreen" component={UserManagementScreen} />
            <Stack.Screen name="OvertimeRequestScreen" component={OvertimeRequestScreen} />
            <Stack.Screen name="OvertimeApprovalScreen" component={OvertimeApprovalScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="LoginScreen" component={LoginScreen} />
            <Stack.Screen name="HomeScreen" component={HomeScreen} />
            <Stack.Screen name="PilihRole" component={PilihRoleScreen} />
            <Stack.Screen name="AttendanceScreen" component={AttendanceScreen} />
            <Stack.Screen name="WorkProgressScreen" component={WorkProgressScreen} />
            <Stack.Screen name="WorkProgressListScreen" component={WorkProgressListScreen} />
            <Stack.Screen name="AttendanceListScreen" component={AttendanceListScreen} />
            <Stack.Screen name="UserManagementScreen" component={UserManagementScreen} />
            <Stack.Screen name="OvertimeRequestScreen" component={OvertimeRequestScreen} />
            <Stack.Screen name="OvertimeApprovalScreen" component={OvertimeApprovalScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}