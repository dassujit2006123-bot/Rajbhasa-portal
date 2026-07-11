# Location: your_app_directory/views.py
import os
from django.contrib.auth import authenticate, login
from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import SAFE_METHODS, BasePermission, IsAdminUser


class IsAdminOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(
            request.user and request.user.is_authenticated and
            (request.user.is_staff or request.user.is_superuser)
        )

from .models import Notice, TolicMeeting, DocumentFormat, MiscActivity
from .serializers import (
    NoticeSerializer,
    TolicMeetingSerializer,
    DocumentFormatSerializer,
    MiscActivitySerializer
)

# ==========================================
# 1. Login Authentication Endpoint
# ==========================================
class AdminLoginView(APIView):
    def post(self, request):
        # --- DEBUGGING PRINTS ADDED HERE ---
        print("--- LOGIN ATTEMPT RECEIVED ---")
        print("Data from frontend:", request.data)
        
        username = request.data.get('username')
        password = request.data.get('password')
        
        user = authenticate(username=username, password=password)
        
        if user is not None:
            if user.is_active:
                login(request, user)
                role = 'admin' if (user.is_superuser or user.is_staff) else 'user'
                return Response({
                    'status': 'success',
                    'role': role,
                    'username': user.username
                })
            else:
                return Response({
                    'status': 'error',
                    'message': 'यह खाता निष्क्रिय है! कृपया एडमिन अनुमोदन की प्रतीक्षा करें। (This account is inactive! Please wait for admin approval.)'
                }, status=status.HTTP_400_BAD_REQUEST)
        else:
            # --- FIX: Check if the user exists but is just marked inactive ---
            from django.contrib.auth import get_user_model
            User = get_user_model()
            try:
                check_user = User.objects.get(username=username)
                if not check_user.is_active:
                    return Response({
                        'status': 'error',
                        'message': 'यह खाता निष्क्रिय है! कृपया एडमिन अनुमोदन की प्रतीक्षा करें।'
                    }, status=status.HTTP_400_BAD_REQUEST)
            except User.DoesNotExist:
                pass

            return Response({
                'status': 'error',
                'message': 'अमान्य यूज़रनेम या पासवर्ड! (Invalid username or password)'
            }, status=status.HTTP_400_BAD_REQUEST)


# ==========================================
# 2. Signup Registration Endpoint
# ==========================================
class AdminSignupView(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        email = request.data.get('email')
        reg_key = request.data.get('registration_key')
        role = request.data.get('role', 'user')  
        
        expected_key = os.getenv('SIGNUP_SECRET_KEY', 'DRDO-PXE-2026')
        if reg_key != expected_key:
            return Response({
                'status': 'error',
                'message': 'अमान्य पंजीकरण सुरक्षा कोड! (Invalid security registration code)'
            }, status=status.HTTP_400_BAD_REQUEST)
            
        if not username or not password or not email:
            return Response({
                'status': 'error',
                'message': 'कृपया सभी आवश्यक फ़ील्ड भरें।'
            }, status=status.HTTP_400_BAD_REQUEST)
            
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        if User.objects.filter(username=username).exists():
            return Response({
                'status': 'error',
                'message': 'यह यूज़रनेम पहले से मौजूद है! (Username already exists)'
            }, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            if role == 'admin':
                User.objects.create_superuser(username=username, email=email, password=password)
            else:
                user = User.objects.create_user(username=username, email=email, password=password)
                user.is_active = False  # Locked entry point
                user.save()
                
            return Response({
                'status': 'success',
                'message': f'पंजीकरण सफल! ({role.capitalize()} registration successful!)'
            })
        except Exception as e:
            return Response({
                'status': 'error',
                'message': f'पंजीकरण विफल: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ==========================================
# 3. Admin User Approval Endpoint
# ==========================================
class ApproveUserView(APIView):
    permission_classes = [IsAdminUser]  

    def post(self, request):
        user_id = request.data.get('user_id')
        if not user_id:
            return Response({
                'status': 'error',
                'message': 'कृपया user_id प्रदान करें। (Please provide user_id)'
            }, status=status.HTTP_400_BAD_REQUEST)
            
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        try:
            user = User.objects.get(id=user_id)
            user.is_active = True  
            user.save()
            return Response({
                'status': 'success',
                'message': f'उपयोगकर्ता {user.username} को सफलतापूर्वक अनुमति दी गई! (Access granted for {user.username}!)'
            })
        except User.DoesNotExist:
            return Response({
                'status': 'error',
                'message': 'उपयोगकर्ता नहीं मिला! (User not found)'
            }, status=status.HTTP_404_NOT_FOUND)


# ==========================================
# 4. Protected ViewSets for Data Records CRUD
# ==========================================
class NoticeViewSet(viewsets.ModelViewSet):
    queryset = Notice.objects.all().order_by('-date_issued')
    serializer_class = NoticeSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    permission_classes = [IsAdminOrReadOnly]

class TolicMeetingViewSet(viewsets.ModelViewSet):
    queryset = TolicMeeting.objects.all().order_by('-id')
    serializer_class = TolicMeetingSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    permission_classes = [IsAdminOrReadOnly]

class DocumentFormatViewSet(viewsets.ModelViewSet):
    queryset = DocumentFormat.objects.all().order_by('-id')
    serializer_class = DocumentFormatSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    permission_classes = [IsAdminOrReadOnly]

class MiscActivityViewSet(viewsets.ModelViewSet):
    queryset = MiscActivity.objects.all().order_by('-id')
    serializer_class = MiscActivitySerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    permission_classes = [IsAdminOrReadOnly]