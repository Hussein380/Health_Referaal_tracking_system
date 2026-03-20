import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { referralApi, computeRisk } from '@/lib/referrals'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

const GREEN = '#1B4332'

const schema = z.object({
  patient_name: z.string().min(1, 'Patient name is required'),
  patient_age: z.string().optional(),
  patient_sex: z.string().optional(),
  patient_phone: z.string().optional(),
  referring_worker: z.string().min(1, 'Referring worker name is required'),
  referring_facility: z.string().min(1, 'Referring facility is required'),
  destination_facility: z.string().min(1, 'Destination facility is required'),
  reason: z.string().min(1, 'Reason for referral is required'),
  distance_km: z.string().optional(),
  transport_cost_usd: z.string().optional(),
  risk_level: z.enum(['low', 'medium', 'high']),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export const Route = createFileRoute('/_app/referrals/new')({
  component: NewReferralPage,
})

function NewReferralPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      patient_name: '',
      patient_age: '',
      patient_sex: '',
      patient_phone: '',
      referring_worker: '',
      referring_facility: '',
      destination_facility: '',
      reason: '',
      distance_km: '',
      transport_cost_usd: '',
      risk_level: 'low',
      notes: '',
    },
  })

  // Auto-calculate risk level from distance and cost
  const distanceKm = form.watch('distance_km')
  const costUsd = form.watch('transport_cost_usd')

  useEffect(() => {
    const d = parseFloat(distanceKm || '0') || 0
    const c = parseFloat(costUsd || '0') || 0
    if (d > 0 || c > 0) {
      form.setValue('risk_level', computeRisk(d, c), { shouldValidate: false })
    }
  }, [distanceKm, costUsd, form])

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      referralApi.create({
        patient_name: values.patient_name,
        patient_age: values.patient_age ? parseInt(values.patient_age) : null,
        patient_sex: values.patient_sex || '',
        patient_phone: values.patient_phone || '',
        referring_worker: values.referring_worker,
        referring_facility: values.referring_facility,
        destination_facility: values.destination_facility,
        reason: values.reason,
        distance_km: values.distance_km ? parseFloat(values.distance_km) : null,
        transport_cost_usd: values.transport_cost_usd || null,
        risk_level: values.risk_level,
        notes: values.notes || '',
        status: 'pending',
      }),
    onSuccess: (referral) => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] })
      toast.success('Referral created')
      navigate({ to: '/referrals/$id', params: { id: String(referral.id) } })
    },
    onError: () => {
      toast.error('Failed to create referral. Please try again.')
    },
  })

  const onSubmit = (values: FormValues) => {
    mutation.mutate(values)
  }

  return (
    <div className="flex flex-1 flex-col gap-6 py-4 md:py-6 max-w-3xl">
      {/* Back */}
      <div className="px-4 lg:px-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({ to: '/referrals' })}
          className="gap-1.5 -ml-2 text-muted-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Referrals
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5 px-4 lg:px-6">

          {/* Patient Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold" style={{ color: GREEN }}>
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="patient_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Amina Hassan" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="patient_age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 34" min={0} max={120} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="patient_sex"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sex</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="patient_phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="+254 712 000 000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Referral Details */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold" style={{ color: GREEN }}>
                Referral Details
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="referring_worker"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Referring Worker <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Nurse Alice Wanjiku" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="referring_facility"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Referring Facility <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Kibera Community Health Centre" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="destination_facility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Destination Facility <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Kenyatta National Hospital" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason for Referral <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the clinical reason for this referral…"
                        className="min-h-[80px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Risk Factors */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold" style={{ color: GREEN }}>
                Risk Factors
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="distance_km"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Distance to Facility (km)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 45" min={0} step="0.1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="transport_cost_usd"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estimated Transport Cost (USD)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 12.50" min={0} step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="risk_level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Risk Level</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-48">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low — short distance, affordable</SelectItem>
                        <SelectItem value="medium">Medium — moderate distance or cost</SelectItem>
                        <SelectItem value="high">High — long distance or costly</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Auto-calculated from distance and cost. You can override.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold" style={{ color: GREEN }}>
                Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any additional context, e.g. patient has no transport, needs escort…"
                        className="min-h-[80px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 justify-end pb-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: '/referrals' })}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="text-white"
              style={{ backgroundColor: GREEN }}
            >
              {mutation.isPending ? 'Creating…' : 'Create Referral'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
