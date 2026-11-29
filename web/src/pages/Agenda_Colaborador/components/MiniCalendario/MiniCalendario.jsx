import { useState } from 'react'
import { DIAS_SEMANA, MESES } from '../../../../services/agendaSemanal.js'
import './MiniCalendario.css'

// Painel da direita da agenda do profissional: mini calendário para pular para outra semana.
// O dia escolhido fica no AgendaColab, porque a grade também usa ele.
function MiniCalendario({ diaSelecionado, aoEscolherDia }) {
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

  // Quadradinhos vazios antes do dia 1 (ex: se o mês começa numa quarta, ficam 3 vazios antes).
  const vaziosMes = Array(primeiroDiaMes.getDay()).fill(null)
  const diasMes = Array.from({ length: ultimoDiaMes.getDate() }, (_, i) => i + 1)

  return (
    <div className="agenda-profissional-painel-direito">
      <div className="agenda-profissional-mini-calendario">
        <div className="agenda-profissional-mini-calendario-cabecalho">
          <span>{MESES[dataReferenciaMes.getMonth()]} {dataReferenciaMes.getFullYear()}</span>
          <div>
            <button onClick={() => mudarMes(-1)} aria-label="Mês anterior">‹</button>
            <button onClick={() => mudarMes(1)} aria-label="Próximo mês">›</button>
          </div>
        </div>
        <div className="agenda-profissional-mini-grade">
          {DIAS_SEMANA.map((dia) => (
            <div key={dia} className="agenda-profissional-dia-semana">{dia}</div>
          ))}
          {vaziosMes.map((_, i) => (
            <div key={`vazio-${i}`} className="agenda-profissional-dia agenda-profissional-vazio"></div>
          ))}
          {diasMes.map((dia) => {
            const data = new Date(dataReferenciaMes.getFullYear(), dataReferenciaMes.getMonth(), dia)
            const ehHoje = data.toDateString() === hoje.toDateString()
            const ehSelecionado = data.toDateString() === diaSelecionado.toDateString()

            return (
              // Clicar em um dia pula a grade direto para a semana que contém esse dia
              <button
                type="button"
                key={dia}
                className={`agenda-profissional-dia${ehHoje ? ' agenda-profissional-hoje' : ''}${ehSelecionado ? ' agenda-profissional-selecionado' : ''}`}
                aria-pressed={ehSelecionado}
                onClick={() => aoEscolherDia(data)}
              >
                {dia}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default MiniCalendario
