import { createHashHistory, createRootRoute, createRoute, createRouter, lazyRouteComponent } from '@tanstack/react-router'
import { AppShell } from './components/shell/AppShell'
import { NotFound } from './features/museum/NotFound'
// The start page is loaded eagerly (it only needs the small lookup index) to save round trips on first visit.
import { Overview } from './features/museum/Overview'

// Every page is lazy-loaded so the shell paints first and each page only fetches its own content.
const People = lazyRouteComponent(() => import('./features/museum/People'), 'People')
const PersonDetail = lazyRouteComponent(() => import('./features/museum/People'), 'PersonDetail')
const Timeline = lazyRouteComponent(() => import('./features/museum/Timeline'), 'Timeline')
const EventDetail = lazyRouteComponent(() => import('./features/museum/Timeline'), 'EventDetail')
const Character = lazyRouteComponent(() => import('./features/museum/Character'), 'Character')
const PlaceDetail = lazyRouteComponent(() => import('./features/museum/Places'), 'PlaceDetail')
const CalendarPage = lazyRouteComponent(() => import('./features/museum/Calendar'), 'CalendarPage')
const Quiz = lazyRouteComponent(() => import('./features/museum/Quiz'), 'Quiz')
const Saved = lazyRouteComponent(() => import('./features/museum/Saved'), 'Saved')
const About = lazyRouteComponent(() => import('./features/museum/About'), 'About')
const Credits = lazyRouteComponent(() => import('./features/museum/About'), 'Credits')
const UmrahHome = lazyRouteComponent(() => import('./features/umrah/Umrah'), 'UmrahHome')
const UmrahStepPage = lazyRouteComponent(() => import('./features/umrah/Umrah'), 'UmrahStepPage')
const UmrahExtraPage = lazyRouteComponent(() => import('./features/umrah/Umrah'), 'UmrahExtraPage')
const Letters = lazyRouteComponent(() => import('./features/museum/Letters'), 'Letters')
const StoryList = lazyRouteComponent(() => import('./features/story/StoryReader'), 'StoryList')
const StoryReader = lazyRouteComponent(() => import('./features/story/StoryReader'), 'StoryReader')
const PlacesList = lazyRouteComponent(() => import('./features/museum/Places'), 'PlacesList') as unknown as (p: { variant: 'mosques' | 'geography' | 'guide' }) => React.ReactNode

const root = createRootRoute({ component: AppShell, notFoundComponent: () => <NotFound /> })
const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined)

const mapRoute = createRoute({
  getParentRoute: () => root,
  path: '/map',
  // MapLibre is ~800 KB: load it only on the map page.
  component: lazyRouteComponent(() => import('./features/map/MapPage'), 'MapPage'),
  validateSearch: (s: Record<string, unknown>): { place?: string; event?: string; route?: string } => ({ place: str(s.place), event: str(s.event), route: str(s.route) }),
})
const quizRoute = createRoute({
  getParentRoute: () => root,
  path: '/quiz',
  component: Quiz,
  validateSearch: (s: Record<string, unknown>): { event?: string; person?: string; place?: string } => ({ event: str(s.event), person: str(s.person), place: str(s.place) }),
})

const indexRoute = createRoute({ getParentRoute: () => root, path: '/', component: Overview })
const peopleRoute = createRoute({ getParentRoute: () => root, path: '/people', component: People })
const personRoute = createRoute({ getParentRoute: () => root, path: '/people/$id', component: PersonDetail })
const timelineRoute = createRoute({ getParentRoute: () => root, path: '/timeline', component: Timeline })
const eventRoute = createRoute({ getParentRoute: () => root, path: '/timeline/$id', component: EventDetail })
const characterRoute = createRoute({ getParentRoute: () => root, path: '/character', component: Character })
const mosquesRoute = createRoute({ getParentRoute: () => root, path: '/mosques', component: () => <PlacesList variant="mosques" /> })
const placesRoute = createRoute({ getParentRoute: () => root, path: '/places', component: () => <PlacesList variant="geography" /> })
const placeRoute = createRoute({ getParentRoute: () => root, path: '/places/$id', component: PlaceDetail })
const guideRoute = createRoute({ getParentRoute: () => root, path: '/guide', component: () => <PlacesList variant="guide" /> })
const calendarRoute = createRoute({ getParentRoute: () => root, path: '/calendar', component: CalendarPage })
const savedRoute = createRoute({ getParentRoute: () => root, path: '/saved', component: Saved })
const aboutRoute = createRoute({ getParentRoute: () => root, path: '/about', component: About })
const umrahRoute = createRoute({ getParentRoute: () => root, path: '/umrah', component: UmrahHome })
const umrahStepRoute = createRoute({ getParentRoute: () => root, path: '/umrah/$step', component: UmrahStepPage })
const umrahPageRoute = createRoute({ getParentRoute: () => root, path: '/umrah/page/$id', component: UmrahExtraPage })
const lettersRoute = createRoute({ getParentRoute: () => root, path: '/letters', component: Letters })
const storyRoute = createRoute({ getParentRoute: () => root, path: '/story', component: StoryList })
const storyEpRoute = createRoute({ getParentRoute: () => root, path: '/story/$id', component: StoryReader })
const creditsRoute = createRoute({ getParentRoute: () => root, path: '/credits', component: Credits })

const tree = root.addChildren([indexRoute, peopleRoute, personRoute, timelineRoute, eventRoute, characterRoute, mosquesRoute, placesRoute, placeRoute, guideRoute, calendarRoute, quizRoute, mapRoute, savedRoute, aboutRoute, creditsRoute, storyRoute, storyEpRoute, umrahRoute, umrahStepRoute, umrahPageRoute, lettersRoute])

export const router = createRouter({ routeTree: tree, history: createHashHistory(), defaultPreload: 'intent', scrollRestoration: true })

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}
