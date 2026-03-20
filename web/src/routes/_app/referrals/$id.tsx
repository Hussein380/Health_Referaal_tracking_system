import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ArrowLeft, MapPin, User, Building2, AlertTriangle, Truck, ClipboardList, Phone } from 'lucide-react'
import {
  referralApi,
  STATUS_LABELS,
  RISK_LABELS,
  statusClass,
  riskClass,
  type ReferralStatus,
} from '@/lib/referrals'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { toast } from 'sonner'

const GREEN = '#1B4332'

export const Route = createFileRoute('/_app/referrals/$id')({
  component: ReferralDetailPage,
})

function ReferralDetailPage() {
  const navigate = useNavigate()
  const { id } = Route.useParams()
  const queryClient = useQueryClient()
  const referralId = Number(id)

  const [newStatus, setNewStatus] = useState<ReferralStatus | ''>('')
  const [followUpNotes, setFollowUpNotes] = useState('')
  const [showDelete, setShowDelete] = useState(false)

  const { data: referral, isPending, isError } = useQuery({
    queryKey: ['referrals', referralId],
    queryFn: () => referralApi.get(referralId),
  })

  const updateMutation = useMutation({
    mutationFn: (data: { status?: ReferralStatus; follow_up_notes?: string }) =>
      referralApi.update(referralId, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] })
      toast.success('Referral updated')
      setNewStatus('')
      setFollowUpNotes(updated.follow_up_notes || '')
    },
    onError: () => {
      toast.error('Failed to update referral')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => referralApi.delete(referralId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] })
      toast.success('Referral deleted')
      navigate({ to: '/referrals' })
    },
    onError: () => {
      toast.error('Failed to delete referral')
    },
  })

  const handleUpdate = () => {
    const payload: { status?: ReferralStatus; follow_up_notes?: string } = {}
    if (newStatus) payload.status = newStatus
    if (followUpNotes !== (referral?.follow_up_notes ?? '')) {
      payload.follow_up_notes = followUpNotes
    }
    if (Object.keys(payload).length === 0) return
    updateMutation.mutate(payload)
  }

  if (isPending) {
    return (
      <div className="flex flex-1 flex-col gap-6 py-4 md:py-6 max-w-3xl">
        <div className="px-4 lg:px-6 flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !referral) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16">
        <ClipboardList className="w-10 h-10 text-muted-foreground opacity-40" />
        <p className="text-sm text-muted-foreground">Referral not found.</p>
        <Button variant="outline" onClick={() => navigate({ to: '/referrals' })}>
          Back to Referrals
        </Button>
      </div>
    )
  }

  const activeStatus = (newStatus || referral.status) as ReferralStatus
  const isTerminal = referral.status === 'completed' || referral.status === 'failed'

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

      {/* Header */}
      <div className="px-4 lg:px-6 flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl" style={{ color: GREEN }}>
              {referral.patient_name}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {[
                referral.patient_sex
                  ? referral.patient_sex.charAt(0).toUpperCase() + referral.patient_sex.slice(1)
                  : null,
                referral.patient_age ? `${referral.patient_age} years` : null,
                referral.patient_phone || null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusClass(referral.status)}`}
            >
              {STATUS_LABELS[referral.status]}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${riskClass(referral.risk_level)}`}
            >
              {RISK_LABELS[referral.risk_level]} risk
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Created{' '}
          {new Date(referral.created_at).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          })}
          {referral.completed_at
            ? ` · Closed ${new Date(referral.completed_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}`
            : ''}
        </p>
      </div>

      <div className="flex flex-col gap-5 px-4 lg:px-6">
        {/* Referral Route */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2" style={{ color: GREEN }}>
              <Truck className="w-4 h-4" />
              Referral Route
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">From</p>
                <div className="flex items-start gap-1.5">
                  <Building2 className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{referral.referring_facility}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{referral.referring_worker}</p>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">To</p>
                <div className="flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
                  <p className="text-sm font-medium">{referral.destination_facility}</p>
                </div>
              </div>
            </div>
            <Separator />
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Reason</p>
              <p className="text-sm">{referral.reason}</p>
            </div>
          </CardContent>
        </Card>

        {/* Transport & Risk */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2" style={{ color: GREEN }}>
              <AlertTriangle className="w-4 h-4" />
              Transport & Risk
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Distance</p>
                <p className="text-sm font-medium">
                  {referral.distance_km != null ? `${referral.distance_km} km` : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Est. Transport Cost</p>
                <p className="text-sm font-medium">
                  {referral.transport_cost_usd != null ? `$${referral.transport_cost_usd}` : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Risk Level</p>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${riskClass(referral.risk_level)}`}
                >
                  {RISK_LABELS[referral.risk_level]}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Patient contact */}
        {(referral.patient_phone) ? (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2" style={{ color: GREEN }}>
                <User className="w-4 h-4" />
                Patient Contact
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{referral.patient_phone}</span>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* Notes */}
        {referral.notes ? (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold" style={{ color: GREEN }}>
                Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{referral.notes}</p>
            </CardContent>
          </Card>
        ) : null}

        {/* Status update */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold" style={{ color: GREEN }}>
              Update Status
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {isTerminal ? (
              <p className="text-sm text-muted-foreground">
                This referral is <strong>{STATUS_LABELS[referral.status].toLowerCase()}</strong> and can no longer be updated.
              </p>
            ) : (
              <>
                <div>
                  <p className="text-sm font-medium mb-2">Status</p>
                  <Select
                    value={newStatus || referral.status}
                    onValueChange={(v) => setNewStatus(v as ReferralStatus)}
                  >
                    <SelectTrigger className="w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_transit">In Transit</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Follow-up Notes</p>
                  <Textarea
                    placeholder="Add notes about the patient's progress, barriers encountered, outcome…"
                    className="min-h-[80px]"
                    value={followUpNotes || referral.follow_up_notes}
                    onChange={(e) => setFollowUpNotes(e.target.value)}
                  />
                </div>
                <div className="flex justify-end">
                  <Button
                    onClick={handleUpdate}
                    disabled={
                      updateMutation.isPending ||
                      (!newStatus && followUpNotes === (referral.follow_up_notes ?? ''))
                    }
                    className="text-white"
                    style={{ backgroundColor: GREEN }}
                  >
                    {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
                  </Button>
                </div>
              </>
            )}

            {/* Follow-up notes for terminal referrals */}
            {isTerminal && referral.follow_up_notes ? (
              <>
                <Separator />
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Follow-up Notes
                  </p>
                  <p className="text-sm whitespace-pre-wrap">{referral.follow_up_notes}</p>
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>

        {/* Danger zone */}
        <div className="flex justify-end pb-6">
          <Button
            variant="outline"
            className="text-destructive border-destructive/30 hover:bg-destructive/5"
            onClick={() => setShowDelete(true)}
          >
            Delete Referral
          </Button>
        </div>
      </div>

      {/* Delete dialog */}
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete referral?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the referral for{' '}
              <strong>{referral.patient_name}</strong>. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
