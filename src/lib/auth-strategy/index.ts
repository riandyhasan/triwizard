// Auth strategy selector. Switch backends via AUTH_STRATEGY (default
// 'better-auth' preserves existing behavior; the VM sets 'custom').
import { AUTH_STRATEGY } from '@/lib/config'
import { betterAuthStrategy } from './better-auth'
import { customAuthStrategy } from './custom'
import type { AuthStrategy } from './types'

export const authStrategy: AuthStrategy =
  AUTH_STRATEGY === 'custom' ? customAuthStrategy : betterAuthStrategy

export type {
  AuthStrategy,
  AuthCapabilities,
  StrategySession,
  StrategyUser,
} from './types'
