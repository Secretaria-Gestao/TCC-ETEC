import { useQuery } from "@tanstack/react-query"

import { requisicao, fotoParaTela } from "./portfolio.js"

// Requisição da visão do cliente: o portfólio de um profissional, só leitura.
// A API só devolve o que é público (nome, cargo, foto, bio, salão, serviços e fotos).

async function buscarPortfolioDoProfissional(idProfissional) {
    const resultado = await requisicao(`/api/portfolio/profissional/${idProfissional}`, {}, "Erro ao carregar o portfólio")

    // O useQuery precisa de um erro para mostrar o estado de falha na tela
    if (!resultado) throw new Error("Não foi possível carregar o portfólio")

    return {
        profissional: resultado.profissional,
        servicos: resultado.servicos,
        fotos: resultado.fotos.map(fotoParaTela)
    }
}

export function usePortfolioDoProfissional(idProfissional) {
    return useQuery({
        queryKey: ["portfolio", "profissional", idProfissional],
        queryFn: () => buscarPortfolioDoProfissional(idProfissional)
    })
}
