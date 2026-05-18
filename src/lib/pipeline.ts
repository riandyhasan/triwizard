// Single source of truth for pipeline stages: canonical enum values (match
// the Postgres `stage` enum), display labels, colors, ordering, and the
// allowed-transition adjacency map.

export const STAGES = [
  'applied',
  'online_assessment',
  'recruiter_screen',
  'first_round',
  'final_interview',
  'offer',
  'rejected_ghosted',
  'cancelled_by_me',
] as const

export type Stage = (typeof STAGES)[number]

export const TERMINAL_STAGES = [
  'offer',
  'rejected_ghosted',
  'cancelled_by_me',
] as const satisfies ReadonlyArray<Stage>

export function isTerminal(stage: Stage): boolean {
  return (TERMINAL_STAGES as ReadonlyArray<string>).includes(stage)
}

export const STAGE_LABEL: Record<Stage, string> = {
  applied: 'Applied',
  online_assessment: 'Online Assessment',
  recruiter_screen: 'Recruiter Screen',
  first_round: 'First Round',
  final_interview: 'Final Interview',
  offer: 'Offer',
  rejected_ghosted: 'Rejected / Ghosted',
  cancelled_by_me: 'Cancelled by Me',
}

// Node palette from the spec (doc §7.5).
export const STAGE_COLOR: Record<Stage, string> = {
  applied: '#8B5E3C',
  online_assessment: '#6B7280',
  recruiter_screen: '#8B5CF6',
  first_round: '#14B8A6',
  final_interview: '#3B82F6',
  offer: '#22C55E',
  rejected_ghosted: '#EF4444',
  cancelled_by_me: '#F97316',
}

export const JOB_TYPES = [
  'full_time',
  'part_time',
  'contract',
  'internship',
] as const

export type JobType = (typeof JOB_TYPES)[number]

export const JOB_TYPE_LABEL: Record<JobType, string> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  internship: 'Internship',
}

export const FILE_TYPES = ['resume', 'cover_letter', 'other'] as const
export type FileType = (typeof FILE_TYPES)[number]

// Allowed canonical stage transitions (doc §3.2). Custom-stage transitions
// bypass this and are validated against custom-stage ownership instead.
export const ALLOWED_TRANSITIONS: Record<Stage, ReadonlyArray<Stage>> = {
  applied: ['online_assessment', 'recruiter_screen', 'rejected_ghosted'],
  online_assessment: ['recruiter_screen', 'rejected_ghosted'],
  recruiter_screen: ['first_round', 'rejected_ghosted', 'cancelled_by_me'],
  first_round: ['final_interview', 'rejected_ghosted', 'cancelled_by_me'],
  final_interview: ['offer', 'rejected_ghosted', 'cancelled_by_me'],
  offer: [],
  rejected_ghosted: [],
  cancelled_by_me: [],
}

// Kanban column order (custom stages are appended at runtime).
export const KANBAN_COLUMNS: ReadonlyArray<Stage> = STAGES
