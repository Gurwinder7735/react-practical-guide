import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Note: StrictMode is removed from root — it is its own dedicated experiment
// The StrictModeExperiment demonstrates StrictMode behavior with mounting/unmounting
createRoot(document.getElementById('root')!).render(
  <App />
)
