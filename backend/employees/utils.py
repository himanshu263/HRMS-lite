from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from django.http import Http404
from django.core.exceptions import ValidationError


def custom_exception_handler(exc, context):
    """Custom exception handler for consistent error responses."""
    response = exception_handler(exc, context)

    if response is not None:
        # Restructure error response
        custom_data = {
            'error': True,
            'status_code': response.status_code,
        }

        if isinstance(response.data, dict):
            errors = {}
            for field, messages in response.data.items():
                if isinstance(messages, list):
                    errors[field] = messages
                else:
                    errors[field] = [str(messages)]
            custom_data['errors'] = errors
        elif isinstance(response.data, list):
            custom_data['errors'] = {'detail': response.data}
        else:
            custom_data['errors'] = {'detail': [str(response.data)]}

        response.data = custom_data

    return response
