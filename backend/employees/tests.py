from datetime import date, timedelta
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from .models import Employee, Attendance


class EmployeeAPITestCase(TestCase):
    """Test suite for Employee API endpoints."""

    def setUp(self):
        self.client = APIClient()
        self.employee_data = {
            'employee_id': 'EMP001',
            'full_name': 'John Doe',
            'email': 'john.doe@example.com',
            'department': 'Engineering'
        }
        self.employee = Employee.objects.create(**self.employee_data)

    def test_list_employees(self):
        response = self.client.get('/api/employees/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_employee(self):
        data = {
            'employee_id': 'EMP002',
            'full_name': 'Jane Smith',
            'email': 'jane.smith@example.com',
            'department': 'Marketing'
        }
        response = self.client.post('/api/employees/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Employee.objects.count(), 2)

    def test_create_duplicate_employee_id(self):
        data = {
            'employee_id': 'EMP001',
            'full_name': 'Another Person',
            'email': 'another@example.com',
            'department': 'HR'
        }
        response = self.client.post('/api/employees/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_duplicate_email(self):
        data = {
            'employee_id': 'EMP003',
            'full_name': 'Another Person',
            'email': 'john.doe@example.com',
            'department': 'HR'
        }
        response = self.client.post('/api/employees/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_missing_fields(self):
        data = {'employee_id': 'EMP004'}
        response = self.client.post('/api/employees/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_invalid_email(self):
        data = {
            'employee_id': 'EMP005',
            'full_name': 'Test User',
            'email': 'not-an-email',
            'department': 'Sales'
        }
        response = self.client.post('/api/employees/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_delete_employee(self):
        response = self.client.delete(f'/api/employees/{self.employee.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Employee.objects.count(), 0)

    def test_delete_nonexistent_employee(self):
        response = self.client.delete('/api/employees/9999/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_search_employees(self):
        response = self.client.get('/api/employees/?search=John')
        self.assertEqual(response.status_code, status.HTTP_200_OK)


class AttendanceAPITestCase(TestCase):
    """Test suite for Attendance API endpoints."""

    def setUp(self):
        self.client = APIClient()
        self.employee = Employee.objects.create(
            employee_id='EMP001',
            full_name='John Doe',
            email='john@example.com',
            department='Engineering'
        )
        self.today = date.today()

    def test_mark_attendance(self):
        data = {
            'employee': self.employee.id,
            'date': str(self.today),
            'status': 'Present'
        }
        response = self.client.post('/api/attendance/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_duplicate_attendance(self):
        Attendance.objects.create(
            employee=self.employee,
            date=self.today,
            status='Present'
        )
        data = {
            'employee': self.employee.id,
            'date': str(self.today),
            'status': 'Absent'
        }
        response = self.client.post('/api/attendance/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_list_attendance(self):
        Attendance.objects.create(
            employee=self.employee,
            date=self.today,
            status='Present'
        )
        response = self.client.get('/api/attendance/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_filter_by_date(self):
        Attendance.objects.create(
            employee=self.employee,
            date=self.today,
            status='Present'
        )
        response = self.client.get(f'/api/attendance/?date={self.today}')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_filter_by_employee(self):
        response = self.client.get(f'/api/attendance/?employee={self.employee.id}')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_invalid_status(self):
        data = {
            'employee': self.employee.id,
            'date': str(self.today),
            'status': 'Late'
        }
        response = self.client.post('/api/attendance/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class DashboardAPITestCase(TestCase):
    """Test suite for Dashboard endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.employee = Employee.objects.create(
            employee_id='EMP001',
            full_name='John Doe',
            email='john@example.com',
            department='Engineering'
        )

    def test_dashboard_summary(self):
        response = self.client.get('/api/dashboard/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('total_employees', response.data)
        self.assertIn('present_today', response.data)
        self.assertIn('absent_today', response.data)
        self.assertIn('not_marked_today', response.data)
        self.assertEqual(response.data['total_employees'], 1)

    def test_departments_list(self):
        response = self.client.get('/api/departments/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('Engineering', response.data)
