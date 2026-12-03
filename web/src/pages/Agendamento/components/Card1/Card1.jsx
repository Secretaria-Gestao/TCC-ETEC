import { useEffect, useState } from "react"
import { Link } from "react-router"
import CampoHorario from "../CampoHorario/CampoHorario"
import { formatarPreco } from "../../services/formatarPreco.js"

const FOTO_PADRAO = "/usuario_padrao.svg"

export default function Card1({
  dados, setDados, todosServicos,
  todosProfissionais, hoje,
  horarios, avisoHorario,
  mudarValorDados
}) {

  // Qual lista está aberta: o número da linha do serviço, "profissional" ou null (todas fechadas)
  const [aberto, setAberto] = useState(null)

  // Fecha a lista aberta ao clicar em qualquer lugar fora dos campos
  useEffect(() => {
    if (aberto === null) return

    function fecharAoClicarFora(evento) {
      if (!evento.target.closest(".campo_lista")) setAberto(null)
    }

    document.addEventListener("mousedown", fecharAoClicarFora)
    return () => document.removeEventListener("mousedown", fecharAoClicarFora)
  }, [aberto])

  const profissionalEscolhido = todosProfissionais.find((p) => String(p.id_profissional) === String(dados.profissional))

  // O portfólio abre na mesma aba. O "voltarPara" faz o botão "Voltar" dele retornar a este agendamento,
  // com o salão e o profissional já escolhidos (a página de agendamento lê esses dois parâmetros da URL)
  function portfolioDe(profissional) {
    return {
      to: `/profissional/${profissional.id_profissional}/portfolio`,
      state: { voltarPara: `/agendamento?id_salao=${dados.endereco}&id_profissional=${profissional.id_profissional}` }
    }
  }

  function removerServico(id_servico) {
    setDados(d => ({ ...d, servicos: d.servicos.filter(s => (s != id_servico)) }))
  }

  function adicionarServico() {
    // Adiciona o primeiro serviço que ainda não foi escolhido
    const disponivelAdicionar = todosServicos.find(s => !dados.servicos.includes(s.id_servico))
    if (!disponivelAdicionar) return // todos já escolhidos (ou lista vazia)

    setDados(d => ({ ...d, servicos: [...d.servicos, disponivelAdicionar.id_servico] }))
  }

  // O preço total não é guardado: o Agendamento.jsx soma de novo a partir da lista (somarServicos)
  function mudarValorServico(id_servico, indice) {
    const novaLista = [...dados.servicos]
    novaLista[indice] = id_servico
    setDados(d => ({ ...d, servicos: novaLista }))
  }

  return (
    // @container: as classes "@sm:" abaixo olham a largura DESTE card (384px ou mais), e não a da tela
    <div className="card_1 @container w-full ">
      {/* O profissional vem primeiro: a lista de serviços depende de quem foi escolhido.
          As colunas (30% para o rótulo, 5% de espaço) são as mesmas das linhas de serviço (.servico_adicionado),
          para os campos começarem no mesmo lugar; com o card estreito, rótulo em cima e campo com a largura toda */}
      <div className="grid grid-cols-1 gap-2 @sm:grid-cols-[30%_1fr] @sm:items-center @sm:gap-x-[5%]">
        <label>Selecione o(a) profissional: </label>

        <div className="campo_lista">
          <button type="button" className="campo_lista_botao" disabled={!profissionalEscolhido} onClick={() => setAberto(aberto === "profissional" ? null : "profissional")}>
            {profissionalEscolhido ? (
              <>
                <img className="profissional_foto" src={profissionalEscolhido.foto_url || FOTO_PADRAO} alt="" />
                <span className="profissional_textos">
                  <span className="profissional_nome">{profissionalEscolhido.nome_profissional}</span>
                  <span className="profissional_cargo">{profissionalEscolhido.cargo}</span>
                </span>
              </>
            ) : "Nenhum profissional disponível"}

            <svg className="campo_lista_seta" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>

          {aberto === "profissional" && (
            <ul className="campo_lista_opcoes lista_profissionais">
              {todosProfissionais.map((p) => (
                // O fundo de "escolhido" fica na linha inteira (li), para o link do portfólio ficar dentro dele
                <li key={p.id_profissional} className={p === profissionalEscolhido ? "selecionado" : ""}>
                  <button
                    type="button"
                    onClick={() => { setDados(d => ({ ...d, profissional: p.id_profissional })); setAberto(null) }}
                  >
                    <img className="profissional_foto" src={p.foto_url || FOTO_PADRAO} alt="" />
                    <span className="profissional_textos">
                      <span className="profissional_nome">{p.nome_profissional}</span>
                      <span className="profissional_cargo">{p.cargo}</span>
                    </span>
                  </button>

                  {/* Dá para olhar o portfólio antes de escolher; o botão "Voltar" dele traz de volta para cá */}
                  <Link {...portfolioDe(p)} className="profissional_portfolio" aria-label={`Ver portfólio de ${p.nome_profissional}`}>
                    Abrir portfólio
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="lista_servicos mt-8" id="lista_servicos">
        {
          dados.servicos.map((servico, indice) => {

            const servicoEscolhido = todosServicos.find((s) => s.id_servico === servico)

            return (
              <div className="servico_adicionado" key={indice}>
                <label>Selecione o serviço:</label>

                <div className="campo_lista campo_servico">
                  <button type="button" className="campo_lista_botao" onClick={() => setAberto(aberto === indice ? null : indice)}>
                    <span className="opcao_nome">{servicoEscolhido?.servicos?.nome_servico}</span>
                    <span className="font-bold">{formatarPreco(servicoEscolhido?.servicos?.preco_servico)}</span>
                    <svg className="campo_lista_seta" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 6l4 4 4-4" />
                    </svg>
                  </button>

                  {aberto === indice && (
                    <ul className="campo_lista_opcoes">
                      {todosServicos.map((s) => s.servicos && (
                        <li key={s.id_servico}>
                          <button
                            type="button"
                            className={s.id_servico === servico ? "selecionado" : ""}
                            // Serviço que já está em outra linha não pode ser escolhido de novo
                            disabled={dados.servicos.includes(s.id_servico) && s.id_servico !== servico}
                            onClick={() => { mudarValorServico(s.id_servico, indice); setAberto(null) }}
                          >
                            <span className="opcao_nome">{s.servicos.nome_servico}</span>
                            <span className="font-bold">{formatarPreco(s.servicos.preco_servico)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Botão de adicionar serviço */}
                {
                  indice == 0 && (
                    <button type="button" className="btn_servico bg-white ml-auto" id="btn_add_servico" onClick={adicionarServico}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor"
                        className="bi bi-plus-lg " viewBox="0 0 19 19">
                        <path fillRule="evenodd"
                          d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2" />
                      </svg>
                    </button>
                  )
                }

                {/* Botão de remover serviço */}
                {indice > 0 && (
                  <button type="button" className="btn_servico bg-white" id="btn_add_servico" onClick={() => removerServico(servico)}>
                    <svg xmlns="http://w3.org" width="20" height="20" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  </button>
                )}
              </div>
            )
          })
        }
      </div>

      {/* Grade de 2 colunas com as mesmas medidas das linhas de cima, então todos os campos começam no mesmo lugar.
          Quando o card fica estreito demais (abaixo de @sm), vira 1 coluna: rótulo em cima e campo com a largura toda */}
      <div className="w-full mt-5 grid grid-cols-1 @sm:grid-cols-[30%_1fr] @sm:items-center gap-2 @sm:gap-x-[5%]">

        <label>Dia do agendamento:</label>
        <input type="date" name="dia" className="w-full md:@sm:w-1/2" min={hoje} value={dados.dia} onChange={mudarValorDados} />

        <label>Horario da sessão:</label>
        <CampoHorario
          horarios={horarios}
          valor={dados.horario}
          aoEscolher={(hora) => setDados(d => ({ ...d, horario: hora }))}
          textoVazio={dados.dia ? 'Nenhum horário disponível' : 'Escolha o dia primeiro'}
        />

        {/* Aviso na hora, antes de enviar */}
        {avisoHorario && <p className='@sm:col-start-2 text-red-300 text-sm'>{avisoHorario}</p>}
      </div>
    </div>
  )
}