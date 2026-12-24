/** Every address of the API. */
import 'server-only'
import { authRoutes } from '../auth/routes'
import { museumRoutes } from '../museum/routes'
import type { Route } from './call'

export const ROUTES: readonly Route[] = [...authRoutes, ...museumRoutes]
