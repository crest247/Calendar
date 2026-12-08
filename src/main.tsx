import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/oxanium/700.css'
import '@fontsource/huninn'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
