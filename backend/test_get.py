import urllib.request
import urllib.error

try:
    with urllib.request.urlopen("http://127.0.0.1:8000/api/notices/") as response:
        print("Status code:", response.status)
        print("Response:", response.read().decode('utf-8'))
except Exception as e:
    print("Error:", e)
