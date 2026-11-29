import { pegarSessao } from "../../../services/pegarSessao"

export async function buscarServicos(profissionalSelecionado) {
    const sessao = await pegarSessao()

    if (!sessao) {
        return []
    }

    const resposta = await fetch("/api/buscar/servicos-agendamento",{
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${sessao.access_token}`
        },
        body: JSON.stringify({
            "profissional_selecionado": profissionalSelecionado
        })
    })

    const resultado = await resposta.json()

    if (!resultado.sucesso) {
        return []
    }

    return resultado.servicos

}

// Preço e duração (em minutos) somados dos serviços escolhidos, a mesma conta da API.
// "escolhidos" são ids; "todosServicos" é a lista que o buscarServicos devolveu.
export function somarServicos(escolhidos, todosServicos) {
    return escolhidos.reduce((total, id) => {
        const servico = todosServicos.find((s) => s.id_servico === id)?.servicos
        return {
            preco: total.preco + Number(servico?.preco_servico || 0),
            duracao: total.duracao + Number(servico?.duracao || 0)
        }
    }, { preco: 0, duracao: 0 })
}