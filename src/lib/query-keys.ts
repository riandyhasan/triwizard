// Central query-key factory. Prefix arrays enable predicate invalidation
// (e.g. invalidate every ['applications', ...] variant at once).
export const qk = {
  session: ['session'] as const,
  applications: (filter: unknown) => ['applications', 'list', filter] as const,
  application: (id: string) => ['applications', 'detail', id] as const,
  board: (filter: unknown) => ['board', filter] as const,
  sankey: (filter: unknown) => ['sankey', filter] as const,
  analytics: (filter: unknown) => ['analytics', filter] as const,
  summary: (filter: unknown) => ['summary', filter] as const,
  documents: (scope: unknown) => ['documents', scope] as const,
  storageUsage: ['storage', 'usage'] as const,
  stages: ['stages'] as const,
  // Learning: everything under ['learning'] so one prefix invalidates it all.
  roadmaps: ['learning', 'roadmaps'] as const,
  roadmap: (id: string) => ['learning', 'roadmap', id] as const,
  roadmapTemplates: ['learning', 'templates'] as const,
  applicationPrep: (applicationId: string) =>
    ['learning', 'prep', applicationId] as const,
  topicSearch: (query: string) => ['learning', 'topic-search', query] as const,
  applicationOptions: ['applications', 'options'] as const,
}
