from rest_framework import serializers
from django.utils import timezone
from .models import Referral


class ReferralSerializer(serializers.ModelSerializer):
    class Meta:
        model = Referral
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']

    def validate(self, data):
        # Auto-calculate risk level from distance/cost if not explicitly provided
        if not data.get('risk_level'):
            distance = data.get('distance_km') or 0
            cost = float(data.get('transport_cost_usd') or 0)
            if distance >= 50 or cost >= 25:
                data['risk_level'] = Referral.RISK_HIGH
            elif distance >= 20 or cost >= 10:
                data['risk_level'] = Referral.RISK_MEDIUM
            else:
                data['risk_level'] = Referral.RISK_LOW
        return data

    def update(self, instance, validated_data):
        new_status = validated_data.get('status', instance.status)
        terminal = [Referral.STATUS_COMPLETED, Referral.STATUS_FAILED]
        if new_status in terminal and instance.status not in terminal:
            validated_data.setdefault('completed_at', timezone.now())
        return super().update(instance, validated_data)
