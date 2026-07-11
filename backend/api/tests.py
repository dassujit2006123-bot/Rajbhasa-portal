from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIRequestFactory, force_authenticate

from .views import NoticeViewSet, ApproveUserView


class NoticePermissionTests(TestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.user_model = get_user_model()
        self.regular_user = self.user_model.objects.create_user(
            username='employee1',
            email='employee@example.com',
            password='password123'
        )
        self.admin_user = self.user_model.objects.create_superuser(
            username='admin1',
            email='admin@example.com',
            password='password123'
        )
        self.payload = {
            'title_hi': 'नया परिपत्र',
            'title_en': 'New circular',
            'content_hi': 'विवरण',
            'content_en': 'Details',
            'date_issued': '2026-07-11',
            'category': 'general',
            'created_by': 'admin1',
        }

    def test_regular_user_can_view_notices_but_not_create(self):
        list_request = self.factory.get('/api/notices/')
        force_authenticate(list_request, self.regular_user)
        list_response = NoticeViewSet.as_view({'get': 'list'})(list_request)
        self.assertEqual(list_response.status_code, 200)

        create_request = self.factory.post('/api/notices/', self.payload, format='json')
        force_authenticate(create_request, self.regular_user)
        create_response = NoticeViewSet.as_view({'post': 'create'})(create_request)
        self.assertEqual(create_response.status_code, 403)

    def test_public_user_can_list_notices_without_auth(self):
        list_request = self.factory.get('/api/notices/')
        list_response = NoticeViewSet.as_view({'get': 'list'})(list_request)
        self.assertEqual(list_response.status_code, 200)

    def test_admin_can_create_notice(self):
        create_request = self.factory.post('/api/notices/', self.payload, format='json')
        force_authenticate(create_request, self.admin_user)
        create_response = NoticeViewSet.as_view({'post': 'create'})(create_request)
        self.assertEqual(create_response.status_code, 201)

    def test_admin_can_approve_a_user(self):
        approve_request = self.factory.post('/api/approve-user/', {'user_id': self.regular_user.id}, format='json')
        force_authenticate(approve_request, self.admin_user)
        approve_response = ApproveUserView.as_view()(approve_request)
        self.assertEqual(approve_response.status_code, 200)
        self.regular_user.refresh_from_db()
        self.assertTrue(self.regular_user.is_active)
