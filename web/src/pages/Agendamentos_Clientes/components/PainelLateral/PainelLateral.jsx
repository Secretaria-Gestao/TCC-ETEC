import { useState } from 'react'
import { DIAS_SEMANA, MESES } from '../../../../services/agendaSemanal.js'
import './PainelLateral.css'

// Painel da direita de "Meus agendamentos": mini calendário, filtro e lista de profissionais.
// O dia escolhido e o filtro ficam no MeusAgendamentos, porque a agenda também usa os dois.
function PainelLateral({ diaSelecionado, aoEscolherDia, filtroProfissional, aoMudarFiltro, nomesProfissionais }) {
  // Guarda o mês que a pessoa abriu com ‹ › e para qual dia da agenda ela fez isso.
  // Se a agenda mudar de dia (abriu numa semana de outro mês, ou usou os botões de semana),
  // o mini calendário volta a mostrar o mês desse dia
  const [mesNavegado, setMesNavegado] = useState({ mes: diaSelecionado, doDia: diaSelecionado })
  const dataReferenciaMes = mesNavegado.doDia === diaSelecionado ? mesNavegado.mes : diaSelecionado

  function mudarMes(direcao) {
    const novaData = new Date(dataReferenciaMes)
    novaData.setDate(1) // sem isso, 31/jan + 1 mês vira março
    novaData.setMonth(novaData.getMonth() + direcao)
    setMesNavegado({ mes: novaData, doDia: diaSelecionado })
  }

  const hoje = new Date()
  const primeiroDiaMes = new Date(dataReferenciaMes.getFullYear(), dataReferenciaMes.getMonth(), 1)
  const ultimoDiaMes = new Date(dataReferenciaMes.getFullYear(), dataReferenciaMes.getMonth() + 1, 0)
  const vaziosMes = Array(primeiroDiaMes.getDay()).fill(null)
  const diasMes = Array.from({ length: ultimoDiaMes.getDate() }, (_, i) => i + 1)

  return (
    <div className="meus-agendamentos-painel-direito">

      <div className="meus-agendamentos-mini-calendario">
        <div className="meus-agendamentos-mini-calendario-cabecalho">
          <span>{MESES[dataReferenciaMes.getMonth()]} {dataReferenciaMes.getFullYear()}</span>
          <div>
            <button onClick={() => mudarMes(-1)} aria-label="Mês anterior">‹</button>
            <button onClick={() => mudarMes(1)} aria-label="Próximo mês">›</button>
          </div>
        </div>
        <div className="meus-agendamentos-mini-grade">
          {DIAS_SEMANA.map((dia) => (
            <div key={dia} className="meus-agendamentos-dia-semana">{dia}</div>
          ))}
          {vaziosMes.map((_, i) => (
            <div key={`vazio-${i}`} className="meus-agendamentos-dia meus-agendamentos-vazio"></div>
          ))}
          {diasMes.map((dia) => {
            const data = new Date(dataReferenciaMes.getFullYear(), dataReferenciaMes.getMonth(), dia)
            const ehHoje = data.toDateString() === hoje.toDateString()
            const ehSelecionado = data.toDateString() === diaSelecionado.toDateString()

            return (
              <button
                type="button"
                key={dia}
                className={`meus-agendamentos-dia${ehHoje ? ' meus-agendamentos-hoje' : ''}${ehSelecionado ? ' meus-agendamentos-selecionado' : ''}`}
                aria-pressed={ehSelecionado}
                onClick={() => aoEscolherDia(data)}
              >
                {dia}
              </button>
            )
          })}
        </div>
      </div>

      <div className="meus-agendamentos-selecao-equipe">
        <div className="meus-agendamentos-titulo-secao">Filtrar profissional</div>
        <select value={filtroProfissional} onChange={(e) => aoMudarFiltro(e.target.value)}>
          <option value="">Todos os profissionais</option>
          {nomesProfissionais.map((nome) => (
            <option key={nome} value={nome}>{nome}</option>
          ))}
        </select>
      </div>

      <div className="meus-agendamentos-titulo-secao">Profissionais dos seus agendamentos</div>
      <div id="meus-agendamentos-lista-profissionais">
        {nomesProfissionais.length === 0
          ? <p className="meus-agendamentos-sem-profissionais">Nenhum profissional ainda.</p>
          : nomesProfissionais.map((nome) => (
            <div key={nome} className="meus-agendamentos-cartao-profissional">
              <div className="meus-agendamentos-avatar-placeholder">{nome.charAt(0).toUpperCase()}</div>
              <div className="min-w-0">
                <div className="meus-agendamentos-nome" title={nome}>{nome}</div>
                <div className="meus-agendamentos-funcao">Profissional</div>
              </div>
            </div>
          ))
        }
      </div>

    </div>
  )
}

export default PainelLateral
