import os
from django.contrib.auth import authenticate
from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Notice, TolicMeeting, DocumentFormat, MiscActivity
from .serializers import (
    NoticeSerializer,
    TolicMeetingSerializer,
    DocumentFormatSerializer,
    MiscActivitySerializer
)

# 1. Login Authentication Endpoint
class AdminLoginView(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        from django.contrib.auth import get_user_model
        User = get_user_model()

        if not username or not password:
            return Response({
                'status': 'error',
                'message': 'कृपया यूज़रनेम और पासवर्ड दर्ज करें। (Please enter username and password.)'
            }, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(username=username, password=password)

        if user is None:
            return Response({
                'status': 'error',
                'message': 'अमान्य यूज़रनेम या पासवर्ड! (Invalid username or password)'
            }, status=status.HTTP_400_BAD_REQUEST)

        if not user.is_active:
            return Response({
                'status': 'error',
                'message': 'यह खाता निष्क्रिय है! कृपया प्रशासक से संपर्क करें। (This account is inactive. Please contact admin.)'
            }, status=status.HTTP_400_BAD_REQUEST)

        role = 'admin' if (user.is_superuser or user.is_staff) else 'user'
        return Response({
            'status': 'success',
            'role': role,
            'username': user.username
        })

# 2. Signup Registration Endpoint
class AdminSignupView(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        email = request.data.get('email')
        reg_key = request.data.get('registration_key')
        role = request.data.get('role', 'user')

        # Verify the security registration code (customizable in .env)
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
                user.is_active = True
                user.save()

            return Response({
                'status': 'success',
                'message': 'पंजीकरण सफल! अब आप लॉगिन कर सकते हैं। (Registration successful!)'
            })
        except Exception as e:
            return Response({
                'status': 'error',
                'message': f'पंजीकरण विफल: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# 2. ViewSets for CRUD Operations (Support file parsing and upload)
class NoticeViewSet(viewsets.ModelViewSet):
    queryset = Notice.objects.all().order_by('-date_issued')
    serializer_class = NoticeSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser) # Supports attachment uploads and JSON payloads

class TolicMeetingViewSet(viewsets.ModelViewSet):
    queryset = TolicMeeting.objects.all().order_by('-id')
    serializer_class = TolicMeetingSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)

class DocumentFormatViewSet(viewsets.ModelViewSet):
    queryset = DocumentFormat.objects.all().order_by('-id')
    serializer_class = DocumentFormatSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)

class MiscActivityViewSet(viewsets.ModelViewSet):
    queryset = MiscActivity.objects.all().order_by('-id')
    serializer_class = MiscActivitySerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)
