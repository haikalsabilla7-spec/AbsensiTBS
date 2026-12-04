import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { BASE_URL } from '../../config/api';
import dashboardStyles from '../../styles/dashboardStyles';

interface TodayStatus {
  has_checked_in: boolean;
  has_checked_out: boolean;
  progress_count: number;
  can_submit_progress: boolean;
  can_check_out: boolean;
  can_request_overtime: boolean;
  normal_end_hour: number;
}

export default function DashboardTeknisi(props: any) {
  const user = props.user || props.route?.params?.user;
  const navigation = props.navigation;

  const [loading, setLoading] = useState<boolean>(true);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [myProgressList, setMyProgressList] = useState<any[]>([]);
  const [todayStatus, setTodayStatus] = useState<TodayStatus>({
    has_checked_in: false,
    has_checked_out: false,
    progress_count: 0,
    can_submit_progress: false,
    can_check_out: false,
    can_request_overtime: false,
    normal_end_hour: 17,
  });

  const fetchTeknisiData = async () => {
    try {
      const userId = user?.id || user?.user_id;
      if (!userId) return;

      const [resStatus, resAbsen, resProgres] = await Promise.all([
        fetch(`${BASE_URL}/api/today-status/?user_id=${userId}`),
        fetch(`${BASE_URL}/api/attendance/list/?user_id=${userId}`),
        fetch(`${BASE_URL}/api/work-progress/list/?user_id=${userId}`),
      ]);

      if (resStatus.ok) {
        const statusData = await resStatus.json();
        setTodayStatus(statusData);
      }

      const dataAbsen = await resAbsen.json();
      if (Array.isArray(dataAbsen)) {
        const todayStr = new Date().toLocaleDateString('en-CA');
        const matchToday = dataAbsen.find((a: any) => a.date === todayStr);
        setTodayAttendance(matchToday || null);
      }

      const dataProgres = await resProgres.json();
      if (Array.isArray(dataProgres)) {
        setMyProgressList(dataProgres.slice(0, 3));
      }
    } catch (e) {
      console.error('Error fetching teknisi data:', e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTeknisiData();
    }, [user?.id, user?.user_id])
  );

  const isCheckedIn = todayStatus.has_checked_in || (!!todayAttendance?.check_in_time && todayAttendance?.check_in_time !== '-');
  const isCheckedOut = todayStatus.has_checked_out || (!!todayAttendance?.check_out_time && todayAttendance?.check_out_time !== '-');

  const canProgress = todayStatus.can_submit_progress;
  const canOvertime = todayStatus.can_request_overtime;

  const getOvertimeLockHint = () => {
    if (!isCheckedIn) return 'Wajib Absen Datang terlebih dahulu';
    if (!canOvertime) return `Tersedia setelah pukul ${todayStatus.normal_end_hour}:00 WITA atau Absen Pulang`;
    return 'Ajukan lembur setelah jam kerja reguler';
  };

  const renderAttendanceReminder = () => {
    if (loading) return null;

    if (!isCheckedIn) {
      return (
        <View style={[dashboardStyles.reminderCard, dashboardStyles.reminderGold]}>
          <View style={[dashboardStyles.reminderIconBox, dashboardStyles.bgGoldSoft]}>
            <Feather name="clock" size={16} color="#B45309" />
          </View>
          <View style={dashboardStyles.flex1}>
            <Text style={dashboardStyles.reminderTitle}>Pengingat Presensi Datang</Text>
            <Text style={dashboardStyles.reminderDesc}>Belum tercatat hari ini. Ambil swafoto & kunci GPS.</Text>
          </View>
        </View>
      );
    }

    if (isCheckedIn && !isCheckedOut) {
      if (todayStatus.progress_count === 0) {
        return (
          <View style={[dashboardStyles.reminderCard, dashboardStyles.reminderNavy]}>
            <View style={[dashboardStyles.reminderIconBox, dashboardStyles.bgNavySoft]}>
              <Feather name="file-text" size={16} color="#051D5C" />
            </View>
            <View style={dashboardStyles.flex1}>
              <Text style={dashboardStyles.reminderTitle}>Presensi Datang Tercatat ({todayAttendance?.check_in_time || '-'})</Text>
              <Text style={dashboardStyles.reminderDesc}>Kirim minimal 1 Laporan Progres untuk membuka Absen Pulang.</Text>
            </View>
          </View>
        );
      }

      return (
        <View style={[dashboardStyles.reminderCard, dashboardStyles.reminderGold]}>
          <View style={[dashboardStyles.reminderIconBox, dashboardStyles.bgGoldSoft]}>
            <Feather name="check-circle" size={16} color="#B45309" />
          </View>
          <View style={dashboardStyles.flex1}>
            <Text style={dashboardStyles.reminderTitle}>Laporan Progres Terkirim ({todayStatus.progress_count})</Text>
            <Text style={dashboardStyles.reminderDesc}>Absen Pulang tersedia setelah minimal 30 menit jam kerja.</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={[dashboardStyles.reminderCard, dashboardStyles.reminderSlate]}>
        <View style={[dashboardStyles.reminderIconBox, dashboardStyles.bgSlateSoft]}>
          <Feather name="award" size={16} color="#051D5C" />
        </View>
        <View style={dashboardStyles.flex1}>
          <Text style={dashboardStyles.reminderTitle}>Presensi Hari Ini Lengkap</Text>
          <Text style={dashboardStyles.reminderDesc}>Terima kasih atas kontribusi Anda hari ini.</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={dashboardStyles.wrapper}>
      {renderAttendanceReminder()}

      {/* 2 KARTU AKSI UTAMA */}
      <View style={dashboardStyles.actionRow}>
        <TouchableOpacity
          style={[dashboardStyles.actionCard, isCheckedOut && dashboardStyles.actionCardDisabled]}
          onPress={() => navigation.navigate('AttendanceScreen', { user })}
          disabled={isCheckedOut}
          activeOpacity={0.7}
        >
          <View style={[dashboardStyles.actionIconBox, dashboardStyles.bgNavySoft]}>
            <Feather name="camera" size={17} color={isCheckedOut ? '#64748B' : '#051D5C'} />
          </View>
          <View style={dashboardStyles.flex1}>
            <Text style={[dashboardStyles.actionTitle, isCheckedOut && dashboardStyles.actionTitleDisabled]} numberOfLines={1}>
              {!isCheckedIn ? 'Presensi' : !isCheckedOut ? 'Absen Pulang' : 'Selesai'}
            </Text>
            <Text style={dashboardStyles.actionSubtitle} numberOfLines={1}>
              {!isCheckedIn
                ? 'GPS & Swafoto'
                : !isCheckedOut
                ? todayStatus.progress_count === 0
                  ? 'Kirim Progres Dulu'
                  : 'Siap Pulang'
                : 'Tercatat Lengkap'}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[dashboardStyles.actionCard, !canProgress && dashboardStyles.actionCardDisabled]}
          onPress={() => navigation.navigate('WorkProgressScreen', { user })}
          disabled={!canProgress}
          activeOpacity={0.7}
        >
          <View style={[dashboardStyles.actionIconBox, dashboardStyles.bgSlateSoft]}>
            <Feather name={canProgress ? 'file-text' : 'lock'} size={17} color={canProgress ? '#051D5C' : '#64748B'} />
          </View>
          <View style={dashboardStyles.flex1}>
            <Text style={[dashboardStyles.actionTitle, !canProgress && dashboardStyles.actionTitleDisabled]} numberOfLines={1}>
              Lapor Progres
            </Text>
            <Text style={dashboardStyles.actionSubtitle} numberOfLines={1}>
              {!isCheckedIn ? 'Absen Datang Dulu' : isCheckedOut ? 'Sesi Ditutup' : 'Bukti Kerja'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* TOMBOL PENGAJUAN LEMBUR (TERKUNCI SEBELUM ABSEN DATANG / JAM PULANG) */}
      <TouchableOpacity
        style={[dashboardStyles.overtimeBar, !canOvertime && dashboardStyles.overtimeBarDisabled]}
        onPress={() => navigation.navigate('OvertimeRequestScreen', { user })}
        disabled={!canOvertime}
        activeOpacity={0.7}
      >
        <View style={dashboardStyles.overtimeLeft}>
          <View style={[dashboardStyles.overtimeIconBox, dashboardStyles.bgGoldSoft]}>
            <Feather name={canOvertime ? 'watch' : 'lock'} size={15} color={canOvertime ? '#051D5C' : '#64748B'} />
          </View>
          <View style={dashboardStyles.flex1}>
            <Text style={[dashboardStyles.overtimeTitle, !canOvertime && dashboardStyles.actionTitleDisabled]}>
              Pengajuan Lembur (SPK)
            </Text>
            <Text style={dashboardStyles.overtimeHint} numberOfLines={1}>
              {getOvertimeLockHint()}
            </Text>
          </View>
        </View>
        <Feather name="chevron-right" size={16} color={canOvertime ? '#6D83BA' : '#CBD5E1'} />
      </TouchableOpacity>

      {/* SECTION PRESENSI HARI INI */}
      <Text style={dashboardStyles.sectionLabel}>Presensi Hari Ini</Text>
      <View style={dashboardStyles.todayCard}>
        <View style={dashboardStyles.todayLeft}>
          <View style={[dashboardStyles.overtimeIconBox, dashboardStyles.bgNavySoft]}>
            <Feather name="calendar" size={15} color="#051D5C" />
          </View>
          <View>
            <Text style={dashboardStyles.todayDate}>{new Date().toLocaleDateString('en-CA')}</Text>
            <Text style={dashboardStyles.todayTimes}>
              Masuk: {todayAttendance?.check_in_time || '-'}  •  Keluar: {todayAttendance?.check_out_time || '-'}
            </Text>
          </View>
        </View>
        <View
          style={[
            dashboardStyles.statusBadge,
            isCheckedOut
              ? dashboardStyles.bgNavySoft
              : isCheckedIn
              ? dashboardStyles.bgGoldSoft
              : dashboardStyles.bgNeutralSoft,
          ]}
        >
          <Text
            style={[
              dashboardStyles.statusBadgeText,
              isCheckedOut
                ? dashboardStyles.textNavy
                : isCheckedIn
                ? dashboardStyles.textAmber
                : dashboardStyles.textMuted,
            ]}
          >
            {isCheckedOut ? 'SELESAI' : isCheckedIn ? 'TERCATAT' : 'BELUM'}
          </Text>
        </View>
      </View>

      {/* SECTION PROGRES TERAKHIR */}
      <View style={dashboardStyles.sectionHeaderRow}>
        <Text style={dashboardStyles.sectionLabel}>Progres Terakhir</Text>
        <TouchableOpacity onPress={() => navigation.navigate('WorkProgressListScreen', { user })}>
          <Text style={dashboardStyles.linkText}>Lihat Semua →</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color="#051D5C" />
      ) : myProgressList.length === 0 ? (
        <View style={dashboardStyles.emptyBox}>
          <Text style={dashboardStyles.emptyText}>Belum ada laporan pekerjaan.</Text>
        </View>
      ) : (
        myProgressList.map((item, idx) => (
          <View key={item.id || idx} style={dashboardStyles.progressItem}>
            <View style={dashboardStyles.progressInfo}>
              <Text style={dashboardStyles.progressDesc} numberOfLines={1}>
                {item.description}
              </Text>
              <Text style={dashboardStyles.progressDate}>{item.created_at}</Text>
            </View>
            <View style={dashboardStyles.progressBadge}>
              <Text style={dashboardStyles.progressBadgeText}>{item.status_display || 'IN_PROGRESS'}</Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}