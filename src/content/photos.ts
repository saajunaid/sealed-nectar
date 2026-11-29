import type { Photo } from '../schemas'
import data from './photos.json'
import { placeRef } from './lookup'
export const photos = data as unknown as Photo[]
export const photoById = new Map(photos.map((p) => [p.id, p]))
/** Only verified photos are ever displayed (spec §3.4). */
export function photosForPlace(placeId: string): Photo[] {
  return (placeRef[placeId]?.photoIds ?? []).map((id) => photoById.get(id)).filter((x): x is Photo => !!x && x.verified)
}
