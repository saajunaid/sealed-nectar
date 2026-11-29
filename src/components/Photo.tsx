import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Photo } from '../schemas'
import { SceneSVG } from './SceneSVG'

const BASE = import.meta.env.BASE_URL
const src = (p: Photo, w: number, ext: 'avif' | 'webp') => `${BASE}photos/${p.base}-${w}.${ext}`
const WIDTHS = [480, 960, 1600]

export function Credit({ photo, className = '' }: { photo: Photo; className?: string }) {
  return (
    <p className={`text-xs ${className}`}>
      Photo: {photo.author} ·{' '}
      {photo.licenceUrl ? <a href={photo.licenceUrl} target="_blank" rel="noopener noreferrer license">{photo.licence}</a> : photo.licence} ·{' '}
      <a href={photo.sourcePage} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>
    </p>
  )
}

/** Responsive <picture>: lazy, AVIF→WebP, blurred LQIP placeholder, SVG scene fallback on error. */
export function PhotoPicture({ photo, scene, sizes = '(max-width: 640px) 100vw, 33vw', eager = false, className = '' }: { photo?: Photo; scene: string; sizes?: string; eager?: boolean; className?: string }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  if (!photo || failed) return <SceneSVG scene={scene} className={`w-full h-full ${className}`} />
  return (
    <div className={`relative w-full h-full ${className}`} style={photo.lqip ? { backgroundImage: `url(${photo.lqip})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
      {!loaded && !photo.lqip && <SceneSVG scene={scene} className="absolute inset-0" />}
      <picture>
        <source type="image/avif" srcSet={WIDTHS.map((w) => `${src(photo, w, 'avif')} ${w}w`).join(', ')} sizes={sizes} />
        <img
          src={src(photo, 960, 'webp')}
          srcSet={WIDTHS.map((w) => `${src(photo, w, 'webp')} ${w}w`).join(', ')}
          sizes={sizes}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
          // Eager (hero) images are the LCP element: show them immediately, no fade.
          style={eager ? undefined : { opacity: loaded ? 1 : 0, transition: 'opacity 300ms' }}
        />
      </picture>
    </div>
  )
}

export function Gallery({ photos, scene, title }: { photos: Photo[]; scene: string; title: string }) {
  const [open, setOpen] = useState<number | null>(null)
  if (!photos.length)
    return (
      <div className="card overflow-hidden">
        <div className="visual-scene"><SceneSVG scene={scene} className="w-full h-full" /></div>
        <p className="p-3 text-sm text-ink-soft">No verified photo of {title} yet — this is an illustration of the setting.</p>
      </div>
    )
  return (
    <div>
      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
        {photos.map((p, i) => (
          <figure key={p.id} className="card overflow-hidden m-0">
            <button type="button" className="visual-scene block w-full p-0 border-0 cursor-zoom-in" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${photos.length}: ${p.alt}`}>
              <PhotoPicture photo={p} scene={scene} sizes="(max-width: 640px) 100vw, 300px" />
            </button>
            <figcaption className="p-2"><Credit photo={p} className="text-ink-soft" /></figcaption>
          </figure>
        ))}
      </div>
      {open !== null && <Lightbox photos={photos} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </div>
  )
}

export function Lightbox({ photos, index, onClose, onIndex }: { photos: Photo[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const touchX = useRef<number | null>(null)
  const go = useCallback((d: number) => onIndex((index + d + photos.length) % photos.length), [index, photos.length, onIndex])
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus() }
  }, [go, onClose])
  const p = photos[index]
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Photo viewer: ${p.alt}`}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { if (touchX.current != null) { const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) } touchX.current = null }}>
      <button ref={closeRef} type="button" className="btn btn-icon absolute top-3 right-3" onClick={onClose} aria-label="Close photo viewer"><X aria-hidden /></button>
      <picture>
        <source type="image/avif" srcSet={`${src(p, 1600, 'avif')} 1600w, ${src(p, 960, 'avif')} 960w`} sizes="94vw" />
        <img src={src(p, 1600, 'webp')} srcSet={`${src(p, 1600, 'webp')} 1600w, ${src(p, 960, 'webp')} 960w`} sizes="94vw" alt={p.alt} />
      </picture>
      <div className="mt-3 px-4 text-center max-w-3xl">
        <p className="m-0">{p.alt}</p>
        <Credit photo={p} className="opacity-90 mt-1" />
        <p className="text-xs opacity-75 mt-1" aria-live="polite">{index + 1} / {photos.length}</p>
      </div>
      {photos.length > 1 && (
        <>
          <button type="button" className="btn btn-icon absolute left-3 top-1/2" onClick={() => go(-1)} aria-label="Previous photo"><ChevronLeft aria-hidden /></button>
          <button type="button" className="btn btn-icon absolute right-3 top-1/2" onClick={() => go(1)} aria-label="Next photo"><ChevronRight aria-hidden /></button>
        </>
      )}
    </div>
  )
}
