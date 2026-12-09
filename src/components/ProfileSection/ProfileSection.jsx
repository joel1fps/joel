import { motion as Motion } from 'motion/react'
import MacWindow from '../MacWindow/MacWindow.jsx'
import AboutContent from './AboutContent.jsx'
import KnowledgeContent from './KnowledgeContent.jsx'
import ContactContent from './ContactContent.jsx'
import { useLanguage } from '../../i18n/context.js'
import './ProfileSection.css'

export default function ProfileSection() {
  const { t } = useLanguage()
  return (
    <section className="profile-section" id="sobre" aria-labelledby="profile-title">
      <div className="profile-container">
        <Motion.header
          className="profile-heading"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="profile-kicker">{t('ALÉM DO CÓDIGO', 'BEYOND THE CODE')}</p>
          <h2 id="profile-title">{t('Curiosidade que conecta', 'Curiosity that connects')}<br /><span>{t('tecnologia e pessoas.', 'technology and people.')}</span></h2>
          <p>{t('Minha trajetória, o que venho aprendendo e onde podemos conversar.', 'My journey, what I’ve been learning and where we can connect.')}</p>
        </Motion.header>
        <div className="profile-windows">
          <MacWindow title={t('SOBRE MIM', 'ABOUT ME')} subtitle={t('Duas graduações. Muitas possibilidades.', 'Two degrees. Many possibilities.')} number="01" cover="/section-covers/about" revealDelay={0.04}><AboutContent /></MacWindow>
          <MacWindow title={t('MEUS CONHECIMENTOS', 'MY KNOWLEDGE')} subtitle={t('Tecnologia e Direito, em constante construção.', 'Technology and Law, always growing.')} number="02" cover="/section-covers/knowledge" revealDelay={0.12}><KnowledgeContent /></MacWindow>
          <div id="contato"><MacWindow title={t('REDES DE CONTATO', 'GET IN TOUCH')} subtitle={t('Ideias boas começam com uma conversa.', 'Good ideas start with a conversation.')} number="03" cover="/section-covers/contact" revealDelay={0.2}><ContactContent /></MacWindow></div>
        </div>
      </div>
    </section>
  )
}
