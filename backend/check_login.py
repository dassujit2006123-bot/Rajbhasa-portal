import urllib.request
import urllib.error
import json

for username, password in [
    ('drdo_admin', 'Drdo@2026!'),
    ('drdo_user', 'User@2026!'),
]:
    url = 'http://127.0.0.1:8000/api/login/'
    data = json.dumps({'username': username, 'password': password}).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            body = r.read().decode('utf-8', 'backslashreplace')
            print(username, '=>', r.status, body)
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8', 'backslashreplace')
        print(username, 'HTTP', e.code, body)
    except Exception as e:
        print(username, 'ERR', type(e).__name__, e)
