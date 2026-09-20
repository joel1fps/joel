import { MotionConfig } from 'motion/react'
import Hero from './components/Hero/Hero.jsx'
import ProfileSection from './components/ProfileSection/ProfileSection.jsx'
import SiteHeader from './components/SiteHeader/SiteHeader.jsx'
import ProjectsSection from './components/ProjectsSection/ProjectsSection.jsx'
import LanguageProvider from './i18n/LanguageProvider.jsx'
import './styles/theme.css'
export default function App() {
  return <LanguageProvider><MotionConfig reducedMotion="user"><SiteHeader /><main><Hero /><ProfileSection /><ProjectsSection /></main><footer className="site-footer"><p>Joel de Freitas Gomes Filho</p></footer></MotionConfig></LanguageProvider>
}
