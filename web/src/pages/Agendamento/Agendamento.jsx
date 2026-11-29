import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { mandarAgendamento } from './services/Agendamento.js'
import { buscarHorarios, horariosDisponiveis, regraDoDia } from '../../services/horariosSalao.js'
import { buscarDisponibilidade } from '../../services/horariosProfissional.js'

import { buscarTodosProfissionais } from "../../services/BuscarProfissionais.js"
import { buscarSaloes } from './services/buscarSaloes.js'
import { buscarServicos, somarServicos } from "./services/buscarServicos.js"
import { useNotificacaoStore } from "@/Notificacao"

import BarraLateral from "@/BarraLateral/BarraLateral"
import Card1 from './components/Card1/Card1'
import Card2 from "./components/Card2/Card2"
import './Agendamento.css'
import './components/Cards.css'

export default function Agendamento() {

    const navegar = useNavigate()
    const [todosProfissionais, setTodosProfissionais] = useState([])
    const [todosServicos, setTodosServicos] = useState([])
    const [todosSaloes, setTodosSaloes] = useState([])
    const [dados, setDados] = useState({
        servicos: [],
        profissional: "",
        dia: "",
        horario: "",
        endereco: ""
    })
    const mostrarNotificacao = useNotificacaoStore((state) => state.mostrarNotificacao)

    const [enviando, setEnviando] = useState(false)

    // Horários de funcionamento do salão escolhido ([] = salão sem horários configurados)
    const [horariosSalao, setHorariosSalao] = useState([])

    const hoje = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)

    // Link que o profissional manda para o cliente: /agendamento?salao=slug-do-salao
    // Links antigos (?id_salao=46&id_profissional=...) continuam funcionando.
    // Sem o parâmetro (ou com um salão que não existe), fica o primeiro da lista, como antes
    const [parametros] = useSearchParams()
    const slugDoLink = parametros.get('salao')
    const salaoDoLink = parametros.get('id_salao')
    const profissionalDoLink = parametros.get('id_profissional')

    useEffect(() => {
        async function buscarDados() {
            const respostaSaloes = await buscarSaloes()

            if (!respostaSaloes || respostaSaloes.length === 0) {
                setTodosSaloes([])
                return
            }

            // String(): o id da URL é texto, o da API é número
            const salao = respostaSaloes.find((s) => (slugDoLink && s.slug === slugDoLink) || String(s.id_salao) === salaoDoLink)
                ?? respostaSaloes[0]

            setTodosSaloes(respostaSaloes)
            setDados((dadosAntigos) => ({
                ...dadosAntigos,
                endereco: salao.id_salao
            }))
        }

        buscarDados()
    }, [slugDoLink, salaoDoLink])

    // Recarrega sempre que o cliente troca de salão (dados.endereco guarda o id_salao)
    useEffect(() => {
        if (!dados.endereco) { setHorariosSalao([]); return }
        buscarHorarios(dados.endereco)
            .then(setHorariosSalao)
            .catch(() => setHorariosSalao([])) // se falhar, não bloqueia o agendamento
    }, [dados.endereco])

    const regra = regraDoDia(horariosSalao, dados.dia)

    // A lista de horários já só mostra os que cabem no funcionamento; o aviso explica por que ela ficou vazia
    const avisoHorario = regra?.fechado ? 'O salão não funciona neste dia.' : ''

    // Expediente e horários já marcados do profissional no dia escolhido (null = ainda não carregou)
    const [disponibilidade, setDisponibilidade] = useState(null)

    useEffect(() => {
        if (!dados.profissional || !dados.dia) { setDisponibilidade(null); return }
        let cancelado = false // evita que a resposta de outro profissional/dia sobrescreva a atual
        buscarDisponibilidade(dados.profissional, dados.dia)
            .then((resultado) => { if (!cancelado) setDisponibilidade(resultado) })
            .catch(() => { if (!cancelado) setDisponibilidade(null) }) // se falhar, a API ainda confere ao enviar
        return () => { cancelado = true }
    }, [dados.profissional, dados.dia])

    const { preco, duracao } = somarServicos(dados.servicos, todosServicos)

    // Opções do campo de horário (de 5 em 5 minutos)
    const horarios = horariosDisponiveis({ regra, disponibilidade, duracao, dia: dados.dia, hoje })

    useEffect(() => {
        if (!dados.endereco) {
            setTodosProfissionais([])
            setDados((d) => ({ ...d, profissional: "" }))
            return
        }

        async function buscarProfissionais(idSalao) {
            const resposta = await buscarTodosProfissionais(idSalao)

            if (!resposta || !resposta.sucesso || !resposta.profissional) {
                setTodosProfissionais([])
                setDados((d) => ({ ...d, profissional: "" }))
                return
            }

            setTodosProfissionais(resposta.profissional)

            // O profissional do link só existe na lista do salão dele; nos outros salões fica o primeiro
            const profissional = resposta.profissional.find((p) => String(p.id_profissional) === profissionalDoLink)
                ?? resposta.profissional[0]

            setDados((dadosAntigos) => ({
                ...dadosAntigos,
                profissional: profissional?.id_profissional ?? ""
            }))
        }

        buscarProfissionais(dados.endereco)
    }, [dados.endereco, profissionalDoLink])

    useEffect(() => { // Pega os serviços do profissional selecionado
        let cancelado = false // evita que uma resposta antiga sobrescreva a do profissional atual

        async function buscarServicoS() {
            // Limpa já, para nunca mostrar serviços do profissional anterior
            setTodosServicos([])
            setDados(d => ({ ...d, servicos: [] }))
            if (!dados.profissional) return

            const resposta = await buscarServicos(dados.profissional)
            if (cancelado) return

            // buscarServicos devolve false sem sessão: só aceitamos array
            const validos = Array.isArray(resposta) ? resposta.filter(s => s.servicos) : []

            // Atualiza SEMPRE, mesmo vazio (antes a lista antiga ficava)
            setTodosServicos(validos)
            if (validos.length > 0) {
                setDados(d => ({ ...d, servicos: [validos[0].id_servico] }))
            }
        }

        buscarServicoS()
        return () => { cancelado = true }
    }, [dados.profissional])

    function resetarDados() {
        setDados({
            // volta ao primeiro serviço do profissional atual
            servicos: todosServicos[0] ? [todosServicos[0].id_servico] : [],
            profissional: dados.profissional,
            dia: "",
            horario: "",
            endereco: dados.endereco
        })
    }

    async function enviarDados() {
        if (enviando) return // evita clique duplo

        // Só aceita serviços que pertencem ao profissional selecionado

        const idsPermitidos = todosServicos.map(s => Number(s.id_servico))
        const servicosOk = dados.servicos.length > 0 &&
            dados.servicos.every(id => idsPermitidos.includes(Number(id)))

        // includes: se o dia mudou, o horário antigo pode não estar mais na lista
        if (!dados.profissional || !servicosOk || !dados.dia || !horarios.includes(dados.horario) || dados.dia < hoje) {
            mostrarNotificacao({
                titulo: "Dados inválidos",
                texto: "Escolha profissional, serviços, uma data a partir de hoje e um horário."
            })
            return
        }

        setEnviando(true)
        try {
            // O token agora é pego dentro do mandarAgendamento; sem sessão ele avisa e devolve undefined
            const respostaFetch = await mandarAgendamento(
                dados.servicos,
                dados.profissional,
                dados.dia,
                dados.horario,
                dados.endereco,
                preco
            )

            if (!respostaFetch) return

            if (respostaFetch.ok) {
                mostrarNotificacao({
                    titulo: "Agendamento Concluído!",
                    mostrarBotao: true,
                    lblBotao: "Clique aqui para conferir seus agendamentos",
                    textoBotao: "Meus agendamentos",
                    funcaoBotao: () => {
                        navegar("/agendamento/meus-agendamentos")
                    }
                })
                return
            }

            mostrarNotificacao({
                titulo: "Erro no agendamento!",
                // Mostra a mensagem do servidor (ex.: 409 "Profissional já possui serviço neste horário")
                texto: respostaFetch.erro || "Confira novamente os dados e tente novamente"
            })
        } finally {
            setEnviando(false) // libera o botão mesmo se der erro
        }
    }

    function mudarValorDados(evento) {
        const nomeCampo = evento.target.name
        const valorCampo = evento.target.value

        setDados({
            ...dados,
            [nomeCampo]: valorCampo
        })
    }

    return (
        <main className="main-principal">

            <div className="w-full h-full flex flex-col md:flex-row">
                <BarraLateral />

                <form className='agendamento-form flex gap-12 w-full items-center justify-center flex-col 2xl:flex-row '>

                    <Card1
                        dados={dados}
                        setDados={setDados}
                        todosServicos={todosServicos}
                        todosProfissionais={todosProfissionais}
                        hoje={hoje}
                        horarios={horarios}
                        avisoHorario={avisoHorario}
                        mudarValorDados={mudarValorDados}
                    />

                    <Card2
                        dados={dados}
                        setDados={setDados}
                        todosSaloes={todosSaloes}
                        preco={preco}
                        enviando={enviando}
                        avisoHorario={avisoHorario}
                        enviarDados={enviarDados}
                        resetarDados={resetarDados}
                    />

                </form>
            </div>
        </main>
    )
}
