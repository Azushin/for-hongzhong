import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { LanguageProvider } from './contexts/LanguageContext'
import './index.css'
import './motion.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <HashRouter><LanguageProvider><App /></LanguageProvider></HashRouter>,
)
