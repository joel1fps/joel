import { useEffect, useRef, useState } from 'react'
import HeroCanvas from './HeroCanvas.jsx'
import HeroContent from './HeroContent.jsx'
import IrisIntro from '../IrisIntro/IrisIntro.jsx'
import './Hero.css'
import { useLanguage } from '../../i18n/context.js'

const HERO_PORTRAIT_SRC = `${import.meta.env.BASE_URL}hero-portrait.webp`

export default function Hero() {
  const { t } = useLanguage()
  const imgRef = useRef(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const img = imgRef.current
    if (img?.complete && img.naturalWidth > 0) {
      setStatus('ready')
    }
  }, [])

  return (
    <section
      id="inicio"
      className="hero"
      aria-label={t('Apresentação de Joel Filho', 'Introducing Joel Filho')}
    >
      <div className={`hero-viewport ${status === 'ready' ? 'has-image' : ''}`}>
        <HeroCanvas
          imgRef={imgRef}
          src={HERO_PORTRAIT_SRC}
          ready={status === 'ready'}
          onLoad={() => setStatus('ready')}
          onError={() => setStatus('error')}
        />
        <HeroContent />
        {status !== 'ready' && (
          <p className="load-status" role="status">
            {status === 'error'
              ? t('A imagem não carregou. Recarregue a página para tentar novamente.', 'The image did not load. Reload the page to try again.')
              : t('Preparando a experiência…', 'Preparing the experience…')}
          </p>
        )}
        <IrisIntro ready={status !== 'loading'} />
      </div>
    </section>
  )
}
