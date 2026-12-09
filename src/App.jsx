import { useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import Hero from './components/Hero/Hero.jsx'
import ProfileSection from './components/ProfileSection/ProfileSection.jsx'
import SiteHeader from './components/SiteHeader/SiteHeader.jsx'
import ProjectsSection from './components/ProjectsSection/ProjectsSection.jsx'
import ScrollToTop from './components/ScrollToTop/ScrollToTop.jsx'
import LanguageProvider from './i18n/LanguageProvider.jsx'
import { destroySmoothScroll, initSmoothScroll } from './scroll/smoothScroll.js'
import './styles/theme.css'

export default function App() {
  useEffect(() => {
    initSmoothScroll()
    return () => destroySmoothScroll()
  }, [])

  return (
    <LanguageProvider>
      <MotionConfig reducedMotion="never">
        <SiteHeader />
        <main>
          <Hero />
          <ProfileSection />
          <ProjectsSection />
        </main>
        <footer className="site-footer">
          <p>Joel de Freitas Gomes Filho</p>
        </footer>
        <ScrollToTop />
      </MotionConfig>
    </LanguageProvider>
  )
}
