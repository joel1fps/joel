import TypewriterText from '../TypewriterText/TypewriterText.jsx'
import ProfileTerminal from './ProfileTerminal.jsx'
import { aboutText } from '../../data/profile.js'
import { aboutTextEn } from '../../data/profileEn.js'
import { useLanguage } from '../../i18n/context.js'

export default function AboutContent({ active = true }) {
  const { t, language } = useLanguage()
  const summary = t(
    'Sou Joel, estudante de Inteligência Artificial no PIT e de Direito. Gosto de explorar como essas áreas se conectam e transformar ideias em soluções. Busco projetos em que possa aprender, enfrentar problemas reais e criar algo útil.',
    'I’m Joel, an Artificial Intelligence student at PIT and a Law student. I enjoy exploring how these fields connect and turning ideas into solutions. I’m looking for projects where I can learn, tackle real problems and create something useful.',
  )
  return <div key={language} className="about-content">
    <TypewriterText text={summary} active={active} />
    <details className="about-story">
      <summary>{t('Conheça minha história completa', 'Read my full story')}</summary>
      <p>{t(aboutText, aboutTextEn)}</p>
    </details>
    <ProfileTerminal active={active} />
  </div>
}
