from rest_framework import serializers
from .models import Employee, Attendance


class EmployeeSerializer(serializers.ModelSerializer):
    """Serializer for Employee model with validation."""

    attendance_count = serializers.SerializerMethodField(read_only=True)
    present_days = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Employee
        fields = [
            'id', 'employee_id', 'full_name', 'email',
            'department', 'created_at', 'attendance_count', 'present_days'
        ]
        read_only_fields = ['id', 'created_at']

    def get_attendance_count(self, obj):
        return obj.attendance_records.count()

    def get_present_days(self, obj):
        return obj.attendance_records.filter(status='Present').count()

    def validate_employee_id(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Employee ID cannot be empty.")
        # Check for duplicates on create
        if self.instance is None:
            if Employee.objects.filter(employee_id=value).exists():
                raise serializers.ValidationError(
                    f"An employee with ID '{value}' already exists."
                )
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if not value:
            raise serializers.ValidationError("Email cannot be empty.")
        # Check for duplicates on create
        if self.instance is None:
            if Employee.objects.filter(email=value).exists():
                raise serializers.ValidationError(
                    f"An employee with email '{value}' already exists."
                )
        return value

    def validate_full_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Full name cannot be empty.")
        return value

    def validate_department(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Department cannot be empty.")
        return value


class AttendanceSerializer(serializers.ModelSerializer):
    """Serializer for Attendance model with validation."""

    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_id_display = serializers.CharField(source='employee.employee_id', read_only=True)

    class Meta:
        model = Attendance
        fields = [
            'id', 'employee', 'employee_name', 'employee_id_display',
            'date', 'status', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']

    def validate(self, data):
        employee = data.get('employee')
        date = data.get('date')

        if employee and date:
            # Check for duplicate attendance on create
            if self.instance is None:
                if Attendance.objects.filter(employee=employee, date=date).exists():
                    raise serializers.ValidationError({
                        'non_field_errors': [
                            f"Attendance for this employee on {date} has already been marked."
                        ]
                    })
        return data

    def validate_status(self, value):
        if value not in ['Present', 'Absent']:
            raise serializers.ValidationError(
                "Status must be either 'Present' or 'Absent'."
            )
        return value


class DashboardSerializer(serializers.Serializer):
    """Serializer for dashboard summary data."""

    total_employees = serializers.IntegerField()
    present_today = serializers.IntegerField()
    absent_today = serializers.IntegerField()
    not_marked_today = serializers.IntegerField()
    recent_attendance = AttendanceSerializer(many=True)
