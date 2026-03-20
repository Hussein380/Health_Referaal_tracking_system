import { api } from './api'

export type ReferralStatus = 'pending' | 'in_transit' | 'completed' | 'failed'
export type RiskLevel = 'low' | 'medium' | 'high'

export interface Referral {
  id: number
  patient_name: string
  patient_age: number | null
  patient_sex: string
  patient_phone: string
  referring_worker: string
  referring_facility: string
  destination_facility: string
  reason: string
  distance_km: number | null
  transport_cost_usd: string | null
  risk_level: RiskLevel
  status: ReferralStatus
  notes: string
  follow_up_notes: string
  created_at: string
  updated_at: string
  completed_at: string | null
}

export interface ReferralStats {
  total: number
  pending: number
  in_transit: number
  completed: number
  failed: number
  high_risk: number
}

export interface ReferralFilters {
  status?: string
  risk_level?: string
  search?: string
  ordering?: string
}

function buildQuery(params: Record<string, string | undefined>): string {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v!)}`)
  return parts.length ? `?${parts.join('&')}` : ''
}

export const referralApi = {
  list: (filters?: ReferralFilters) =>
    api.get<Referral[]>(`/referrals/${buildQuery(filters ?? {})}`),

  stats: () => api.get<ReferralStats>('/referrals/stats/'),

  get: (id: number) => api.get<Referral>(`/referrals/${id}/`),

  create: (data: Partial<Referral>) =>
    api.post<Referral>('/referrals/', data),

  update: (id: number, data: Partial<Referral>) =>
    api.patch<Referral>(`/referrals/${id}/`, data),

  delete: (id: number) => api.delete<void>(`/referrals/${id}/`),
}

// --- Badge helpers ---------------------------------------------------------

export const STATUS_LABELS: Record<ReferralStatus, string> = {
  pending: 'Pending',
  in_transit: 'In Transit',
  completed: 'Completed',
  failed: 'Failed',
}

export const RISK_LABELS: Record<RiskLevel, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export function statusClass(status: ReferralStatus): string {
  return {
    pending: 'bg-gray-100 text-gray-700 border-gray-200',
    in_transit: 'bg-amber-50 text-amber-700 border-amber-200',
    completed: 'bg-green-50 text-green-700 border-green-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
  }[status]
}

export function riskClass(risk: RiskLevel): string {
  return {
    low: 'bg-green-50 text-green-700 border-green-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    high: 'bg-red-50 text-red-700 border-red-200',
  }[risk]
}

export function computeRisk(distanceKm: number, costUsd: number): RiskLevel {
  if (distanceKm >= 50 || costUsd >= 25) return 'high'
  if (distanceKm >= 20 || costUsd >= 10) return 'medium'
  return 'low'
}
