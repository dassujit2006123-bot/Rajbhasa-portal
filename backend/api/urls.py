# Location: your_app_directory/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AdminLoginView, 
    AdminSignupView, 
    ApproveUserView,
    NoticeViewSet,
    TolicMeetingViewSet,
    DocumentFormatViewSet,
    MiscActivityViewSet
)

# Create a router for your CRUD ViewSets
router = DefaultRouter()
router.register(r'notices', NoticeViewSet, basename='notice')
router.register(r'tolic-meetings', TolicMeetingViewSet, basename='tolic-meeting')
router.register(r'document-formats', DocumentFormatViewSet, basename='document-format')
router.register(r'misc-activities', MiscActivityViewSet, basename='misc-activity')

urlpatterns = [
    # Authentication & Approval Functional API Paths
    path('login/', AdminLoginView.as_view(), name='admin-login'),
    path('signup/', AdminSignupView.as_view(), name='admin-signup'),
    path('approve-user/', ApproveUserView.as_view(), name='approve-user'),
    
    # Automatically include all CRUD ViewSet endpoints (e.g., api/notices/)
    path('', include(router.urls)),
]