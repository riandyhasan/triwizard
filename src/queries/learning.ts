// Learning queries and mutations (docs/specs/learning.md). Every mutation
// invalidates the ['learning'] prefix: Roadmaps, Topic trees, Prep panels and
// Progress all derive from the same rows.
import {
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import { qk } from '@/lib/query-keys'
import { getApplicationOptions } from '@/server/functions/applications'
import {
  createMaterial,
  createRoadmap,
  createTopic,
  deleteMaterial,
  deleteRoadmap,
  deleteTopic,
  getApplicationPrep,
  getRoadmap,
  getRoadmaps,
  linkTopic,
  listRoadmapTemplates,
  reorderMaterials,
  reorderRoadmaps,
  reorderTopics,
  searchTopics,
  startRoadmapTemplate,
  toggleMaterialDone,
  unlinkTopic,
  updateMaterial,
  updateRoadmap,
  updateTopic,
} from '@/server/functions/learning'

export type RoadmapDetail = Awaited<ReturnType<typeof getRoadmap>>
export type TopicNode = RoadmapDetail['topics'][number]
export type SubtopicNode = TopicNode['subtopics'][number]
export type MaterialRow = TopicNode['materials'][number]

/* ------------------------------- Queries ------------------------------- */

export const roadmapsQueryOptions = () =>
  queryOptions({ queryKey: qk.roadmaps, queryFn: () => getRoadmaps() })

export const roadmapQueryOptions = (id: string) =>
  queryOptions({
    queryKey: qk.roadmap(id),
    queryFn: () => getRoadmap({ data: { id } }),
  })

export const roadmapTemplatesQueryOptions = () =>
  queryOptions({
    queryKey: qk.roadmapTemplates,
    queryFn: () => listRoadmapTemplates(),
  })

export const applicationPrepQueryOptions = (applicationId: string) =>
  queryOptions({
    queryKey: qk.applicationPrep(applicationId),
    queryFn: () => getApplicationPrep({ data: { applicationId } }),
  })

export const topicSearchQueryOptions = (query: string) =>
  queryOptions({
    queryKey: qk.topicSearch(query),
    queryFn: () => searchTopics({ data: { query } }),
  })

export const applicationOptionsQueryOptions = () =>
  queryOptions({
    queryKey: qk.applicationOptions,
    queryFn: () => getApplicationOptions(),
  })

/* ------------------------------ Mutations ------------------------------ */

const ERR: Record<string, string> = {
  NOT_FOUND: 'Not found.',
  LIMIT_REACHED: 'Limit reached (50 Roadmaps, 200 Topics, 50 Materials).',
  INVALID_PARENT: 'A Subtopic cannot have its own Subtopics.',
  INVALID_URL: 'Enter a full http:// or https:// link.',
  INVALID_MATERIAL: 'A Note needs text; links need a URL.',
  INVALID_ORDER: 'The list changed. Refresh and try again.',
  UNAUTHORIZED: 'Your session expired. Please sign in again.',
}
export function learningErrorMessage(e: unknown) {
  const raw = e instanceof Error ? e.message : String(e)
  return ERR[raw] ?? 'Something went wrong.'
}

function useLearningMutation<TVars, TResult>(
  fn: (vars: TVars) => Promise<TResult>,
  success?: string,
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['learning'] })
      if (success) toast.success(success)
    },
    onError: (e) => {
      // A failed reorder may have been applied optimistically by the list.
      qc.invalidateQueries({ queryKey: ['learning'] })
      toast.error(learningErrorMessage(e))
    },
  })
}

type In<TFn extends (a: { data: never }) => unknown> =
  Parameters<TFn>[0]['data']

export const useCreateRoadmap = () =>
  useLearningMutation(
    (data: In<typeof createRoadmap>) => createRoadmap({ data }),
    'Roadmap created',
  )
export const useUpdateRoadmap = () =>
  useLearningMutation((data: In<typeof updateRoadmap>) =>
    updateRoadmap({ data }),
  )
export const useDeleteRoadmap = () =>
  useLearningMutation(
    (data: In<typeof deleteRoadmap>) => deleteRoadmap({ data }),
    'Roadmap deleted',
  )
export const useReorderRoadmaps = () =>
  useLearningMutation((data: In<typeof reorderRoadmaps>) =>
    reorderRoadmaps({ data }),
  )
export const useStartRoadmapTemplate = () =>
  useLearningMutation(
    (data: In<typeof startRoadmapTemplate>) => startRoadmapTemplate({ data }),
    'Roadmap started',
  )
export const useCreateTopic = () =>
  useLearningMutation((data: In<typeof createTopic>) => createTopic({ data }))
export const useUpdateTopic = () =>
  useLearningMutation((data: In<typeof updateTopic>) => updateTopic({ data }))
export const useDeleteTopic = () =>
  useLearningMutation(
    (data: In<typeof deleteTopic>) => deleteTopic({ data }),
    'Topic deleted',
  )
export const useReorderTopics = () =>
  useLearningMutation((data: In<typeof reorderTopics>) =>
    reorderTopics({ data }),
  )
export const useCreateMaterial = () =>
  useLearningMutation((data: In<typeof createMaterial>) =>
    createMaterial({ data }),
  )
export const useUpdateMaterial = () =>
  useLearningMutation((data: In<typeof updateMaterial>) =>
    updateMaterial({ data }),
  )
export const useDeleteMaterial = () =>
  useLearningMutation((data: In<typeof deleteMaterial>) =>
    deleteMaterial({ data }),
  )
export const useReorderMaterials = () =>
  useLearningMutation((data: In<typeof reorderMaterials>) =>
    reorderMaterials({ data }),
  )
export const useToggleMaterialDone = () =>
  useLearningMutation((data: In<typeof toggleMaterialDone>) =>
    toggleMaterialDone({ data }),
  )
export const useLinkTopic = () =>
  useLearningMutation(
    (data: In<typeof linkTopic>) => linkTopic({ data }),
    'Linked',
  )
export const useUnlinkTopic = () =>
  useLearningMutation((data: In<typeof unlinkTopic>) => unlinkTopic({ data }))
