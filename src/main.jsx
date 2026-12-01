import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import VersionEntry from './VersionEntry.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <VersionEntry />
  </StrictMode>,
)
