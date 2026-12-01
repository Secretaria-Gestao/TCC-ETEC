import { useState, useEffect } from 'react'
import { obterDomingoDaSemana, diaInicialDaAgenda, MESES } from '../../../../services/agendaSemanal.js'
import { buscarAgendamentosSalao } from '../services/buscarAgendamentosSalao.js'

import NavegacaoSemana from './NavegacaoSemana'
import GradeSemanal from './GradeSemanal'
import ListaSemanal from './ListaSemanal'
import MiniCalendario from './MiniCalendario'
import FiltroProfissional from './FiltroProfissional'
import SecaoFinanceiro from '../../Financeiro/components/SecaoFinanceiro'
import SecaoProfissionais from '../../Profissionais/components/SecaoProfissionais'

// Além da agenda, este arquivo traz a moldura (janela, área central, painel direito)
// e a base comum que o Financeiro e o Profissionais também usam
import './Agenda.css'

// A seção vem da rota, e cada uma tem o seu item na BarraLateral: 'agenda', 'financeiro' ou 'profissionais'.
function AgendaAdmin({ secaoAtiva = 'agenda' }) {
    const [agendamentos, setAgendamentos] = useState([])
    const [filtroProfissional, setFiltroProfissional] = useState('')
    const [dataReferenciaSemana, setDataReferenciaSemana] = useState(new Date())
    const [mensagem, setMensagem] = useState('')

    useEffect(() => {
        async function carregarAgendamentos() {
            try {
                const resultado = await buscarAgendamentosSalao()

                if (!resultado.sucesso) {
                    setMensagem('Erro ao buscar agendamentos: ' + resultado.erro)
                    return
                }


            const agendamentosTratados = (resultado.agendamentos || []).map((ag) => ({
                ...ag,
                profissional: ag.profissionais?.nome_profissional,
                id_profissional: ag.profissionais?.id_profissional,
                cliente: ag.clientes?.nome_cliente,
            }))   

            setAgendamentos(agendamentosTratados)

            // Abre na semana do próximo agendamento do salão (ou na de hoje, se não houver nenhum)
            setDataReferenciaSemana(diaInicialDaAgenda(agendamentosTratados))
            } catch (erro) {
                console.error(erro)
                setMensagem('Erro ao buscar agendamentos: ' + erro.message)
            }
        }
        carregarAgendamentos()

    }, [])
    
    const nomesUnicos = [...new Set(agendamentos.map((ag) => ag.profissional).filter(Boolean))]

    const domingo = obterDomingoDaSemana(dataReferenciaSemana)
    const sabado = new Date(domingo)
    sabado.setDate(sabado.getDate() + 6)
    const tituloSemana = `${domingo.getDate()} de ${MESES[domingo.getMonth()]} - ${sabado.getDate()} de ${MESES[sabado.getMonth()]}`

    function mudarSemana(direcao) {
        const novaData = new Date(dataReferenciaSemana)
        novaData.setDate(novaData.getDate() + direcao * 7)
        setDataReferenciaSemana(novaData)
    }

    const fimSemana = new Date(domingo)
    fimSemana.setDate(fimSemana.getDate() + 7)

    const totalSemana = agendamentos
        .filter((ag) => {
            const dataAg = new Date(ag.horario)

            const concluido = ag.status?.toLowerCase().startsWith('conclu')
            return concluido && dataAg >= domingo && dataAg < fimSemana
        })
        .reduce((soma, ag) => soma + Number (ag.preco || 0), 0)

    // Aplica o filtro de profissional antes de passar pra grade da seção "Agenda".
    const agendamentosFiltrados = filtroProfissional
        ? agendamentos.filter((ag) => ag.profissional === filtroProfissional)
        : agendamentos

    return (
        <div className="agenda-admin-janela">
            <div className="agenda-admin-conteudo">
                {secaoAtiva === 'agenda' && (
                    <>
                        <NavegacaoSemana tituloSemana={tituloSemana} mudarSemana={mudarSemana} />
                        <GradeSemanal
                            domingo={domingo}
                            agendamentos={agendamentosFiltrados}
                            campoPrincipal="profissional"
                            campoSecundario="cliente"
                        />
                        <ListaSemanal domingo={domingo} agendamentos={agendamentosFiltrados} />
                        {mensagem && <p className="agenda-admin-mensagem">{mensagem}</p>}
                    </>
                )}

                {secaoAtiva === 'financeiro' && (
                    <SecaoFinanceiro totalSemana={totalSemana} agendamentos={agendamentos} />
                )}

                {secaoAtiva === 'profissionais' && (
                    <SecaoProfissionais nomesUnicos={nomesUnicos} agendamentos={agendamentos} />
                )}
            </div>

            <div className="agenda-admin-painel-direito">
                <MiniCalendario diaSelecionado={dataReferenciaSemana} aoEscolherDia={setDataReferenciaSemana} />

                {secaoAtiva === 'agenda' && (
                    <FiltroProfissional
                        filtroProfissional={filtroProfissional}
                        setFiltroProfissional={setFiltroProfissional}
                        nomesUnicos={nomesUnicos}
                    />
                )}
            </div>
        </div>
    )
}

export default AgendaAdmin