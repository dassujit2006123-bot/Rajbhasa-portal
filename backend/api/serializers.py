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
