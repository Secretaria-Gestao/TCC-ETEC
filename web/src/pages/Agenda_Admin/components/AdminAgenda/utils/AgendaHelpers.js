// Dias, meses e o domingo da semana ficam em services/agendaSemanal.js (usados pelas três agendas)
export const HORARIOS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00']

// Início e fim do atendimento ("14:30" e "15:15"). O fim fica null quando a duração não foi gravada.
// Usado pela grade e pela lista das telas estreitas.
export function horariosDoAtendimento(ag) {
    const opcoes = { hour: '2-digit', minute: '2-digit' }
    const inicio = new Date(ag.horario)
    const fim = ag.duracao_total ? new Date(inicio.getTime() + Number(ag.duracao_total) * 60000) : null

    return {
        inicio: inicio.toLocaleTimeString('pt-BR', opcoes),
        fim: fim ? fim.toLocaleTimeString('pt-BR', opcoes) : null,
    }
}

// Cor do cartão (e do item da lista) conforme o status. Pendente e confirmado usam a cor padrão.
export function classeDoStatus(status) {
    if (status === 'cancelado') return ' agenda-admin-cartao-cancelado'
    if (status === 'ausente') return ' agenda-admin-cartao-ausente'
    if (status === 'concluido') return ' agenda-admin-cartao-concluido'
    return ''
}
