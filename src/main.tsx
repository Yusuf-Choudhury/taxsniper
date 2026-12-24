import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { loadFonts } from './loadFonts'
import { captureAttributionFromLocation } from './utils/attribution'
import './index.css'
import App from './App.tsx'

loadFonts()
captureAttributionFromLocation()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)