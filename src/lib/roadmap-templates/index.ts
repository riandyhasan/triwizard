// The Roadmap Template gallery, in display order (FR-LRN-7).
import { aiEngineering } from './ai-engineering'
import { dsa } from './dsa'
import { systemDesign } from './system-design'
import type { RoadmapTemplate } from './schema'

export type { RoadmapTemplate } from './schema'

export const ROADMAP_TEMPLATES: RoadmapTemplate[] = [
  dsa,
  systemDesign,
  aiEngineering,
]

export function findTemplate(id: string): RoadmapTemplate | undefined {
  return ROADMAP_TEMPLATES.find((t) => t.id === id)
}
