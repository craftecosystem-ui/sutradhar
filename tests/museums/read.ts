/** The files made for each museum, as a server or a screen would load them. */
import { readFileSync } from 'node:fs'
import type { Gate, Item, Manifest } from '../../src/shared/manifest'

export const MUSEUMS = ['hand-block', 'clay', 'stone', 'metal'] as const
export type MuseumId = (typeof MUSEUMS)[number]
export const urlOf = (path: string) => new URL(`../../museums/${path}`, import.meta.url)
const read = (path: string): unknown => JSON.parse(readFileSync(urlOf(path), 'utf8'))
export const manifestOf = (id: string) => read(`${id}/manifest.json`) as Manifest
export const contentOf = (id: MuseumId) => read(`${id}/content.json`) as Record<string, Item[]>
export const gateOf = async (id: MuseumId) => ((await import(urlOf(`${id}/gate.mjs`).href)) as { default: Gate }).default
