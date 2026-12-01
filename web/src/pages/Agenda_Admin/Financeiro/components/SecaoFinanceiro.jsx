import { useState } from 'react'
import SecaoAcertos from './SecaoAcertos.jsx'
import './Financeiro.css'

function SecaoFinanceiro({ totalSemana, agendamentos }) {
    const  [mesRef, setMesRef] = useState(() => {
        const hoje = new Date()
        return new Date( hoje.getFullYear(), hoje.getMonth(), 1)
    })

    function mudarMes(delta) {
        setMesRef((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1))
    }

    const tituloMes = mesRef.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })


    const concluidos = agendamentos.filter((ag) => {
    const data = new Date(ag.horario)
    return (
        ag.status?.toLowerCase().startsWith('conclu') && data.getMonth() === mesRef.getMonth() && data.getFullYear() === mesRef.getFullYear()
    )
})
.sort((a, b) => new Date(b.horario) - new Date(a.horario))

const faturamentoMes = concluidos.reduce((soma, ag) => soma + Number(ag.preco || 0), 0)

const semPreco = concluidos.filter((ag) => ag.preco == null).length

const formatarReal = (v) =>
    Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

    return (
        <div className="agenda-admin-secao">
            <h2>Financeiro</h2>
            {/* Navegação entre meses + total */}
        <div className="self-center justify-center flex">
          <button className='button-calendario-estilo' onClick={() => mudarMes(-1)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="var(--color-marfim)" class="bi bi-caret-left-fill" viewBox="0 0 16 16">
                <path d="m3.86 8.753 5.482 4.796c.646.566 1.658.106 1.658-.753V3.204a1 1 0 0 0-1.659-.753l-5.48 4.796a1 1 0 0 0 0 1.506z"/>
            </svg>
          </button>
          <span style={{ textTransform: 'capitalize' }}>{tituloMes}</span>
          <button className='button-calendario-estilo' onClick={() => mudarMes(1)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="var(--color-marfim)" class="bi bi-caret-right-fill" viewBox="0 0 16 16">
                <path d="m12.14 8.753-5.482 4.796c-.646.566-1.658.106-1.658-.753V3.204a1 1 0 0 1 1.659-.753l5.48 4.796a1 1 0 0 1 0 1.506z"/>
            </svg>
          </button>
        </div>
         <p className="agenda-admin-financeiro-total">
              Faturamento bruto: <b>{formatarReal(faturamentoMes)}</b>
        </p>
        {semPreco > 0 && (
         <p className="agenda-admin-vazio">
        {semPreco} atendimento(s) sem preço registrado não entraram na soma.
         </p>
)}
        <SecaoAcertos mes={mesRef} />

            <div className="agenda-admin-card-financeiro">
                <p className="agenda-admin-label">Receita desta semana</p>
                <p className="agenda-admin-valor">{formatarReal(totalSemana)}</p>
            </div>

            <div className="agenda-admin-lista-transacoes">
               <p className="agenda-admin-titulo-lista">Atendimentos concluídos</p>
                {concluidos.length === 0
                    ? <p className="agenda-admin-vazio">Nenhum atendimento concluído.</p>
                    : concluidos.map((ag) => (
                        <div key={ag.id_agendamento} className="agenda-admin-transacao">
                            <span>{new Date(ag.horario).toLocaleDateString('pt-BR')}</span>
                            <span>{ag.profissional} → {ag.cliente}</span>
                            <span>{formatarReal(ag.preco)}</span>
                        </div>
                    ))
                }
            </div>
        </div>
    )
}

export default SecaoFinanceiro