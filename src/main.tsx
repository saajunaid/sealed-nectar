import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
// Self-hosted fonts (spec §4: no Google Fonts request at runtime).
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/plus-jakarta-sans/700.css'
import '@fontsource/plus-jakarta-sans/800.css'
import '@fontsource/jetbrains-mono/600.css'
import '@fontsource/amiri/400.css'
import './styles/app.css'
import { router } from './router'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
