/** What we call ourselves, and the versions of the protocol we speak. */
import { ICON } from './icon'

export const NEW = '2026-07-28', OLD = ['2025-11-25', '2025-06-18', '2025-03-26'], NAME = 'sutradhar', TITLE = 'Sutradhar', VERSION = '1.1.0'
export const INFO = { name: NAME, title: TITLE, version: VERSION }
/** Only where a program gets to know us, not with every answer. */
export const WHOLE = { ...INFO, icons: [{ src: `data:image/png;base64,${ICON}`, mimeType: 'image/png', sizes: ['96x96'] }] }
