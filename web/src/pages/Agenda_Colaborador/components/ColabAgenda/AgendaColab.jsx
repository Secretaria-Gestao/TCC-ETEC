import { useState, useEffect } from 'react'
import { pegarSessao } from '../../../../services/pegarSessao.js'
import { agruparSemanaPorDia, obterDomingoDaSemana, diaInicialDaAgenda, diasDaSemana, DIAS_SEMANA, MESES } from '../../../../services/agendaSemanal.js'
import LinkAgendamento from '../LinkAgendamento/LinkAgendamento.jsx'
import MiniCalendario from '../MiniCalendario/MiniCalendario.jsx'
import './AgendaColab.css'

// Horas usadas quando o salão ainda não configurou o horário de funcionamento.
const PRIMEIRA_HORA_PADRAO = 8
const ULTIMA_HORA_PADRAO = 18

// Cor do cartão (e do item da lista) conforme o status. Pendente e confirmado usam a cor padrão.
function classeDoStatus(status) {
  if (status === 'cancelado') return ' agenda-profissional-cartao-cancelado'
  if (status === 'ausente') return ' agenda-profissional-cartao-ausente'
  if (status === 'concluido') return ' agenda-profissional-cartao-concluido'
  return ''
}

// "09:30:00" → 570 (minutos desde a meia-noite)
function textoParaMinutos(texto) {
  const [horas, minutos] = String(texto).split(':').map(Number)
  return horas * 60 + (minutos || 0)
}

// Monta as linhas da grade (uma por hora) a partir do horário de funcionamento do salão.
// Se algum agendamento da semana cair fora desse horário, a grade cresce para ele aparecer.
function montarHorasDaGrade(horarioFuncionamento, agendamentosDaSemana) {
  const diasAbertos = horarioFuncionamento.filter((dia) => !dia.fechado && dia.hora_abertura && dia.hora_fechamento)

  let primeiraHora = PRIMEIRA_HORA_PADRAO
  let ultimaHora = ULTIMA_HORA_PADRAO

  if (diasAbertos.length > 0) {
    primeiraHora = Math.min(...diasAbertos.map((dia) => Math.floor(textoParaMinutos(dia.hora_abertura) / 60)))
    // Fechando às 18:00, o último atendimento começa antes das 18:00, então a última linha é a das 17:00
    ultimaHora = Math.max(...diasAbertos.map((dia) => Math.floor((textoParaMinutos(dia.hora_fechamento) - 1) / 60)))
  }

  for (const ag of agendamentosDaSemana) {
    const hora = new Date(ag.horario).getHours()
    primeiraHora = Math.min(primeiraHora, hora)
    ultimaHora = Math.max(ultimaHora, hora)
  }

  return Array.from({ length: ultimaHora - primeiraHora + 1 }, (_, i) => primeiraHora + i)
}

// Início e fim do atendimento ("14:30" e "15:15"). O fim fica null quando a duração não foi gravada.
// Ficam separados porque, nas colunas estreitas da grade, "14:30 – 15:15" numa linha só quebrava em três.
function horariosDoAtendimento(ag) {
  const opcoes = { hour: '2-digit', minute: '2-digit' }
  const inicio = new Date(ag.horario)
  const fim = ag.duracao_total ? new Date(inicio.getTime() + Number(ag.duracao_total) * 60000) : null

  return {
    inicio: inicio.toLocaleTimeString('pt-BR', opcoes),
    fim: fim ? fim.toLocaleTimeString('pt-BR', opcoes) : null,
  }
}

function AgendaColaborador() {
  // Lista de agendamentos do profissional logado, vinda do back-end.
  const [agendamentos, setAgendamentos] = useState([])

  // Horário de funcionamento do salão (um item por dia da semana), usado para montar as linhas da grade.
  const [horarioFuncionamento, setHorarioFuncionamento] = useState([])

  // Data que controla qual semana está sendo exibida na grade central.
  const [dataReferenciaSemana, setDataReferenciaSemana] = useState(new Date())

  // Mensagem de erro ou aviso exibida abaixo da grade.
  const [mensagem, setMensagem] = useState('')

  // Controla qual cartão está com o menu de ações aberto (guarda o id_agendamento, ou null).
  const [agendamentoSelecionado, setAgendamentoSelecionado] = useState('null')

  // useEffect com [] roda apenas uma vez, quando o componente aparece na tela.
  // É aqui que fazemos a chamada à API para buscar os agendamentos do profissional.
  useEffect(() => {
    async function carregarAgendamentos() {
      const sessao = await pegarSessao()

      if (!sessao) {
        setMensagem('Você precisa estar logado para ver sua agenda.')
        return
      }

      // Na tabela profissionais, o id_profissional é o mesmo id do usuário no Supabase Auth.
      // Então usamos diretamente o id da sessão, sem precisar fazer uma busca extra.
      const id_profissional = sessao.user.id
      const token = sessao.access_token

      try {
        const resposta = await fetch(`/api/agendamentos/profissional/${id_profissional}`, {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` }
        })

        const resultado = await resposta.json()

        if (!resultado.sucesso) {
          setMensagem('Erro ao buscar agenda: ' + resultado.erro)
          return
        }

        setAgendamentos(resultado.agendamentos || [])

        setAgendamentos(antigos => antigos.map(ag => {
          const horarioFormatado = new Date(ag.horario).getTime();
          ag["horario"] = horarioFormatado

          return ag
        }))

        setHorarioFuncionamento(resultado.horario_funcionamento || [])

        // Abre na semana do próximo agendamento (ou na de hoje, se não houver nenhum)
        setDataReferenciaSemana(diaInicialDaAgenda(resultado.agendamentos || []))

      } catch (erro) {
        console.error('Erro na requisição:', erro)
        setMensagem('Erro de conexão. Tente novamente.')
      }
    }

    carregarAgendamentos()
  }, [])

  // Envia a mudança de status pro backend e, se der certo, atualiza
  // só o item alterado na lista local — sem precisar recarregar tudo.
  async function atualizarStatus(idAgendamento, novoStatus) {
    const sessao = await pegarSessao()
    const token = sessao.access_token

    try {
      const resposta = await fetch(`/api/agendamentos/status`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id_agendamento: idAgendamento, novo_status: novoStatus })
      })

      const resultado = await resposta.json()

      if (!resultado.sucesso) {
        setMensagem('Erro ao atualizar status: ' + resultado.erro)
        return
      }

      setAgendamentos((atuais) =>
        atuais.map((ag) =>
          ag.id_agendamento === idAgendamento ? { ...ag, status: novoStatus } : ag
        )
      )
      setAgendamentoSelecionado(null)

    } catch (erro) {
      console.error('Erro na requisição:', erro)
      setMensagem('Erro de conexão. Tente novamente.')
    }
  }

  // Domingo e sábado da semana exibida — usados no título e na montagem das células.
  const domingo = obterDomingoDaSemana(dataReferenciaSemana)
  const sabado = new Date(domingo)
  sabado.setDate(sabado.getDate() + 6)

  const tituloSemana = `${domingo.getDate()} de ${MESES[domingo.getMonth()]} - ${sabado.getDate()} de ${MESES[sabado.getMonth()]}`

  // Agendamentos da semana exibida: definem se a grade precisa de horas fora do funcionamento do salão.
  const domingoSeguinte = new Date(domingo)
  domingoSeguinte.setDate(domingoSeguinte.getDate() + 7)
  const agendamentosDaSemana = agendamentos.filter((ag) => {
    const dataAg = new Date(ag.horario)
    return dataAg >= domingo && dataAg < domingoSeguinte
  })

  const horasDaGrade = montarHorasDaGrade(horarioFuncionamento, agendamentosDaSemana)

  // Avança ou recua a semana exibida. direcao = 1 (próxima) ou -1 (anterior).
  function mudarSemana(direcao) {
    const novaData = new Date(dataReferenciaSemana)
    novaData.setDate(novaData.getDate() + direcao * 7)
    setDataReferenciaSemana(novaData)
  }

  const horarioAgora = Date.now()

  // Lista que aparece no lugar da grade quando falta largura (o CSS decide qual das duas mostrar)
  const diasDaLista = agruparSemanaPorDia(agendamentosDaSemana, domingo)

  // Abre e fecha o menu de status de um agendamento (usado na grade e na lista)
  function alternarMenu(ag) {
    setAgendamentoSelecionado(agendamentoSelecionado === ag.id_agendamento ? null : ag.id_agendamento)
  }

  // Menu com as mudanças de status permitidas. Fica numa função porque a grade e a lista mostram o mesmo menu.
  function menuDeAcoes(ag) {
    if (agendamentoSelecionado !== ag.id_agendamento) return null
    if (!["confirmado", "pendente"].includes(ag.status)) return null

    const jaPassou = horarioAgora > new Date(ag.horario).getTime()

    return (
      <div className="agenda-profissional-menu-acoes">
        {!jaPassou && ag.status != "confirmado" && (<button onClick={() => atualizarStatus(ag.id_agendamento, 'confirmado')}>Confirmar</button>)}
        {jaPassou && ag.status === "confirmado" && (<button onClick={() => atualizarStatus(ag.id_agendamento, 'concluido')}>Concluir</button>)}
        <button onClick={() => atualizarStatus(ag.id_agendamento, 'cancelado')}>Cancelar</button>
        {jaPassou && ag.status === "confirmado" && (<button onClick={() => atualizarStatus(ag.id_agendamento, 'ausente')}>Registrar ausência</button>)}
      </div>
    )
  }

  return (
    <div className="agenda-profissional-janela">

      {/* A navegação fica na BarraLateral, renderizada pela página */}

      {/* Grade semanal central */}
      <div className="agenda-profissional-conteudo">

        {/* Semana com um botão em cada ponta */}
        <div className="agenda-profissional-cabecalho">
          <div className="agenda-profissional-navegacao-semana">
            <button type="button" className="agenda-profissional-semana-anterior" onClick={() => mudarSemana(-1)}>‹ Voltar uma semana</button>
            <span className="agenda-profissional-titulo-semana">{tituloSemana}</span>
            <button type="button" className="agenda-profissional-semana-proxima" onClick={() => mudarSemana(1)}>Ir para próxima semana ›</button>
          </div>
        </div>

        <div className="agenda-profissional-grade-wrapper">
          <table className="agenda-profissional-grade">
            <thead>
              <tr>
                <th className="agenda-profissional-coluna-hora"></th>
                {diasDaSemana(domingo).map(({ nome, numero }) => (
                  <th key={nome}>
                    {nome}
                    <span className="ml-1.5 text-base">{numero}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {horasDaGrade.map((hora) => (
                <tr key={hora}>
                  <td className="agenda-profissional-coluna-hora">{`${String(hora).padStart(2, '0')}:00`}</td>

                  {/* Para cada linha de horário, gera 7 colunas (dom → sáb) */}
                  {Array.from({ length: 7 }, (_, diaIndex) => {
                    const dataCelula = new Date(domingo)
                    dataCelula.setDate(dataCelula.getDate() + diaIndex)

                    // Todos os agendamentos deste dia que começam nesta hora (ex.: 14:00 e 14:30).
                    // A API já devolve em ordem de horário.
                    const agendamentosDoSlot = agendamentosDaSemana.filter((ag) => {
                      const dataAg = new Date(ag.horario)
                      const mesmoDia = dataAg.toDateString() === dataCelula.toDateString()
                      const mesmaHora = dataAg.getHours() === hora
                      return mesmoDia && mesmaHora
                    })

                    return (
                      <td key={diaIndex}>
                        {agendamentosDoSlot.length > 0 && (
                          <div className="agenda-profissional-slot">
                            {agendamentosDoSlot.map((ag) => (
                              // Cartão exibido dentro da célula para cada agendamento.
                              // Mostra o horário, o cliente, os serviços e o status do agendamento.
                              <div
                                key={ag.id_agendamento}
                                className={`agenda-profissional-cartao${classeDoStatus(ag.status)}`}
                              >
                                {/* Linha do horário igual à do cartão do cliente: relógio, horário e o botão de status */}
                                <div className="agenda-profissional-cartao-horario flex">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                                    <circle cx="12" cy="12" r="9" />
                                    <polyline points="12 7 12 12 15.5 14" />
                                  </svg>
                                  <span>{horariosDoAtendimento(ag).inicio}</span>

                                  <button
                                    type="button"
                                    className="agenda-profissional-botao-status"
                                    title="Mudar status do agendamento"
                                    aria-label="Mudar status do agendamento"
                                    aria-expanded={agendamentoSelecionado === ag.id_agendamento}
                                    onClick={() => alternarMenu(ag)}
                                  >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                      <circle cx="12" cy="5" r="2" />
                                      <circle cx="12" cy="12" r="2" />
                                      <circle cx="12" cy="19" r="2" />
                                    </svg>
                                  </button>
                                </div>
                                {horariosDoAtendimento(ag).fim && (
                                  <span className="agenda-profissional-cartao-fim mb-1">até {horariosDoAtendimento(ag).fim}</span>
                                )}
                                <b>{ag.cliente || 'Cliente'}</b>
                                {ag.servicos?.length > 0 && (
                                  <span className="agenda-profissional-cartao-servicos">{ag.servicos.join(', ')}</span>
                                )}
                                <span className="capitalize">{ag.status}</span>

                                {menuDeAcoes(ag)}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Em telas estreitas a grade fica apertada: o CSS esconde ela e mostra esta lista */}
        <div className="agenda-profissional-lista">
          {diasDaLista.length === 0
            ? <p className="agenda-profissional-mensagem">Nenhum agendamento nesta semana.</p>
            : diasDaLista.map(({ data, agendamentos: doDia }) => (
              <section key={data.toDateString()} className="agenda-profissional-lista-dia">
                <h3 className="agenda-profissional-lista-data">
                  {DIAS_SEMANA[data.getDay()]}, {data.getDate()} de {MESES[data.getMonth()]}
                </h3>

                {doDia.map((ag) => {
                  const { inicio, fim } = horariosDoAtendimento(ag)

                  return (
                    <div key={ag.id_agendamento} className={`agenda-profissional-lista-item${classeDoStatus(ag.status)}`}>
                      <div className="agenda-profissional-lista-linha">
                        <span className="agenda-profissional-lista-hora">
                          {inicio}
                          {fim && <small>até {fim}</small>}
                        </span>
                        <span className="agenda-profissional-lista-info">
                          <b>{ag.cliente || 'Cliente'}</b>
                          {ag.servicos?.length > 0 && <span>{ag.servicos.join(', ')}</span>}
                        </span>
                        <span className="agenda-profissional-lista-status">{ag.status}</span>
                        <button
                          type="button"
                          className="agenda-profissional-lista-mais"
                          title="Mudar status do agendamento"
                          aria-label={`Mudar status do agendamento das ${inicio} com ${ag.cliente || 'cliente'}`}
                          aria-expanded={agendamentoSelecionado === ag.id_agendamento}
                          onClick={() => alternarMenu(ag)}
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <circle cx="12" cy="5" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="12" cy="19" r="2" />
                          </svg>
                        </button>
                      </div>

                      {menuDeAcoes(ag)}
                    </div>
                  )
                })}
              </section>
            ))
          }
        </div>

        {/* Logo abaixo da agenda, na esquerda */}
        <LinkAgendamento />

        {mensagem &&<p className="agenda-profissional-mensagem">{mensagem}</p>}

      </div>

      {/* Sidebar direita: mini-calendário para navegar por meses */}
      <MiniCalendario diaSelecionado={dataReferenciaSemana} aoEscolherDia={setDataReferenciaSemana} />

    </div>
  )
}

export default AgendaColaborador