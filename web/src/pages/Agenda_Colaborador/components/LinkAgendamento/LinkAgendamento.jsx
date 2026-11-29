import { useMeuPerfil } from '../../../../services/pegarMeuPerfil.js'
import { useNotificacaoStore } from '@/Notificacao'

// Botão que copia o link de agendamento do salão do profissional logado.
// O cliente que abrir o link cai no /agendamento com o salão já escolhido (ex.: /agendamento?salao=gallifrey).
export default function LinkAgendamento() {
  const { data: perfil } = useMeuPerfil()
  const mostrarNotificacao = useNotificacaoStore((state) => state.mostrarNotificacao)

  // O slug vem junto do perfil (perfil.saloes). Só aparece para quem é profissional de um salão
  const slug = perfil?.saloes?.slug
  if (!perfil?.id_profissional || !slug) return null

  const link = `${window.location.origin}/agendamento?salao=${encodeURIComponent(slug)}`

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(link)
      mostrarNotificacao({ titulo: 'Link copiado!', texto: 'Envie para o cliente agendar um horário com você.' })
    } catch {
      // Alguns navegadores bloqueiam a cópia: mostra o link para copiar na mão
      mostrarNotificacao({ titulo: 'Não foi possível copiar', texto: `Copie o link: ${link}` })
    }
  }

  return (
    <button
      type="button"
      onClick={copiarLink}
      className="mt-2 self-start flex items-center gap-2 px-2 py-1 text-ameixa text-sm font-semibold hover:underline cursor-pointer"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
      Copiar link de agendamento
    </button>
  )
}
