from django.db import models
from django.core.validators import EmailValidator


class Employee(models.Model):
    """Employee model for managing employee records."""

    employee_id = models.CharField(
        max_length=50,
        unique=True,
        help_text="Unique employee identifier"
    )
    full_name = models.CharField(max_length=200)
    email = models.EmailField(
        unique=True,
        validators=[EmailValidator(message="Please provide a valid email address.")]
    )
    department = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.employee_id} - {self.full_name}"


class Attendance(models.Model):
    """Attendance model for tracking daily attendance."""

    STATUS_CHOICES = [
        ('Present', 'Present'),
        ('Absent', 'Absent'),
    ]

    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name='attendance_records'
    )
    date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['employee', 'date']
        ordering = ['-date', 'employee__full_name']

    def __str__(self):
        return f"{self.employee.full_name} - {self.date} - {self.status}"
