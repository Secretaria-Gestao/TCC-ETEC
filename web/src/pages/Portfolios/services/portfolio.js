import { useQuery } from "@tanstack/react-query"

import { pegarSessao } from "../../../services/pegarSessao.js"
import { useNotificacaoStore } from "@/Notificacao"

// Requisições da página "Meu portfólio". O componente só recebe as fotos já prontas para a tela
// (data em dd/mm/aaaa, nome do serviço solto) e manda os dados do jeito que a API espera.

// Faz a requisição com o token da sessão. Devolve o JSON da API, ou null se deu erro
// (e nesse caso já mostra a notificação com o motivo).
export async function requisicao(url, opcoes = {}, tituloErro = "Algo deu errado") {
    const mostrarNotificacao = useNotificacaoStore.getState().mostrarNotificacao
    const sessao = await pegarSessao()

    if (!sessao?.access_token) {
        mostrarNotificacao({
            titulo: "Erro ao continuar na página",
            texto: "Sua sessão expirou, faça login novamente",
            mostrarBotao: true,
            textoBotao: "Voltar",
            funcaoBotao: () => (window.location.href = "/")
        })
        return null
    }

    try {
        // Com FormData o navegador define o Content-Type sozinho (com o "boundary" das partes do arquivo)
        const ehArquivo = opcoes.body instanceof FormData
        const resposta = await fetch(url, {
            ...opcoes,
            headers: {
                "Authorization": `Bearer ${sessao.access_token}`,
                ...(ehArquivo || !opcoes.body ? {} : { "Content-Type": "application/json" })
            }
        })
        const resultado = await resposta.json()

        if (!resultado.sucesso) {
            mostrarNotificacao({ titulo: tituloErro, texto: resultado.erro ?? "Tente novamente" })
            return null
        }

        return resultado

    } catch (erro) {
        console.error(`Erro na requisição ${url}:`, erro)
        mostrarNotificacao({ titulo: tituloErro, texto: "Não foi possível falar com o servidor" })
        return null
    }
}

// Do formato do banco para o da polaroid
export function fotoParaTela(foto) {
    const [ano, mes, dia] = foto.criado_em.slice(0, 10).split("-")

    return {
        id: foto.id,
        url: foto.url_imagem,
        titulo: foto.titulo,
        servico: foto.servicos?.nome_servico ?? "",
        data: foto.criado_em.slice(0, 10),
        dataBR: `${dia}/${mes}/${ano}`
    }
}

// Data de hoje no mesmo formato, para a prévia da foto antes de salvar
export function hojeParaTela() {
    const hoje = new Date()
    const ano = hoje.getFullYear()
    const mes = String(hoje.getMonth() + 1).padStart(2, "0")
    const dia = String(hoje.getDate()).padStart(2, "0")
    return { data: `${ano}-${mes}-${dia}`, dataBR: `${dia}/${mes}/${ano}` }
}

async function buscarMeuPortfolio() {
    const resultado = await requisicao("/api/portfolio/meu-portfolio", {}, "Erro ao carregar o portfólio")

    // O useQuery precisa de um erro para mostrar o estado de falha na tela
    if (!resultado) throw new Error("Não foi possível carregar o portfólio")

    return {
        servicos: resultado.servicos,
        fotos: resultado.fotos.map(fotoParaTela),
        limite: resultado.limite
    }
}

// Quem adiciona, remove ou move uma foto precisa chamar invalidateQueries({ queryKey: ["portfolio"] }) depois.
export function useMeuPortfolio() {
    return useQuery({ queryKey: ["portfolio"], queryFn: buscarMeuPortfolio })
}

// Devolve o id da foto criada (para a tela "revelar" ela), ou null se deu erro
export async function adicionarFoto(arquivo, titulo, idServico) {
    const form = new FormData()
    form.append("foto", arquivo)
    form.append("titulo", titulo)
    if (idServico) form.append("id_servico", idServico)

    const resultado = await requisicao("/api/portfolio/adicionar-foto", { method: "POST", body: form }, "Falha ao salvar a foto")
    if (!resultado) return null

    useNotificacaoStore.getState().mostrarNotificacao({ titulo: "Foto adicionada ao mural" })
    return resultado.foto.id
}

export async function removerFoto(id) {
    const resultado = await requisicao("/api/portfolio/remover-foto", {
        method: "POST",
        body: JSON.stringify({ id })
    }, "Falha ao remover a foto")

    return Boolean(resultado)
}

// direcao: -1 leva a foto uma casa para trás no mural, 1 uma casa para frente
export async function moverFoto(id, direcao) {
    const resultado = await requisicao("/api/portfolio/mover-foto", {
        method: "POST",
        body: JSON.stringify({ id, direcao })
    }, "Falha ao reordenar o mural")

    return Boolean(resultado)
}

export async function salvarBio(bio) {
    const resultado = await requisicao("/api/portfolio/editar-bio", {
        method: "POST",
        body: JSON.stringify({ bio })
    }, "Falha ao salvar o texto")

    if (!resultado) return false

    useNotificacaoStore.getState().mostrarNotificacao({ titulo: "Texto salvo" })
    return true
}
