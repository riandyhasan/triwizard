// Shared rule for reorder operations: the ids sent must be exactly the
// current sibling set (no missing, extra, foreign or duplicate ids).
export function assertExactSet(current: string[], ids: string[]) {
  const want = new Set(current)
  const got = new Set(ids)
  if (
    ids.length !== current.length ||
    got.size !== ids.length ||
    ids.some((id) => !want.has(id))
  ) {
    throw new Error('INVALID_ORDER')
  }
}
