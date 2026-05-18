// Single schema barrel consumed by the Drizzle client and drizzle-kit so
// Better Auth tables and app tables share one migration set.
export * from './auth-schema'
export * from './app-schema'
