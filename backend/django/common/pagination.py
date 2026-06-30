from rest_framework.pagination import CursorPagination, PageNumberPagination

class CursorPaginationWithCount(CursorPagination):
    page_size = 20
    ordering = '-created_at'

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100
