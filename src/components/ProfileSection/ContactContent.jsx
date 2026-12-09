import { motion as Motion } from 'motion/react'
import { contacts } from '../../data/profile.js'
import { contactDescriptionsEn } from '../../data/profileEn.js'
import { useLanguage } from '../../i18n/context.js'

export default function ContactContent({ active = true }) {
  const { t } = useLanguage()
  return <>
    <p className="contact-intro">{t('Se quiser conhecer melhor meus projetos, acompanhar o que estou desenvolvendo ou simplesmente trocar uma ideia, você pode me encontrar por aqui.', 'If you’d like to learn more about my projects, follow what I’m developing or simply have a chat, you can find me here.')}</p>
    <div className="profile-contact-grid">
      {contacts.map((contact, index) => (
        <Motion.a
          className="profile-contact-card"
          key={contact.name}
          href={contact.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${contact.name} — ${t('abre em nova aba', 'opens in a new tab')}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: active ? 1 : 0, y: active ? 0 : 10 }}
          transition={{ duration: 0.25, delay: index * 0.06 }}
          whileHover={{ y: -3 }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {contact.instagram
              ? <g fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /></g>
              : <path d={contact.path} />}
          </svg>
          <span><strong>{contact.name}</strong><span className="contact-description">{t(contact.description, contactDescriptionsEn[index])}</span></span>
          <span className="contact-card-arrow" aria-hidden="true">↗</span>
        </Motion.a>
      ))}
    </div>
  </>
}
