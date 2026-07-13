from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    NoticeViewSet,
    TolicMeetingViewSet,
    DocumentFormatViewSet,
    MiscActivityViewSet,
    AdminLoginView,
    AdminSignupView,
    UserViewSet
)

# Initialize DRF DefaultRouter
router = DefaultRouter()
router.register(r'notices', NoticeViewSet, basename='notice')
router.register(r'tolic', TolicMeetingViewSet, basename='tolic')
router.register(r'formats', DocumentFormatViewSet, basename='format')
router.register(r'misc', MiscActivityViewSet, basename='misc')
router.register(r'users', UserViewSet, basename='user')

# URL Patterns
urlpatterns = [
    # API endpoints
    path('login/', AdminLoginView.as_view(), name='admin-login'),
    path('signup/', AdminSignupView.as_view(), name='admin-signup'),
    path('', include(router.urls)),
]
