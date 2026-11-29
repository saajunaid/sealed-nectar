/**
 * Small generated index (scripts/build-index.ts → index.gen.json, ~35 KB): names, titles and photo ids for linking
 * across collections without bundling them. Each page imports the full collection it renders and this for the rest.
 */
import index from './index.gen.json'

export interface PersonRef { name: string; honorific: string; category: string; roleLine: string; arabic: string }
export interface EventRef { title: string; era: string; order: number; ce: string; hijri: string; summary: string }
export interface PlaceRef { name: string; arabic: string; city: string; region: string; summary: string; scene: string; sections: string[]; photoIds: string[] }

export const personRef = index.people as Record<string, PersonRef>
export const eventRef = index.events as Record<string, EventRef>
export const placeRef = index.places as Record<string, PlaceRef>
export const counts = index.counts
