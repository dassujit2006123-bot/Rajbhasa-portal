from django.db import models
from django.utils import timezone

# 1. Circulars & Notice Board Model
class Notice(models.Model):
    title_hi = models.CharField(max_length=255, verbose_name="शीर्षक (Hindi)")
    title_en = models.CharField(max_length=255, verbose_name="Title (English)")
    content_hi = models.TextField(verbose_name="विवरण (Hindi)")
    content_en = models.TextField(verbose_name="Content (English)")
    date_issued = models.DateField(default=timezone.now, verbose_name="जारी करने की तिथि")
    category = models.CharField(max_length=100, default="general", verbose_name="श्रेणी (e.g. general, circular)")
    created_by = models.CharField(max_length=150, default="admin", verbose_name="निर्माता (Created By)")
    
    attachment_1 = models.FileField(upload_to='notices/', blank=True, null=True, verbose_name="संलग्नक 1 (PDF/Doc)")
    attachment_2 = models.FileField(upload_to='notices/', blank=True, null=True, verbose_name="संलग्नक 2 (PDF/Doc)")

    def __str__(self):
        return f"{self.title_hi} / {self.title_en}"

# 2. Town Official Language Implementation Committee (TOLIC) Model
class TolicMeeting(models.Model):
    title_hi = models.CharField(max_length=255, verbose_name="बैठक / एजेंडा शीर्षक (Hindi)")
    title_en = models.CharField(max_length=255, verbose_name="Meeting / Agenda Title (English)")
    date = models.CharField(max_length=100, verbose_name="दिनांक (Hindi/English text format)")
    ref_number = models.CharField(max_length=100, verbose_name="संदर्भ संख्या (Reference Number)")
    
    attachment = models.FileField(upload_to='tolic/', blank=True, null=True, verbose_name="एजेंडा / कार्यवृत्त फाइल")

    def __str__(self):
        return f"{self.title_hi} ({self.ref_number})"

# 3. Document Templates & Formats Model
class DocumentFormat(models.Model):
    title_hi = models.CharField(max_length=255, verbose_name="प्रारूप नाम (Hindi)")
    title_en = models.CharField(max_length=255, verbose_name="Format Name (English)")
    category = models.CharField(max_length=100, verbose_name="श्रेणी (e.g. om, correspondence, report)")
    description_hi = models.TextField(blank=True, default='', verbose_name="विवरण (Hindi)")
    description_en = models.TextField(blank=True, default='', verbose_name="Description (English)")
    file_size = models.CharField(max_length=50, blank=True, default='120 KB', verbose_name="File Size")
    
    file = models.FileField(upload_to='formats/', blank=True, null=True, verbose_name="प्रारूप फाइल (Template)")

    def __str__(self):
        return f"{self.title_hi} ({self.category})"

# 4. Miscellaneous Activities Model
class MiscActivity(models.Model):
    title_hi = models.CharField(max_length=255, verbose_name="गतिविधि नाम (Hindi)")
    title_en = models.CharField(max_length=255, verbose_name="Activity Name (English)")
    desc_hi = models.TextField(verbose_name="विवरण (Hindi)")
    desc_en = models.TextField(verbose_name="Description (English)")
    icon = models.CharField(max_length=100, default="fa-solid fa-shapes", verbose_name="CSS आइकन क्लास")
    
    attachment = models.FileField(upload_to='misc/', blank=True, null=True, verbose_name="रिपोर्ट / फाइल")

    def __str__(self):
        return f"{self.title_hi} / {self.title_en}"
