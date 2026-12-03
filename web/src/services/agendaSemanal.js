// Partes usadas pelas agendas semanais (a do cliente e a do profissional)

export const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

// Recebe qualquer data e devolve o domingo da semana dela, à meia-noite
export function obterDomingoDaSemana(data) {
    const novaData = new Date(data)
    novaData.setDate(novaData.getDate() - novaData.getDay())
    novaData.setHours(0, 0, 0, 0)
    return novaData
}

// Cabeçalho da grade: os 7 dias da semana que começa no domingo, com o nome curto e o número do dia
export function diasDaSemana(domingo) {
    return DIAS_SEMANA.map((nome, i) => {
        const data = new Date(domingo)
        data.setDate(data.getDate() + i)
        return { nome, numero: data.getDate() }
    })
}

// Dia em que a agenda abre: o primeiro agendamento (não cancelado) a partir do domingo desta semana.
// Se esta semana tem agendamento, fica nela; se não, pula para a próxima semana que tenha.
// Sem nenhum agendamento daqui para frente, abre na semana de hoje.
export function diaInicialDaAgenda(agendamentos) {
    const domingoDeHoje = obterDomingoDaSemana(new Date())

    const proximos = agendamentos
        .filter((ag) => ag.status?.toLowerCase() !== 'cancelado')
        .map((ag) => new Date(ag.horario))
        .filter((data) => data >= domingoDeHoje)
        .sort((a, b) => a - b)

    return proximos[0] ?? new Date()
}

// Usada pela lista que substitui a grade em telas estreitas:
// devolve só os dias da semana que têm agendamento, cada um com seus horários em ordem
export function agruparSemanaPorDia(agendamentos, domingo) {
    const dias = []

    for (let i = 0; i < 7; i++) {
        const data = new Date(domingo)
        data.setDate(data.getDate() + i)

        const doDia = agendamentos
            .filter((ag) => new Date(ag.horario).toDateString() === data.toDateString())
            .sort((a, b) => new Date(a.horario) - new Date(b.horario))

        if (doDia.length > 0) dias.push({ data, agendamentos: doDia })
    }

    return dias
}
