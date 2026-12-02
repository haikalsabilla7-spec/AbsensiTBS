from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Jobsite, Attendance, Overtime, SyncLog, SystemSetting, WorkProgress

@admin.register(WorkProgress)
class WorkProgressAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('user__username', 'description')

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('nip', 'username', 'get_full_name', 'role', 'is_active_employee', 'is_staff')
    list_filter = ('role', 'is_active_employee', 'is_staff', 'is_superuser')
    search_fields = ('nip', 'username', 'first_name', 'last_name')
    
    fieldsets = UserAdmin.fieldsets + (
        ('Informasi Pegawai', {'fields': ('nip', 'role', 'phone_number', 'manager', 'is_active_employee')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Informasi Pegawai', {'fields': ('nip', 'role', 'phone_number', 'manager', 'is_active_employee')}),
    )

@admin.register(Jobsite)
class JobsiteAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'latitude', 'longitude', 'radius_meters', 'is_active')
    search_fields = ('code', 'name')

@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = ('user', 'jobsite', 'date', 'status', 'check_in_time', 'check_out_time')
    list_filter = ('status', 'date', 'jobsite')
    search_fields = ('user__username', 'user__nip')

@admin.register(Overtime)
class OvertimeAdmin(admin.ModelAdmin):
    list_display = ('applicant', 'hours', 'status', 'approver', 'created_at')
    list_filter = ('status', 'created_at')

admin.site.register(SyncLog)
admin.site.register(SystemSetting)