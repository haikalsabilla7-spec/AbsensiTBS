from datetime import datetime
import math
from django.utils import timezone
from django.contrib.auth import authenticate
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import User, Jobsite, Attendance, Overtime, WorkProgress, SyncLog
from .serializers import JobsiteSerializer, OvertimeSerializer


def calculate_distance(lat1, lon1, lat2, lon2):
    R = 6371000
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


# 0. API WAKTU SERVER (WITA)
@api_view(['GET'])
@permission_classes([AllowAny])
def server_time_view(request):
    now_wita = timezone.localtime(timezone.now())
    return Response({
        'iso_datetime': now_wita.isoformat(),
        'date_display': now_wita.strftime('%d %B %Y'),
        'time_display': now_wita.strftime('%H:%M:%S'),
        'timezone': 'WITA'
    }, status=status.HTTP_200_OK)


# 1. API Login
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response({'error': 'NIK/Username dan Password wajib diisi.'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=username, password=password)
    if user is None:
        user_by_nip = User.objects.filter(nip=username).first()
        if user_by_nip:
            user = authenticate(username=user_by_nip.username, password=password)

    if user is not None:
        if not user.is_active or not user.is_active_employee:
            return Response({'error': 'Akun Anda tidak aktif. Hubungi Admin HR.'}, status=status.HTTP_403_FORBIDDEN)

        return Response({
            'message': 'Login berhasil',
            'user': {
                'id': user.id,
                'username': user.username,
                'nip': user.nip,
                'role': user.role,
                'first_name': user.first_name,
                'last_name': user.last_name,
            }
        }, status=status.HTTP_200_OK)

    return Response({'error': 'NIK/Username atau Password tidak sesuai.'}, status=status.HTTP_401_UNAUTHORIZED)


# 2. API User Management
@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def user_management_view(request):
    if request.method == 'GET':
        users = User.objects.all().order_by('-id')
        data = []
        for u in users:
            data.append({
                'id': u.id,
                'username': u.username,
                'nip': u.nip,
                'role': u.role,
                'role_display': u.get_role_display(),
                'first_name': u.first_name,
                'last_name': u.last_name,
                'phone_number': u.phone_number,
                'is_active_employee': u.is_active_employee,
            })
        return Response(data, status=status.HTTP_200_OK)

    elif request.method == 'POST':
        data = request.data
        username = data.get('username')
        password = data.get('password')
        nip = data.get('nip')
        role = data.get('role', User.Role.TECHNICIAN)
        first_name = data.get('first_name', '')
        last_name = data.get('last_name', '')
        phone_number = data.get('phone_number', '')

        if not username or not password or not nip:
            return Response({'error': 'Username, Password, dan NIP wajib diisi!'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username sudah digunakan!'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(nip=nip).exists():
            return Response({'error': 'NIP sudah terdaftar!'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.create_user(
                username=username,
                password=password,
                nip=nip,
                role=role,
                first_name=first_name,
                last_name=last_name,
                phone_number=phone_number
            )
            return Response({'message': 'User berhasil ditambahkan!', 'user_id': user.id}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# 3. API Check-In (Sesuai Schema Attendance & SyncLog di models.py)
@api_view(['POST'])
@permission_classes([AllowAny])
def check_in_view(request):
    user_id = request.data.get('user_id')
    jobsite_id = request.data.get('jobsite_id')
    latitude = request.data.get('latitude')
    longitude = request.data.get('longitude')
    accuracy = request.data.get('accuracy')
    device_time_str = request.data.get('device_time')
    time_source = request.data.get('time_source', '')
    photo = request.FILES.get('photo')

    if not all([user_id, latitude, longitude, photo]):
        return Response({'error': 'User, Lokasi GPS, dan Foto Swafoto wajib diisi!'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(id=user_id)
        user_lat = float(latitude)
        user_lon = float(longitude)
        gps_accuracy = float(accuracy) if accuracy else 0.0

        now_wita = timezone.localtime(timezone.now())
        today = now_wita.date()

        attendance = Attendance.objects.filter(user=user, date=today).first()
        if attendance and attendance.check_in_time is not None:
            return Response({
                'message': f'Presensi datang hari ini sudah tercatat pada {timezone.localtime(attendance.check_in_time).strftime("%H:%M:%S")} WITA.',
                'already_checked_in': True
            }, status=status.HTTP_200_OK)

        jobsite = Jobsite.objects.filter(id=jobsite_id).first() if jobsite_id else Jobsite.objects.first()
        anomalies = []

        if jobsite:
            distance = calculate_distance(user_lat, user_lon, jobsite.latitude, jobsite.longitude)
            if distance > jobsite.radius_meters:
                anomalies.append(f'DI_LUAR_RADIUS ({int(distance)}m > {jobsite.radius_meters}m)')

        if gps_accuracy > 50:
            anomalies.append(f'AKURASI_GPS_BURUK ({int(gps_accuracy)}m)')

        device_dt = None
        if device_time_str:
            try:
                device_dt = datetime.fromisoformat(device_time_str.replace('Z', '+00:00'))
                drift_seconds = abs((timezone.now() - device_dt).total_seconds())
                if drift_seconds > 300:
                    anomalies.append(f'JAM_PERANGKAT_TIDAK_SESUAI ({int(drift_seconds // 60)}m)')
            except Exception:
                device_dt = None

        if not attendance:
            attendance = Attendance(user=user, date=today)

        attendance.jobsite = jobsite
        attendance.status = Attendance.Status.CHECKED_IN
        attendance.check_in_time = now_wita
        attendance.check_in_latitude = user_lat
        attendance.check_in_longitude = user_lon
        attendance.check_in_photo = photo
        attendance.check_in_device_time = device_dt
        attendance.is_offline_sync = (time_source == 'SERVER_ANCHOR' and bool(request.data.get('client_uuid')))
        attendance.save()

        # Catat SyncLog sesuai field yang ada di models.py
        if anomalies:
            SyncLog.objects.create(
                user=user,
                records_count=1,
                device_info='; '.join(anomalies)[:250]
            )

        msg = f'Check-In berhasil pada {now_wita.strftime("%H:%M:%S")} WITA.'
        if anomalies:
            msg += f' (Catatan Audit: {", ".join(anomalies)})'

        return Response({'message': msg, 'anomalies': anomalies}, status=status.HTTP_200_OK)

    except User.DoesNotExist:
        return Response({'error': 'User tidak ditemukan.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# 4. API Check-Out
@api_view(['POST'])
@permission_classes([AllowAny])
def check_out_view(request):
    user_id = request.data.get('user_id')
    latitude = request.data.get('latitude')
    longitude = request.data.get('longitude')
    device_time_str = request.data.get('device_time')
    photo = request.FILES.get('photo')

    if not all([user_id, latitude, longitude, photo]):
        return Response({'error': 'User, Lokasi GPS, dan Foto Pulang wajib diisi!'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(id=user_id)
        now_wita = timezone.localtime(timezone.now())
        today = now_wita.date()

        attendance = Attendance.objects.filter(user=user, date=today).first()
        if not attendance or not attendance.check_in_time:
            return Response({'error': 'Anda belum melakukan Check-In hari ini!'}, status=status.HTTP_400_BAD_REQUEST)

        if attendance.status == Attendance.Status.CHECKED_OUT:
            return Response({
                'message': f'Check-Out hari ini sudah tercatat pada {timezone.localtime(attendance.check_out_time).strftime("%H:%M:%S")} WITA.',
                'already_checked_out': True
            }, status=status.HTTP_200_OK)

        device_dt = None
        if device_time_str:
            try:
                device_dt = datetime.fromisoformat(device_time_str.replace('Z', '+00:00'))
            except Exception:
                device_dt = None

        attendance.check_out_time = now_wita
        attendance.check_out_latitude = float(latitude)
        attendance.check_out_longitude = float(longitude)
        attendance.check_out_photo = photo
        attendance.check_out_device_time = device_dt
        attendance.status = Attendance.Status.CHECKED_OUT
        attendance.save()

        return Response({'message': f'Check-Out berhasil pada {now_wita.strftime("%H:%M:%S")} WITA! Terima kasih.'}, status=status.HTTP_200_OK)

    except User.DoesNotExist:
        return Response({'error': 'User tidak ditemukan.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# 5. API Work Progress Submit
@api_view(['POST'])
@permission_classes([AllowAny])
def submit_work_progress(request):
    user_id = request.data.get('user_id')
    progress_status = request.data.get('status', 'IN_PROGRESS')
    description = request.data.get('description')
    photo = request.FILES.get('photo')
    latitude = request.data.get('latitude')
    longitude = request.data.get('longitude')

    if not user_id or not photo or not description:
        return Response({'error': 'User ID, foto bukti, dan keterangan wajib diisi!'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(id=user_id)
        now_wita = timezone.localtime(timezone.now())
        today = now_wita.date()

        attendance_today = Attendance.objects.filter(user=user, date=today, check_in_time__isnull=False).first()
        if not attendance_today:
            return Response({
                'error': 'Absen Datang terlebih dahulu sebelum mengirim laporan pekerjaan lapangan.'
            }, status=status.HTTP_403_FORBIDDEN)

        lat_val = round(float(latitude), 6) if latitude else None
        lon_val = round(float(longitude), 6) if longitude else None

        progress = WorkProgress.objects.create(
            user=user,
            status=progress_status,
            description=description,
            photo=photo,
            latitude=lat_val,
            longitude=lon_val
        )
        return Response({'message': 'Laporan progres berhasil disimpan!', 'id': progress.id}, status=status.HTTP_201_CREATED)
    except User.DoesNotExist:
        return Response({'error': 'User tidak ditemukan!'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# 6. API List Work Progress
@api_view(['GET'])
@permission_classes([AllowAny])
def list_work_progress(request):
    try:
        user_id = request.GET.get('user_id')
        username = request.GET.get('username')

        queryset = WorkProgress.objects.all().select_related('user').order_by('-created_at')

        if user_id:
            queryset = queryset.filter(user_id=user_id)
        elif username:
            queryset = queryset.filter(user__username=username)

        data = []
        for item in queryset:
            local_created = timezone.localtime(item.created_at) if item.created_at else None
            data.append({
                'id': item.id,
                'user_id': item.user.id,
                'user_name': item.user.get_full_name() or item.user.username,
                'status': item.status,
                'status_display': item.get_status_display(),
                'description': item.description,
                'photo_url': request.build_absolute_uri(item.photo.url) if item.photo else None,
                'latitude': float(item.latitude) if item.latitude else None,
                'longitude': float(item.longitude) if item.longitude else None,
                'created_at': local_created.strftime('%Y-%m-%d %H:%M:%S') if local_created else '',
            })
        return Response(data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# 7. API Pengajuan Lembur
@api_view(['POST'])
@permission_classes([AllowAny])
def request_overtime(request):
    user_id = request.data.get('user_id')
    date_str = request.data.get('date')
    start_time_str = request.data.get('start_time')
    end_time_str = request.data.get('end_time')
    reason = request.data.get('reason')

    if not all([user_id, date_str, start_time_str, end_time_str, reason]):
        return Response({'error': 'Semua field wajib diisi!'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(id=user_id)
        overtime_date = datetime.strptime(date_str, '%Y-%m-%d').date()

        start_dt = datetime.strptime(start_time_str, '%H:%M')
        end_dt = datetime.strptime(end_time_str, '%H:%M')
        if end_dt <= start_dt:
            return Response({'error': 'Jam selesai lembur harus lebih akhir dari jam mulai.'}, status=status.HTTP_400_BAD_REQUEST)

        duration_hours = max(1, int(round((end_dt - start_dt).total_seconds() / 3600)))

        attendance, _ = Attendance.objects.get_or_create(
            user=user,
            date=overtime_date
        )

        if hasattr(attendance, 'overtime'):
            return Response({'error': 'Pengajuan lembur pada tanggal tersebut sudah ada.'}, status=status.HTTP_400_BAD_REQUEST)

        overtime = Overtime.objects.create(
            attendance=attendance,
            applicant=user,
            hours=duration_hours,
            reason=reason.strip(),
            status=Overtime.ApprovalStatus.PENDING
        )

        return Response({
            'message': 'Pengajuan lembur berhasil dikirim!',
            'overtime_id': overtime.id
        }, status=status.HTTP_201_CREATED)

    except User.DoesNotExist:
        return Response({'error': 'User tidak ditemukan.'}, status=status.HTTP_404_NOT_FOUND)
    except ValueError:
        return Response({'error': 'Format tanggal/jam salah. Gunakan YYYY-MM-DD dan HH:MM.'}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# 8. API List Overtime
@api_view(['GET'])
@permission_classes([AllowAny])
def list_overtime_requests(request):
    try:
        overtimes = Overtime.objects.all().select_related('applicant', 'attendance').order_by('-created_at')
        data = []
        for item in overtimes:
            local_created = timezone.localtime(item.created_at) if item.created_at else None
            full_reason = item.reason
            if item.rejection_note:
                full_reason = f"{item.reason} | [Catatan Penolakan: {item.rejection_note}]"

            data.append({
                'id': item.id,
                'user_id': item.applicant.id,
                'applicant_name': item.applicant.get_full_name() or item.applicant.username,
                'applicant_nip': item.applicant.nip,
                'date': str(item.attendance.date) if item.attendance else '',
                'hours': item.hours,
                'reason': full_reason,
                'rejection_note': item.rejection_note,
                'status': item.status,
                'status_display': item.get_status_display(),
                'created_at': local_created.strftime('%Y-%m-%d %H:%M:%S') if local_created else '',
            })
        return Response(data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# 9. API Approve / Reject Overtime
@api_view(['POST'])
@permission_classes([AllowAny])
def approve_overtime(request):
    overtime_id = request.data.get('overtime_id')
    manager_id = request.data.get('manager_id')
    action = request.data.get('action')
    rejection_reason = (request.data.get('rejection_reason') or '').strip()

    if not overtime_id or not action:
        return Response({'error': 'Overtime ID dan Action wajib diisi!'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        overtime = Overtime.objects.get(id=overtime_id)

        if manager_id and str(overtime.applicant.id) == str(manager_id):
            return Response(
                {'error': 'Tidak dapat menyetujui atau menolak pengajuan lembur milik sendiri.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if overtime.status != Overtime.ApprovalStatus.PENDING:
            return Response(
                {'error': f'Pengajuan ini sudah diputuskan sebelumnya ({overtime.status}).'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if action == 'REJECTED' and not rejection_reason:
            return Response(
                {'error': 'Alasan penolakan wajib diisi saat menolak pengajuan lembur.'},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY
            )

        manager = User.objects.get(id=manager_id) if manager_id else None

        overtime.status = action
        overtime.approver = manager
        overtime.approved_at = timezone.localtime(timezone.now())
        if action == 'REJECTED':
            overtime.rejection_note = rejection_reason
        overtime.save()

        return Response({'message': f'Status lembur berhasil diperbarui menjadi {action}'}, status=status.HTTP_200_OK)

    except Overtime.DoesNotExist:
        return Response({'error': 'Data lembur tidak ditemukan.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# 10. ViewSets
class JobsiteViewSet(viewsets.ModelViewSet):
    queryset = Jobsite.objects.all()
    serializer_class = JobsiteSerializer

class OvertimeViewSet(viewsets.ModelViewSet):
    queryset = Overtime.objects.all()
    serializer_class = OvertimeSerializer


# 11. API List Rekap Absensi Karyawan
@api_view(['GET'])
@permission_classes([AllowAny])
def list_attendance_view(request):
    try:
        user_id = request.GET.get('user_id')
        username = request.GET.get('username')

        queryset = Attendance.objects.all().select_related('user', 'jobsite').order_by('-date', '-check_in_time')

        if user_id:
            queryset = queryset.filter(user_id=user_id)
        elif username:
            queryset = queryset.filter(user__username=username)

        data = []
        for item in queryset:
            in_time = timezone.localtime(item.check_in_time) if item.check_in_time else None
            out_time = timezone.localtime(item.check_out_time) if item.check_out_time else None

            in_radius = True
            distance_m = 0
            if item.jobsite and item.check_in_latitude and item.check_in_longitude:
                distance_m = int(calculate_distance(
                    item.check_in_latitude, item.check_in_longitude,
                    item.jobsite.latitude, item.jobsite.longitude
                ))
                in_radius = distance_m <= item.jobsite.radius_meters

            data.append({
                'id': item.id,
                'user_id': item.user.id,
                'user_name': item.user.get_full_name() or item.user.username,
                'nip': item.user.nip,
                'date': str(item.date),
                'status': item.status,
                'status_display': item.get_status_display(),
                'in_radius': in_radius,
                'distance_meters': distance_m,
                'check_in_time': in_time.strftime('%H:%M:%S') if in_time else '-',
                'check_in_photo': request.build_absolute_uri(item.check_in_photo.url) if item.check_in_photo else None,
                'check_in_lat': float(item.check_in_latitude) if item.check_in_latitude else None,
                'check_in_lon': float(item.check_in_longitude) if item.check_in_longitude else None,
                'check_out_time': out_time.strftime('%H:%M:%S') if out_time else '-',
                'check_out_photo': request.build_absolute_uri(item.check_out_photo.url) if item.check_out_photo else None,
                'check_out_lat': float(item.check_out_latitude) if item.check_out_latitude else None,
                'check_out_lon': float(item.check_out_longitude) if item.check_out_longitude else None,
            })
        return Response(data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)