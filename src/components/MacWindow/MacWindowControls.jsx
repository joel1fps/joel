import { useLanguage } from '../../i18n/context.js'
export default function MacWindowControls({ title, state, onClose, onRestart, onMaximize }) {
  const { t } = useLanguage()
  const act = callback => event => { event.stopPropagation(); callback() }
  return <div className="mac-controls" aria-label={`${t('Controles de', 'Controls for')} ${title}`}>
    <button type="button" className="mac-control red" aria-label={`${t('Recolher', 'Collapse')} ${title}`} title={t('Recolher', 'Collapse')} onClick={act(onClose)}><span aria-hidden="true">×</span></button>
    <button type="button" className="mac-control yellow" aria-label={`${t('Reiniciar animação de', 'Restart animation for')} ${title}`} title={t('Reiniciar animação', 'Restart animation')} onClick={act(onRestart)}><span aria-hidden="true">↻</span></button>
    <button type="button" className="mac-control green" aria-label={`${state === 'maximized' ? t('Restaurar', 'Restore') : t('Maximizar', 'Maximize')} ${title}`} title={state === 'maximized' ? t('Restaurar tamanho', 'Restore size') : t('Maximizar', 'Maximize')} onClick={act(onMaximize)}><span aria-hidden="true">{state === 'maximized' ? '−' : '+'}</span></button>
  </div>
}
