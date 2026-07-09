import urllib.request
import urllib.error
import json

payload = {
    "title_hi": "परीक्षण नोटिस",
    "title_en": "Test Notice",
    "content_hi": "यह एक विवरण है",
    "content_en": "This is a description",
    "category": "सामान्य",
    "date_issued": "2026-07-03",
    "created_by": "admin"
}

data = json.dumps(payload).encode('utf-8')
req = urllib.request.Request("http://127.0.0.1:8000/api/notices/", data=data, headers={'Content-Type': 'application/json'})

try:
    with urllib.request.urlopen(req) as response:
        print("Status code:", response.status)
        print("Response:", response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("HTTP Error Status code:", e.code)
    print("Response:", e.read().decode('utf-8'))
except Exception as e:
    print("Error:", e)
