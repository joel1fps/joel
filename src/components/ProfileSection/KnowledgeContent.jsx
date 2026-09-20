import { motion as Motion, useReducedMotion } from 'motion/react'
import { lawParagraphs, technology } from '../../data/profile.js'
import { lawParagraphsEn, technologyEn } from '../../data/profileEn.js'
import { useLanguage } from '../../i18n/context.js'
export default function KnowledgeContent({ active = true }) {
  const { t } = useLanguage()
  const reduced = useReducedMotion()
  const entrance = index => ({ initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }, animate: { opacity: active ? 1 : 0, y: active ? 0 : 12 }, transition: { duration: reduced ? 0 : 0.3, delay: reduced ? 0 : index * 0.08 } })
  return <div className="knowledge-grid">
    <Motion.section className="knowledge-card" {...entrance(0)}>
      <div className="knowledge-label"><span aria-hidden="true">&lt;/&gt;</span><h4>{t('TECNOLOGIA', 'TECHNOLOGY')}</h4></div>
      <dl>{t(technology, technologyEn).map(([name, description]) => <div key={name}><dt>{name}</dt><dd>{description}</dd></div>)}</dl>
      <p className="knowledge-quote">{t('Tecnologia, para mim, não é apenas aprender ferramentas, mas descobrir novas formas de resolver problemas.', 'For me, technology is not just about learning tools, but discovering new ways to solve problems.')}</p>
    </Motion.section>
    <Motion.section className="knowledge-card law-card" {...entrance(1)}>
      <div className="knowledge-label"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M12 3v17M6 21h12M3 7h18M6 7l-4 8h8L6 7Zm12 0-4 8h8l-4-8Z" /></svg><h4>{t('DIREITO', 'LAW')}</h4></div>
      <div className="law-copy">{t(lawParagraphs, lawParagraphsEn).map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
      <div className="academic-note"><strong>{t('9,10', '9.10')}</strong><span>{t('MÉDIA ACADÊMICA', 'ACADEMIC AVERAGE')}</span></div>
      <p className="knowledge-quote">{t('Vejo o Direito como uma área em constante construção, que exige estudo, interpretação e disposição para compreender novos entendimentos.', 'I see Law as a constantly evolving field that demands study, interpretation and a willingness to understand new perspectives.')}</p>
    </Motion.section>
  </div>
}
