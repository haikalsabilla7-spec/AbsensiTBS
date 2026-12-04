from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from core.views import (
    JobsiteViewSet,
    OvertimeViewSet,
    approve_overtime,
    check_in_view,
    check_out_view,
    list_attendance_view,
    list_overtime_requests,
    list_work_progress,
    login_view,
    request_overtime,
    server_time_view,
    submit_work_progress,
    user_management_view,
    today_status_view,
)

router = DefaultRouter()
router.register(r'jobsites', JobsiteViewSet)
router.register(r'overtimes', OvertimeViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/today-status/', today_status_view, name='today-status'),

    # Server Time Anchor
    path('api/server-time/', server_time_view, name='server-time'),

    # Auth & Users
    path('api/login/', login_view, name='login'),
    path('api/users/', user_management_view, name='user-management'),

    # Attendance
    path('api/check-in/', check_in_view, name='check-in'),
    path('api/check-out/', check_out_view, name='check-out'),
    path('api/attendance/list/', list_attendance_view, name='list-attendance'),

    # Work Progress
    path('api/work-progress/submit/', submit_work_progress, name='work-progress-submit'),
    path('api/work-progress/list/', list_work_progress, name='work-progress-list'),

    # Overtime
    path('api/overtime/request/', request_overtime, name='overtime-request'),
    path('api/overtime/list/', list_overtime_requests, name='overtime-list'),
    path('api/overtime/approve/', approve_overtime, name='overtime-approve'),

    # ViewSets
    path('api/', include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)