import { BookOpen, BookOpenText, Bookmark, Footprints, Mail, CalendarDays, Compass, Heart, Info, Landmark, Map, Mountain, ScrollText, Sparkles, Trophy, Users } from 'lucide-react'

export const NAV = [
  { to: '/', label: 'Overview', icon: Sparkles, title: 'Overview' },
  { to: '/people', label: 'People', icon: Users, title: 'People & relationships' },
  { to: '/timeline', label: 'Timeline', icon: ScrollText, title: 'Timeline & events' },
  { to: '/letters', label: 'Letters to kings', icon: Mail, title: 'Letters to kings and rulers' },
  { to: '/character', label: 'Character', icon: Heart, title: 'His character (Shama\'il)' },
  { to: '/mosques', label: 'Mosques', icon: Landmark, title: 'Historic mosques' },
  { to: '/places', label: 'Mountains & wells', icon: Mountain, title: 'Mountains & wells' },
  { to: '/map', label: 'Map', icon: Map, title: 'Interactive map' },
  { to: '/story', label: 'Story (comic)', icon: BookOpenText, title: 'Story Mode' },
  { to: '/umrah', label: 'Umrah Guide', icon: Footprints, title: 'Umrah Guide' },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays, title: 'Calendar origins' },
  { to: '/guide', label: "Visitor's guide", icon: Compass, title: "Visitor's guide" },
  { to: '/quiz', label: 'Quiz', icon: Trophy, title: 'Quiz' },
  { to: '/saved', label: 'Saved', icon: Bookmark, title: 'Saved' },
  { to: '/about', label: 'About & sources', icon: Info, title: 'About & sources' },
] as const

export const TABS = [
  { to: '/', label: 'Home', icon: Sparkles },
  { to: '/timeline', label: 'Timeline', icon: ScrollText },
  { to: '/people', label: 'People', icon: Users },
  { to: '/map', label: 'Map', icon: Map },
  { to: '/quiz', label: 'Quiz', icon: Trophy },
] as const

export { BookOpen }
