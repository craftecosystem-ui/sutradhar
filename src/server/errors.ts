import 'server-only'
import type { ApiError } from '@/shared/types'

/** An answer from 400 up: `{ error, message, field? }`. */
export class HttpError extends Error {
  constructor(readonly status: number, readonly code: string, message: string, readonly extra: Partial<Omit<ApiError, 'error' | 'message'>> = {}) { super(message) }
}
export const bad = (message: string, field?: string): never => { throw new HttpError(400, 'bad_request', message, field === undefined ? {} : { field }) }
export const notFound = (message = 'That does not exist.'): never => { throw new HttpError(404, 'not_found', message) }
export const notAllowed = (message = 'You may not do this.'): never => { throw new HttpError(403, 'not_allowed', message) }
/** The proved address is on no list: they are told which one it was, and are not signed in. */
export const notOnList = (address: string): never => { throw new HttpError(403, 'not_on_list', `${address} is not on the list of people who may come in. An owner of the museum adds people.`, { address }) }
export const personOnly = (): never => { throw new HttpError(403, 'person_only', 'Only a person may do this: publishing, deleting for good, money, and who has access.') }
export const notReady = (message: string): never => { throw new HttpError(501, 'not_ready', message) }
/** 409 without a record behind it. */
export const clash = (message: string): never => { throw new HttpError(409, 'conflict', message) }
