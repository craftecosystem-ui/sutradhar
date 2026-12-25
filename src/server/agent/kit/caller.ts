/** Who asks, by which program, and what that program says it can do. Said anew with every question; an older protocol says nothing. */
import 'server-only'

export const FILES = 'io.modelcontextprotocol/files'
export interface Caller {
  /** The person's id. */
  person: string
  /** It speaks the revision of 2026-07-28. */
  modern: boolean
  /** The word a program sends back with its second question. */
  state?: string
  /** The extensions it declares, by name. */
  extensions: Record<string, Record<string, unknown>>
  /** It can show the person an address to open, and says so with this question. */
  links?: boolean
  /** What the person answered, when it asks again. */
  answers?: Record<string, unknown>
  /** Told each time the tool has got an answer to one of its questions. */
  step?: () => void
}
export const TASKS = 'io.modelcontextprotocol/tasks'
export const NOBODY: Caller = { person: '', modern: false, extensions: {} }
/** What a program can do with files. A `revision` we do not know: nothing. */
export const filesOfCaller = (c: Caller) => { const x = c.modern ? c.extensions[FILES] : undefined, can = (k: string) => !!x && !('revision' in x) && typeof x[k] === 'object' && x[k] !== null && !Array.isArray(x[k]); return { upload: can('upload'), download: can('download') } }
/** A refusal of the protocol itself, not of the tool. */
export class Protocol extends Error { constructor(readonly code: number, message: string, readonly data?: unknown) { super(message) } }

/** Where the program is to send or fetch a file. It goes only into `_meta`, never into words, and into no log. */
export interface Download { name: string; mimeType: string; size: number; url: string; credentials: 'omit'; digest?: { algorithm: 'sha-256'; value: string }; expiresAt?: string }
export class WithDownload { constructor(readonly value: object, readonly file: Download) {} }
/** The tool has not run yet: the program first sends a file, then asks again with the word. */
export class SendFirst { constructor(readonly state: string, readonly uploads: { fileId: string; url: string; headers: Record<string, string>; credentials: 'omit'; expiresAt: string }[]) {} }
/** The tool has done its part, and the person has to open an address before it can answer. The program asks again with the word. */
export class OpenFirst { constructor(readonly state: string, readonly url: string, readonly message: string) {} }
