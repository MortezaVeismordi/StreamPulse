from rest_framework.views import exception_handler
from rest_framework.response import Response

def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        code = getattr(exc, 'default_code', 'error')
        if hasattr(exc, 'get_codes'):
            code = exc.get_codes()
        response.data = {
            'error': {
                'code': str(code).upper() if isinstance(code, str) else 'VALIDATION_ERROR',
                'message': str(exc),
                'details': response.data
            }
        }
    return response
