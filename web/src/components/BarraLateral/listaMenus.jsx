// Itens da BarraLateral, que é a única barra de navegação do sistema.
// Cada tipo de usuário vê só o que pode usar: a BarraLateral descobre quem está logado e chama menuDoPerfil.

const iconePaginaPrincipal = () => (
    <svg xmlns="http://w3.org" viewBox="0 0 100 100" width="24" height="24" className='shrink-0 ml-[-2.5px]'>
        <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="50,15 15,45 85,45" />
            <rect x="23" y="45" width="54" height="40" />
            <rect x="42" y="60" width="16" height="25" />
        </g>
    </svg>
)

const iconeAgenda = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-5 h-5 shrink-0" viewBox="-2 -2 20 20">
        <path d="M11 6.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5z" />
        <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z" />
    </svg>
)

// Calendário com um "check": os atendimentos do próprio profissional
const iconeMinhaAgenda = () => (
    <svg
        className="w-5 h-5 shrink-0"
        viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.75"
        strokeLinecap="round" strokeLinejoin="round"
    >
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <polyline points="9 15.5 11 17.5 15 13.5" />
    </svg>
)

const iconeNovoHorario = () => (
    <svg
        className="w-5 h-5 shrink-0"
        viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.75"
        strokeLinecap="round" strokeLinejoin="round"
    >
        <rect x="2" y="4" width="17" height="17" rx="2" />
        <line x1="14.5" y1="2" x2="14.5" y2="6" />
        <line x1="6.5" y1="2" x2="6.5" y2="6" />
        <line x1="2" y1="9.5" x2="19" y2="9.5" />
        <circle cx="18" cy="18" r="4.5" fill="#1e293b" stroke="currentColor" strokeWidth="1.5" />
        <line x1="18" y1="16.3" x2="18" y2="19.7" />
        <line x1="16.3" y1="18" x2="19.7" y2="18" />
    </svg>
)

const iconeHistorico = () => (
    <svg
        className="w-5 h-5 shrink-0"
        viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.75"
        strokeLinecap="round" strokeLinejoin="round"
    >
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <polyline points="3 3 3 8 8 8" />
        <line x1="12" y1="7" x2="12" y2="12" />
        <line x1="12" y1="12" x2="15.5" y2="14" />
    </svg>
)

const iconeProfissionais = () => (
    <svg
        className="w-5 h-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
)

// Cifrão: o faturamento do salão
const iconeFinanceiro = () => (
    <svg
        className="w-5 h-5 shrink-0"
        viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.75"
        strokeLinecap="round" strokeLinejoin="round"
    >
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
)

// Gráfico de barras: quantos atendimentos cada profissional fez no mês
const iconeAtendimentosPorProfissional = () => (
    <svg
        className="w-5 h-5 shrink-0"
        viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.75"
        strokeLinecap="round" strokeLinejoin="round"
    >
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
)

const iconeServicos = () => (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <line x1="20" y1="4" x2="8.12" y2="15.88" />
        <line x1="14.47" y1="14.48" x2="20" y2="20" />
        <line x1="8.12" y1="8.12" x2="12" y2="12" />
    </svg>
)

// Polaroid: o mural de fotos do portfólio
const iconePortfolio = () => (
    <svg
        className="w-5 h-5 shrink-0"
        viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.75"
        strokeLinecap="round" strokeLinejoin="round"
    >
        <rect x="4" y="3" width="16" height="18" />
        <rect x="7" y="6" width="10" height="9" />
        <line x1="8" y1="18" x2="14" y2="18" />
    </svg>
)

const paginaPrincipal = { "to": "/", "titulo": "Página principal", "icone": iconePaginaPrincipal }

// Agenda dos atendimentos marcados com quem está logado; serve para qualquer profissional, inclusive admin e gerente.
const minhaAgenda = { "to": "/colaborador/agenda", "titulo": "Minha agenda", "icone": iconeMinhaAgenda }

// Mural de fotos e "Sobre mim" do próprio profissional; como a agenda, serve para qualquer profissional.
const meuPortfolio = { "to": "/portfolio/profissionais", "titulo": "Meu portfólio", "icone": iconePortfolio }

export const menuCliente = [
    paginaPrincipal,
    { "to": "/agendamento", "titulo": "Novo horário", "icone": iconeNovoHorario },
    { "to": "/agendamento/meus-agendamentos", "titulo": "Meus agendamentos", "icone": iconeAgenda },
    { "to": "/agendamento/historico", "titulo": "Histórico", "icone": iconeHistorico },
]

// Administrador (1) e gerente (2) cuidam do salão. Os dois também atendem, por isso têm a própria agenda.
export const menuGestao = [
    paginaPrincipal,
    { "to": "/admin/agenda", "titulo": "Agenda do salão", "icone": iconeAgenda },
    minhaAgenda,
    meuPortfolio,
    { "to": "/admin/financeiro", "titulo": "Financeiro", "icone": iconeFinanceiro },
    { "to": "/admin/atendimentos-por-profissional", "titulo": "Atendimentos por profissional", "icone": iconeAtendimentosPorProfissional },
    // O cadastro de um novo profissional abre pelo botão "Adicionar profissional" desta página
    { "to": "/admin/gerenciador-profissionais", "titulo": "Profissionais cadastrados", "icone": iconeProfissionais },
    { "to": "/admin/gerenciador-servicos", "titulo": "Serviços fornecidos", "icone": iconeServicos },
]

// Profissional (3): só a própria agenda. Nome, senha e foto ficam nas Configurações, no rodapé da barra.
export const menuProfissional = [
    paginaPrincipal,
    minhaAgenda,
    meuPortfolio,
]

// tipoUsuario: "cliente", "admin", "gerente" ou "profissional" (calculado na BarraLateral)
export function menuDoPerfil(tipoUsuario) {
    if (tipoUsuario === "admin" || tipoUsuario === "gerente") return menuGestao
    if (tipoUsuario === "profissional") return menuProfissional
    return menuCliente
}
