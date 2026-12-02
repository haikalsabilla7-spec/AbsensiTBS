from django.db import models
from django.contrib.auth.models import AbstractUser
from django.contrib.auth.models import User

# 1. TABEL USER & ROLE (WAJIB ADA BIAR TIDAK ERROR)
class User(AbstractUser):
    class Role(models.TextChoices):
        TECHNICIAN = 'TECHNICIAN', 'Teknisi Lapangan'
        TECHNICAL_MANAGER = 'TECHNICAL_MANAGER', 'Technical Manager'
        HR_ADMIN = 'HR_ADMIN', 'HR / Admin Central'

    nip = models.CharField(max_length=20, unique=True, verbose_name="NIP")
    phone_number = models.CharField(max_length=20, null=True, blank=True)
    role = models.CharField(
        max_length=20, 
        choices=Role.choices, 
        default=Role.TECHNICIAN
    )
    manager = models.ForeignKey(
        'self', 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='subordinates',
        help_text="Atasan langsung untuk approval lembur"
    )
    is_active_employee = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.nip} - {self.get_full_name() or self.username} ({self.get_role_display()})"


# 2. TABEL JOBSITE
class Jobsite(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    latitude = models.FloatField()
    longitude = models.FloatField()
    radius_meters = models.IntegerField(default=100)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.code} - {self.name}"


# 3. TABEL ATTENDANCE
class Attendance(models.Model):
    class Status(models.TextChoices):
        CHECKED_IN = 'CHECKED_IN', 'Sudah Absen Datang'
        CHECKED_OUT = 'CHECKED_OUT', 'Sudah Absen Pulang'

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='attendances')
    jobsite = models.ForeignKey(Jobsite, on_delete=models.SET_NULL, null=True, blank=True, related_name='attendances')
    date = models.DateField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.CHECKED_IN)
    
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_in_latitude = models.FloatField(null=True, blank=True)
    check_in_longitude = models.FloatField(null=True, blank=True)
    check_in_photo = models.ImageField(upload_to='selfies/check_in/%Y/%m/%d/', null=True, blank=True)
    check_in_device_time = models.DateTimeField(null=True, blank=True)
    
    check_out_time = models.DateTimeField(null=True, blank=True)
    check_out_latitude = models.FloatField(null=True, blank=True)
    check_out_longitude = models.FloatField(null=True, blank=True)
    check_out_photo = models.ImageField(upload_to='selfies/check_out/%Y/%m/%d/', null=True, blank=True)
    check_out_device_time = models.DateTimeField(null=True, blank=True)

    is_offline_sync = models.BooleanField(default=False)
    is_mock_location = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'date')
        ordering = ['-date']

    def __str__(self):
        return f"{self.user.username} - {self.date} ({self.status})"


# 4. TABEL OVERTIME
class Overtime(models.Model):
    class ApprovalStatus(models.TextChoices):
        PENDING = 'PENDING', 'Menunggu Approval'
        APPROVED = 'APPROVED', 'Disetujui (ACC)'
        REJECTED = 'REJECTED', 'Ditolak'

    attendance = models.OneToOneField(Attendance, on_delete=models.CASCADE, related_name='overtime')
    applicant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='my_overtimes')
    approver = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_overtimes')
    
    hours = models.PositiveIntegerField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=ApprovalStatus.choices, default=ApprovalStatus.PENDING)
    rejection_note = models.TextField(null=True, blank=True)
    
    approved_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Lembur {self.applicant.username} - {self.hours} Jam ({self.status})"


# 5. TABEL SYNC LOG
class SyncLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sync_logs')
    synced_at = models.DateTimeField(auto_now_add=True)
    records_count = models.IntegerField(default=1)
    device_info = models.CharField(max_length=255, null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    def __str__(self):
        return f"Sync {self.user.username} - {self.synced_at.strftime('%Y-%m-%d %H:%M')}"


# 6. TABEL SYSTEM SETTING
class SystemSetting(models.Model):
    key = models.CharField(max_length=50, unique=True)
    value = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"{self.key}: {self.value}"

class WorkProgress(models.Model):
    STATUS_CHOICES = (
        ('IN_PROGRESS', 'Dalam Proses'),
        ('COMPLETED', 'Selesai'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='work_progresses')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='IN_PROGRESS')
    description = models.TextField()
    photo = models.ImageField(upload_to='work_progress/')
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.get_status_display()} ({self.created_at.strftime('%Y-%m-%d %H:%M')})"