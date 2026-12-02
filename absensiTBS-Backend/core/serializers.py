from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, Attendance, Overtime, Jobsite

# Serializer User / Profile
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'nip', 'first_name', 'last_name', 'email', 'phone_number', 'role', 'manager']

# Serializer Login
class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(username=data['username'], password=data['password'])
        if not user or not user.is_active:
            raise serializers.ValidationError("Username atau Password salah!")
        return {'user': user}

# Serializer Jobsite
class JobsiteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Jobsite
        fields = '__all__'

# Serializer Presensi (Attendance)
class AttendanceSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source='user', read_only=True)

    class Meta:
        model = Attendance
        fields = '__all__'
        read_only_fields = ['user', 'date', 'status']

# Serializer Lembur (Overtime)
class OvertimeSerializer(serializers.ModelSerializer):
    applicant_detail = UserSerializer(source='applicant', read_only=True)

    class Meta:
        model = Overtime
        fields = '__all__'
        read_only_fields = ['applicant', 'status', 'approver', 'approved_at']