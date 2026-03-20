from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend
from .models import Referral
from .serializers import ReferralSerializer


class ReferralViewSet(viewsets.ModelViewSet):
    queryset = Referral.objects.all()
    serializer_class = ReferralSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'risk_level']
    search_fields = ['patient_name', 'referring_worker', 'destination_facility']
    ordering_fields = ['created_at', 'patient_name', 'status', 'risk_level']
    ordering = ['-created_at']

    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        qs = self.get_queryset()
        return Response({
            'total': qs.count(),
            'pending': qs.filter(status=Referral.STATUS_PENDING).count(),
            'in_transit': qs.filter(status=Referral.STATUS_IN_TRANSIT).count(),
            'completed': qs.filter(status=Referral.STATUS_COMPLETED).count(),
            'failed': qs.filter(status=Referral.STATUS_FAILED).count(),
            'high_risk': qs.filter(risk_level=Referral.RISK_HIGH).count(),
        })
