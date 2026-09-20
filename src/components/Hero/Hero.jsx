import { useRef } from 'react'
import useFrameSequence from '../../hooks/useFrameSequence.js'
import HeroCanvas from './HeroCanvas.jsx'
import HeroContent from './HeroContent.jsx'
import IrisIntro from '../IrisIntro/IrisIntro.jsx'
import './Hero.css'
import { useLanguage } from '../../i18n/context.js'

export default function Hero() {
  const { t } = useLanguage()
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const { status, count, progress, reduced } = useFrameSequence(containerRef, canvasRef)
  return <section id="inicio" ref={containerRef} className={`hero ${reduced ? 'reduced-motion' : ''}`} style={{ '--intervals': Math.max(0, count - 1) }} aria-label={t('Apresentação de Joel Filho', 'Introducing Joel Filho')}>
    <div className={`hero-viewport ${status === 'ready' ? 'has-image' : ''}`}>
      <HeroCanvas canvasRef={canvasRef} ready={status === 'ready'} />
      <HeroContent progress={progress} reduced={reduced} />
      {status !== 'ready' && <p className="load-status" role="status">{status === 'error' ? t('A imagem não carregou. Recarregue a página para tentar novamente.', 'The image did not load. Reload the page to try again.') : t('Preparando a experiência…', 'Preparing the experience…')}</p>}
      <IrisIntro ready={status !== 'loading'} reduced={reduced} />
    </div>
  </section>
}
