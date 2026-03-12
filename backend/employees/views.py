from datetime import date
from rest_framework import viewsets, status, generics
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Q
from .models import Employee, Attendance
from .serializers import EmployeeSerializer, AttendanceSerializer, DashboardSerializer


class EmployeeViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Employee CRUD operations.
    Supports: list, create, retrieve, delete.
    """
    queryset = Employee.objects.all()
    serializer_class = EmployeeSerializer
    http_method_names = ['get', 'post', 'delete', 'head', 'options']

    def get_queryset(self):
        queryset = Employee.objects.all()
        search = self.request.query_params.get('search', None)
        department = self.request.query_params.get('department', None)

        if search:
            queryset = queryset.filter(
                Q(full_name__icontains=search) |
                Q(employee_id__icontains=search) |
                Q(email__icontains=search)
            )
        if department:
            queryset = queryset.filter(department__iexact=department)

        return queryset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(
            {
                'message': 'Employee created successfully.',
                'data': serializer.data
            },
            status=status.HTTP_201_CREATED
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        employee_name = instance.full_name
        self.perform_destroy(instance)
        return Response(
            {'message': f'Employee "{employee_name}" deleted successfully.'},
            status=status.HTTP_200_OK
        )


class AttendanceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Attendance operations.
    Supports: list, create.
    """
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer
    http_method_names = ['get', 'post', 'head', 'options']

    def get_queryset(self):
        queryset = Attendance.objects.select_related('employee').all()
        employee_id = self.request.query_params.get('employee', None)
        date_from = self.request.query_params.get('date_from', None)
        date_to = self.request.query_params.get('date_to', None)
        date_exact = self.request.query_params.get('date', None)
        status_filter = self.request.query_params.get('status', None)

        if employee_id:
            queryset = queryset.filter(employee_id=employee_id)
        if date_exact:
            queryset = queryset.filter(date=date_exact)
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)
        if status_filter:
            queryset = queryset.filter(status__iexact=status_filter)

        return queryset

    def create(self, request, *args, **kwargs):
        # Support bulk creation
        data = request.data
        if isinstance(data, list):
            serializer = self.get_serializer(data=data, many=True)
        else:
            serializer = self.get_serializer(data=data)

        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(
            {
                'message': 'Attendance marked successfully.',
                'data': serializer.data
            },
            status=status.HTTP_201_CREATED
        )


@api_view(['GET'])
def dashboard_summary(request):
    """Dashboard summary endpoint with key HR metrics."""
    today = date.today()
    total_employees = Employee.objects.count()

    today_attendance = Attendance.objects.filter(date=today)
    present_today = today_attendance.filter(status='Present').count()
    absent_today = today_attendance.filter(status='Absent').count()
    not_marked_today = total_employees - (present_today + absent_today)

    recent_attendance = Attendance.objects.select_related('employee').all()[:10]

    data = {
        'total_employees': total_employees,
        'present_today': present_today,
        'absent_today': absent_today,
        'not_marked_today': not_marked_today,
        'recent_attendance': AttendanceSerializer(recent_attendance, many=True).data,
    }

    return Response(data)


@api_view(['GET'])
def departments_list(request):
    """Get list of unique departments."""
    departments = Employee.objects.values_list(
        'department', flat=True
    ).distinct().order_by('department')
    return Response(list(departments))
