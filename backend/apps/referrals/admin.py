from django.contrib import admin
from .models import Referral


@admin.register(Referral)
class ReferralAdmin(admin.ModelAdmin):
    list_display = [
        'patient_name', 'destination_facility', 'referring_worker',
        'status', 'risk_level', 'created_at',
    ]
    list_filter = ['status', 'risk_level']
    search_fields = ['patient_name', 'referring_worker', 'destination_facility']
    readonly_fields = ['created_at', 'updated_at', 'completed_at']
