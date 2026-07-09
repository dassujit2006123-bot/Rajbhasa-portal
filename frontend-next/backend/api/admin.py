from django.contrib import admin
from .models import Notice, TolicMeeting, DocumentFormat, MiscActivity

@admin.register(Notice)
class NoticeAdmin(admin.ModelAdmin):
    list_display = ('title_hi', 'title_en', 'date_issued', 'category')
    list_filter = ('category', 'date_issued')
    search_fields = ('title_hi', 'title_en', 'content_hi', 'content_en')
    ordering = ('-date_issued',)

@admin.register(TolicMeeting)
class TolicMeetingAdmin(admin.ModelAdmin):
    list_display = ('title_hi', 'title_en', 'date', 'ref_number')
    list_filter = ('date',)
    search_fields = ('title_hi', 'title_en', 'ref_number')

@admin.register(DocumentFormat)
class DocumentFormatAdmin(admin.ModelAdmin):
    list_display = ('title_hi', 'title_en', 'category')
    list_filter = ('category',)
    search_fields = ('title_hi', 'title_en', 'category')

@admin.register(MiscActivity)
class MiscActivityAdmin(admin.ModelAdmin):
    list_display = ('title_hi', 'title_en', 'icon')
    search_fields = ('title_hi', 'title_en', 'desc_hi', 'desc_en')
