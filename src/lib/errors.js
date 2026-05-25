import { logger } from './logger'

const DB_MESSAGES = {
  'row-level security': 'You do not have permission to perform this action.',
  'violates row-level security policy': 'You do not have permission to perform this action.',
  'duplicate key value': 'This record already exists.',
  'violates foreign key constraint': 'This item is linked to other records and cannot be removed.',
  'violates not-null constraint': 'Please fill in all required fields.',
  'invalid input syntax': 'One or more fields contain invalid values.',
  'JWT expired': 'Your session has expired. Please sign in again.',
  'Invalid login credentials': 'Incorrect email or password.',
  'Email not confirmed': 'Please verify your email before signing in.',
  'User not found': 'No account found with that email.',
  'Failed to fetch': 'Connection error. Please check your internet and try again.',
  'NetworkError': 'Connection error. Please check your internet and try again.',
  'relation': 'A database error occurred. Please try again.',
  '404': 'The requested resource was not found.',
  '500': 'A server error occurred. Please try again later.',
  '503': 'Service temporarily unavailable. Please try again later.',
}

export function parseError(err) {
  logger.error(err)

  const raw = err?.message ?? err?.error_description ?? String(err)

  for (const [key, friendly] of Object.entries(DB_MESSAGES)) {
    if (raw.toLowerCase().includes(key.toLowerCase())) {
      return friendly
    }
  }

  // Supabase error codes
  if (err?.code === 'PGRST116') return 'Record not found.'
  if (err?.code === 'PGRST301') return 'You do not have permission to perform this action.'
  if (err?.status === 401) return 'Your session has expired. Please sign in again.'
  if (err?.status === 403) return 'You do not have permission to perform this action.'
  if (err?.status === 404) return 'The requested resource was not found.'
  if (err?.status >= 500) return 'A server error occurred. Please try again later.'

  return 'Something went wrong. Please try again.'
}
