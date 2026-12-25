'use client'
/** Where a page puts its panel: in the bench, at the right of the page. */
import { createContext, use } from 'react'

const Place = createContext<HTMLElement | null>(null)
export const SideProvider = Place.Provider
export const useSide = () => use(Place)
