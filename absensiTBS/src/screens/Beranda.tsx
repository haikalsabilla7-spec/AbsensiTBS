import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import AdminDashboard from "./dashboards/DashboardAdmin";
import ManagerDashboard from "./dashboards/DashboardManager";
import TechnicianDashboard from "./dashboards/DashboardTeknisi";

import {
  syncServerTimeAnchor,
  getVerifiedNow,
  formatWitaClock,
} from "../services/timeAnchor";
import {
  getOutboxQueue,
  processOutboxQueue,
} from "../services/offlineOutbox";

export default function HomeScreen({ route, navigation }: any) {
  const [currentUser, setCurrentUser] = useState<any>(route?.params?.user || null);
  const [savedActiveRole, setSavedActiveRole] = useState<string | null>(
    route?.params?.activeRole || null
  );
  const [loadingSession, setLoadingSession] = useState<boolean>(true);

  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");
  const [isTimeAnchored, setIsTimeAnchored] = useState<boolean>(false);
  const [timeDriftWarning, setTimeDriftWarning] = useState<boolean>(false);

  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(0);
  const [isSyncingNow, setIsSyncingNow] = useState<boolean>(false);

  const refreshQueueAndSync = async (userId?: string, onlineState?: boolean) => {
    const uid = userId || currentUser?.id || currentUser?.user_id;
    const queue = await getOutboxQueue();
    const userQueue = uid
      ? queue.filter((q) => String(q.user_id) === String(uid))
      : queue;
    setPendingQueueCount(userQueue.length);

    if (onlineState && userQueue.length > 0 && uid) {
      setIsSyncingNow(true);
      await processOutboxQueue(String(uid));
      const updatedQueue = await getOutboxQueue();
      const remaining = updatedQueue.filter((q) => String(q.user_id) === String(uid));
      setPendingQueueCount(remaining.length);
      setIsSyncingNow(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        let activeUser = route?.params?.user || currentUser;
        if (!activeUser) {
          const savedSession = await AsyncStorage.getItem("user_session");
          if (savedSession) {
            activeUser = JSON.parse(savedSession);
            setCurrentUser(activeUser);
          } else {
            navigation.reset({
              index: 0,
              routes: [{ name: "LoginScreen" }],
            });
            return;
          }
        }

        // Baca active_role tersimpan agar tidak reset ke Admin saat browser di-refresh
        if (route?.params?.activeRole) {
          await AsyncStorage.setItem("active_role", String(route.params.activeRole));
          setSavedActiveRole(String(route.params.activeRole));
        } else {
          const storedRole = await AsyncStorage.getItem("active_role");
          if (storedRole) {
            setSavedActiveRole(storedRole);
          } else if (activeUser?.role) {
            setSavedActiveRole(String(activeUser.role));
          }
        }
      } catch (e) {
        console.error("Gagal membaca session user:", e);
      } finally {
        setLoadingSession(false);
      }

      const anchored = await syncServerTimeAnchor();
      setIsTimeAnchored(anchored);
    })();

    const unsubscribeNet = NetInfo.addEventListener((state) => {
      const connected = Boolean(state.isConnected);
      setIsOnline(connected);
      if (connected) {
        syncServerTimeAnchor().then((ok) => setIsTimeAnchored(ok));
        refreshQueueAndSync(undefined, true);
      }
    });

    const updateLiveClock = () => {
      const verified = getVerifiedNow();
      const formatted = formatWitaClock(verified.date);
      setCurrentTime(formatted.timeString);
      setCurrentDate(formatted.dateString);
      setTimeDriftWarning(Math.abs(verified.driftSeconds) > 60);
    };

    updateLiveClock();
    const timer = setInterval(updateLiveClock, 1000);

    return () => {
      clearInterval(timer);
      unsubscribeNet();
    };
  }, [route?.params?.user, route?.params?.activeRole]);

  useFocusEffect(
    useCallback(() => {
      const uid = currentUser?.id || currentUser?.user_id;
      refreshQueueAndSync(uid, isOnline);
    }, [currentUser?.id, currentUser?.user_id, isOnline])
  );

  if (loadingSession || !currentUser) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F2F2F2" }}>
        <ActivityIndicator size="large" color="#051D5C" />
        <Text style={{ marginTop: 12, color: "#64748B", fontSize: 12 }}>Memuat sesi pengguna...</Text>
      </View>
    );
  }

  const rawRole = savedActiveRole || currentUser?.role || "TECHNICIAN";
  const currentRole = String(rawRole).toUpperCase();

  const isMultiRoleUser =
    String(currentUser?.role || "").toUpperCase().includes("ADMIN") ||
    String(currentUser?.role || "").toUpperCase().includes("MANAGER");

  const handleLogout = async () => {
    await AsyncStorage.multiRemove(["user_session", "active_role"]);
    navigation.reset({
      index: 0,
      routes: [{ name: "LoginScreen" }],
    });
  };

  const handleSwitchRole = () => {
    navigation.navigate("PilihRole", { user: currentUser });
  };

  const renderRoleDashboard = () => {
    if (currentRole.includes("ADMIN") || currentRole === "HR_ADMIN") {
      return <AdminDashboard user={currentUser} navigation={navigation} />;
    } else if (currentRole.includes("MANAGER") || currentRole === "TECHNICAL_MANAGER") {
      return <ManagerDashboard user={currentUser} navigation={navigation} />;
    } else {
      return <TechnicianDashboard user={currentUser} navigation={navigation} />;
    }
  };

  const userInitial = (currentUser?.first_name || currentUser?.username || "U")[0].toUpperCase();

  return (
    <View style={{ flex: 1, backgroundColor: "#F2F2F2" }}>
      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 14,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottomWidth: 1,
          borderBottomColor: "#E2E8F0",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              backgroundColor: "#051D5C",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#F2F2F2", fontWeight: "800", fontSize: 16 }}>{userInitial}</Text>
          </View>

          <View>
            <Text style={{ fontSize: 15, fontWeight: "700", color: "#09090B" }}>
              {currentUser?.first_name || currentUser?.username || "User"}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 }}>
              <Text style={{ fontSize: 11, color: "#64748B", fontVariant: ["tabular-nums"] }}>
                NIP: {currentUser?.nip || "-"}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  backgroundColor: isOnline ? "rgba(5, 29, 92, 0.08)" : "rgba(242, 183, 5, 0.22)",
                  paddingHorizontal: 6,
                  paddingVertical: 1,
                  borderRadius: 4,
                }}
              >
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: isOnline ? "#051D5C" : "#B45309",
                  }}
                />
                <Text
                  style={{
                    fontSize: 9,
                    fontWeight: "800",
                    color: isOnline ? "#051D5C" : "#92400E",
                  }}
                >
                  {isOnline ? "ONLINE" : "OFFLINE"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          {isMultiRoleUser && (
            <TouchableOpacity
              style={{
                borderWidth: 1,
                borderColor: "#051D5C",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 6,
                backgroundColor: "#FFFFFF",
              }}
              onPress={handleSwitchRole}
            >
              <Text style={{ fontSize: 11, fontWeight: "700", color: "#051D5C" }}>Peran</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={{
              borderWidth: 1,
              borderColor: "#CBD5E1",
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 6,
              backgroundColor: "#FFFFFF",
            }}
            onPress={handleLogout}
          >
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#09090B" }}>Keluar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={{
          backgroundColor: "#051D5C",
          paddingVertical: 11,
          paddingHorizontal: 16,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View>
          <Text style={{ fontSize: 10, fontWeight: "800", color: "#F2B705", letterSpacing: 0.6 }}>
            PERAN AKTIF: {currentRole}
          </Text>
          <Text style={{ fontSize: 11, color: "#F2F2F2", opacity: 0.85, marginTop: 2 }}>
            {currentDate}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: "rgba(109, 131, 186, 0.22)",
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 6,
            borderWidth: 1,
            borderColor: "#6D83BA",
            alignItems: "flex-end",
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "800", color: "#F2F2F2", fontVariant: ["tabular-nums"], letterSpacing: 0.5 }}>
            {currentTime || "00:00:00 WITA"}
          </Text>
          <Text style={{ fontSize: 9, color: "#F2B705", fontWeight: "700", marginTop: 1 }}>
            {isTimeAnchored ? "WAKTU BAKU SERVER" : "ESTIMASI LOKAL"}
          </Text>
        </View>
      </View>

      {timeDriftWarning && (
        <View
          style={{
            backgroundColor: "#FFFBEB",
            borderBottomWidth: 1,
            borderBottomColor: "#FDE68A",
            paddingVertical: 6,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Feather name="clock" size={12} color="#B45309" />
          <Text style={{ fontSize: 10, color: "#92400E", fontWeight: "600", flex: 1 }}>
            Jam perangkat berbeda. Sistem memakai waktu baku server NTP.
          </Text>
        </View>
      )}

      {pendingQueueCount > 0 && (
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderBottomWidth: 1,
            borderBottomColor: "#E2E8F0",
            paddingVertical: 9,
            paddingHorizontal: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
            <Feather name="upload-cloud" size={15} color="#051D5C" />
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#051D5C" }}>
              {isSyncingNow
                ? "Menyinkronkan data ke server..."
                : `${pendingQueueCount} data menunggu sinkronisasi`}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => refreshQueueAndSync(undefined, true)}
            disabled={isSyncingNow || !isOnline}
            style={{
              backgroundColor: isOnline ? "#051D5C" : "#CBD5E1",
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 5,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: "700", color: "#FFFFFF" }}>
              {isSyncingNow ? "Proses..." : "Kirim Ulang"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        {renderRoleDashboard()}
      </ScrollView>
    </View>
  );
}