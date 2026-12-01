import { pegarSessao } from '../../../../services/pegarSessao.js'

// Busca todos os agendamentos do salão do usuário logado.
// Devolve a resposta da API como veio ({ sucesso, agendamentos } ou { sucesso: false, erro }).
export async function buscarAgendamentosSalao() {
    const sessao = await pegarSessao()

    const resposta = await fetch('/api/agendamentos/salao', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${sessao.access_token}` }
    })

    return resposta.json()
}
