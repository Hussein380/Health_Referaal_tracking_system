from django.db import models


class Referral(models.Model):
    STATUS_PENDING = 'pending'
    STATUS_IN_TRANSIT = 'in_transit'
    STATUS_COMPLETED = 'completed'
    STATUS_FAILED = 'failed'
    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_IN_TRANSIT, 'In Transit'),
        (STATUS_COMPLETED, 'Completed'),
        (STATUS_FAILED, 'Failed'),
    ]

    RISK_LOW = 'low'
    RISK_MEDIUM = 'medium'
    RISK_HIGH = 'high'
    RISK_CHOICES = [
        (RISK_LOW, 'Low'),
        (RISK_MEDIUM, 'Medium'),
        (RISK_HIGH, 'High'),
    ]

    SEX_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]

    # Patient information
    patient_name = models.CharField(max_length=200)
    patient_age = models.PositiveIntegerField(null=True, blank=True)
    patient_sex = models.CharField(max_length=10, choices=SEX_CHOICES, blank=True)
    patient_phone = models.CharField(max_length=20, blank=True)

    # Referral details
    referring_worker = models.CharField(max_length=200)
    referring_facility = models.CharField(max_length=200)
    destination_facility = models.CharField(max_length=200)
    reason = models.TextField()

    # Risk factors
    distance_km = models.FloatField(null=True, blank=True)
    transport_cost_usd = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True
    )
    risk_level = models.CharField(
        max_length=10, choices=RISK_CHOICES, default=RISK_LOW
    )

    # Status tracking
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING
    )

    # Notes
    notes = models.TextField(blank=True)
    follow_up_notes = models.TextField(blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.patient_name} -> {self.destination_facility} ({self.status})"
