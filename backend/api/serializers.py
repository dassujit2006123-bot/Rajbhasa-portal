from rest_framework import serializers
from .models import Notice, TolicMeeting, DocumentFormat, MiscActivity

class NoticeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notice
        fields = '__all__'

class TolicMeetingSerializer(serializers.ModelSerializer):
    class Meta:
        model = TolicMeeting
        fields = '__all__'

class DocumentFormatSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentFormat
        fields = '__all__'

class MiscActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = MiscActivity
        fields = '__all__'

from django.contrib.auth import get_user_model
User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'is_superuser', 'is_staff', 'date_joined', 'role']

    def get_role(self, obj):
        return 'admin' if (obj.is_superuser or obj.is_staff) else 'user'

