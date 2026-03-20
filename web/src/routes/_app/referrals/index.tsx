import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useRef } from 'react'
import { type LucideIcon, Plus, Search, MoreHorizontal, ClipboardList, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import {
  referralApi,
  STATUS_LABELS,
  RISK_LABELS,
  statusClass,
  riskClass,
  type Referral,
} from '@/lib/referrals'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { toast } from 'sonner'

const GREEN = '#1B4332'

export const Route = createFileRoute('/_app/referrals/')({
  validateSearch: (search) => ({
    status: (search.status as string) || '',
    risk_level: (search.risk_level as string) || '',
    search: (search.search as string) || '',
  }),
  component: ReferralsPage,
})

// ── Stat card ──────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  color: string
}

function StatCard({ label, value, icon: Icon, color }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
              {label}
            </p>
            <p className="text-2xl font-bold mt-1" style={{ color }}>
              {value}
            </p>
          </div>
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${color}18` }}
          >
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────

function ReferralsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const filters = Route.useSearch()
  const [searchInput, setSearchInput] = useState(filters.search)
  const [deleteTarget, setDeleteTarget] = useState<Referral | null>(null)
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { data: stats } = useQuery({
    queryKey: ['referrals', 'stats'],
    queryFn: () => referralApi.stats(),
  })

  const { data: referrals = [], isPending: isLoading } = useQuery({
    queryKey: ['referrals', 'list', filters],
    queryFn: () => referralApi.list(filters),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => referralApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] })
      toast.success('Referral deleted')
      setDeleteTarget(null)
    },
  })

  const updateFilter = (key: string, value: string) => {
    navigate({ to: '/referrals', search: { ...filters, [key]: value } })
  }

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    searchTimeoutRef.current = setTimeout(() => {
      navigate({ to: '/referrals', search: { ...filters, search: value } })
    }, 300)
  }

  return (
    <div className="flex flex-1 flex-col gap-4 py-4 md:gap-6 md:py-6">
      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-3 px-4 lg:px-6">
        <div>
          <h1 className="font-serif text-2xl" style={{ color: GREEN }}>
            Referrals
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track every patient from referral to confirmed care
          </p>
        </div>
        <Button
          onClick={() => navigate({ to: '/referrals/new' })}
          className="shrink-0 text-white"
          style={{ backgroundColor: GREEN }}
        >
          <Plus className="w-4 h-4 mr-1.5" />
          New Referral
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-4 lg:px-6">
        <StatCard label="Total" value={stats?.total ?? '–'} icon={ClipboardList} color={GREEN} />
        <StatCard label="Pending" value={stats?.pending ?? '–'} icon={Clock} color="#D97706" />
        <StatCard label="High Risk" value={stats?.high_risk ?? '–'} icon={AlertTriangle} color="#DC2626" />
        <StatCard label="Completed" value={stats?.completed ?? '–'} icon={CheckCircle2} color="#16A34A" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 px-4 lg:px-6">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search patient, worker, facility…"
            className="pl-8 w-64"
          />
        </div>
        <Select
          value={filters.status || 'all'}
          onValueChange={(v) => updateFilter('status', v === 'all' ? '' : v)}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_transit">In Transit</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.risk_level || 'all'}
          onValueChange={(v) => updateFilter('risk_level', v === 'all' ? '' : v)}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All risk levels" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All risk levels</SelectItem>
            <SelectItem value="low">Low risk</SelectItem>
            <SelectItem value="medium">Medium risk</SelectItem>
            <SelectItem value="high">High risk</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="px-4 lg:px-6 min-w-0">
        <div className="rounded-lg border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>Patient</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead className="hidden md:table-cell">Referred By</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead className="hidden lg:table-cell">Date</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <TableCell key={j}>
                          <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : referrals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-16 text-muted-foreground text-sm">
                      <ClipboardList className="w-8 h-8 mx-auto mb-3 opacity-30" />
                      No referrals found. Create the first one.
                    </TableCell>
                  </TableRow>
                ) : (
                  referrals.map((r) => (
                    <TableRow
                      key={r.id}
                      className="cursor-pointer hover:bg-muted/30"
                      onClick={() =>
                        navigate({ to: '/referrals/$id', params: { id: String(r.id) } })
                      }
                    >
                      <TableCell>
                        <div className="font-medium text-sm">{r.patient_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {[
                            r.patient_sex ? r.patient_sex.charAt(0).toUpperCase() : null,
                            r.patient_age ? `${r.patient_age}y` : null,
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm max-w-[160px] truncate">
                          {r.destination_facility}
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="text-sm max-w-[140px] truncate">{r.referring_worker}</div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusClass(r.status)}`}
                        >
                          {STATUS_LABELS[r.status]}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${riskClass(r.risk_level)}`}
                        >
                          {RISK_LABELS[r.risk_level]}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground whitespace-nowrap">
                        {new Date(r.created_at).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </TableCell>
                      <TableCell
                        onClick={(e) => e.stopPropagation()}
                        className="text-right"
                      >
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              aria-label="Actions"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                navigate({
                                  to: '/referrals/$id',
                                  params: { id: String(r.id) },
                                })
                              }
                            >
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setDeleteTarget(r)}
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete referral?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the referral for{' '}
              <strong>{deleteTarget?.patient_name}</strong>. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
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
