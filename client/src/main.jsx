import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource/public-sans/400'
import '@fontsource/public-sans/600'
import '@fontsource/public-sans/700'
import '@fontsource/big-shoulders-stencil-display/800'
import '@fontsource/inter/400'
import '@fontsource/inter/600'
import '@fontsource/inter/700'
import '@fontsource/instrument-serif/400'
import '@fontsource/instrument-serif/400-italic'
import '@fontsource/big-shoulders-display/800'
import '@fontsource/sora/300'
import '@fontsource/sora/600'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './lib/auth.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
