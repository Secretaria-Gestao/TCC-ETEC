import { useEffect, useState } from "react"
import { Link } from "react-router"
import estilos from "./TabelaMembros.module.css"
import "./TabelaMembros.css"
import { buscarServicos } from "../../../GerenciadorServicos/services/buscarServicos"

const FOTO_PADRAO = "/usuario_padrao.svg"

export default function TabelaMembros({ profissionais, todosCargos, abrirEdicaoProfissional, onRemover }) {

  // Estados locais controlam apenas a interação da tabela; a lista original vem do componente pai.
  const [busca, setBusca] = useState("")
  const [filtros, setFiltros] = useState({

    cargoSelecionado: "all",
    statusSelecionado: "all",
  })

  const [profissionaisSelecionados, setProfissionaisSelecionados] = useState([])
  const [estaRemovendo, setEstaRemovendo] = useState(false)
  const [confirmacaoRemocaoAberta, setConfirmacaoRemocaoAberta] = useState(false)
  const [servicosFornecidos, setServicosFornecidos] = useState([])
  const [associacoesServicos, setAssociacoesServicos] = useState([])

  useEffect(() => {
    // Serviços e associações são carregados uma vez para mostrar o que cada profissional oferece.
    let ignorarResposta = false

    async function carregarServicos() {
      const resposta = await buscarServicos()

      if (ignorarResposta) return

      if (!resposta?.sucesso) {
        setServicosFornecidos([])
        setAssociacoesServicos([])
        return
      }

      setServicosFornecidos(resposta.servicos ?? [])
      setAssociacoesServicos(resposta.associacoes ?? [])
    }

    carregarServicos()

    return () => {
      ignorarResposta = true
    }
  }, [])

  function nomesServicosDoProfissional(idProfissional) {
    return associacoesServicos
      .filter((associacao) => associacao.id_profissional === idProfissional)
      .map((associacao) => (
        servicosFornecidos.find(
          (servico) => servico.id_servico === associacao.id_servico
        )?.nome_servico
      ))
      .filter(Boolean)
  }

  // Todos os filtros são combinados antes da renderização, por isso a seleção usa somente linhas visíveis.
  const profissionaisFiltrados = profissionais.filter((profissional) => {
    const nome = profissional.nome_profissional
      ?.toLowerCase()
      .includes(busca.toLowerCase());

    const cargo = filtros.cargoSelecionado == "all" || profissional.cargo == filtros.cargoSelecionado

    const status = filtros.statusSelecionado == "all" || profissional.status == filtros.statusSelecionado

    return nome && cargo && status

  })

  // O checkbox do cabeçalho representa apenas o resultado atual da busca e dos filtros.
  const selecionouTudo = profissionaisFiltrados.length > 0 && profissionaisFiltrados.every((profissional) => (
    profissionaisSelecionados.includes(profissional.id_profissional)
  ))

  async function removerProfissionaisSelecionados() {
    setEstaRemovendo(true)

    try {
      const resultados = await Promise.all(
        profissionaisSelecionados.map(async (idProfissional) => ({
          idProfissional,
          removeu: await onRemover(idProfissional)
        }))
      )

      const idsRemovidos = resultados
        .filter((resultado) => resultado.removeu)
        .map((resultado) => resultado.idProfissional)

      setProfissionaisSelecionados((atuais) => (
        atuais.filter((idProfissional) => !idsRemovidos.includes(idProfissional))
      ))
    } finally {
      setEstaRemovendo(false)
      setConfirmacaoRemocaoAberta(false)
    }
  }

  // Marca ou desmarca todos os profissionais visíveis (resultado da busca e dos filtros).
  // Usada pelo checkbox do cabeçalho (computador) e pelo "Selecionar todos" da barra do celular.
  function alternarSelecionarTudo() {
    const idsVisiveis = profissionaisFiltrados.map((profissional) => profissional.id_profissional)
    const deveSelecionarTudo = !selecionouTudo

    setProfissionaisSelecionados((atuais) => {
      if (deveSelecionarTudo) {
        return [...new Set([...atuais, ...idsVisiveis])]
      }

      return atuais.filter((id) => !idsVisiveis.includes(id))
    })
  }

  function cancelarRemocao() {
    setConfirmacaoRemocaoAberta(false)
    setProfissionaisSelecionados([])
  }

  return (
    // @container/membros: a troca de tabela para cartões olha a largura desta caixa (650px, a largura mínima da
    // tabela), e não a da tela. Entre 768px e 1024px de tela, com a barra lateral, a tabela não cabia e empurrava a página.
    <div className="@container/membros bg-azul-gelo/90 w-full min-h-80 md:min-h-170 mt-8 md:mt-15 flex flex-col border border-collapse border-t-[4px] border-t-[var(--color-ameixa)]">
      <div className="flex flex-wrap justify-between w-full items-center gap-3 p-4 md:p-5">

        <div className="">
          <p className="text-[16px] text-black font-bold"> Profissionais</p>
          <p className="text-[18px] font-semibold"> Pessoas e permissões    </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          {/* O cadastro de profissionais não está mais na BarraLateral: abre por aqui */}
          <Link to="/cadastro/colaborador"
            className="flex items-center gap-2 py-1.5 px-3 rounded-lg bg-ameixa hover:bg-ameixa/90 text-white transition-colors text-sm">
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="16" y1="11" x2="22" y2="11" />
            </svg>
            {/* Com a caixa estreita o texto encurta para caber ao lado do título. */}
            <span className="@min-[650px]/membros:hidden">Adicionar</span>
            <span className="hidden @min-[650px]/membros:inline">Adicionar profissional</span>
          </Link>

        </div>
      </div>

      <hr className="mt-1" />

      {/* Filtros da lista: busca por nome, cargo e status.
          Celular: a busca ocupa a linha toda e cargo/status ficam lado a lado embaixo. */}
      <div className="bg-azul-po/45 p-3 md:p-5 grid grid-cols-2 md:flex gap-2">
        <label htmlFor="pesquisa" className="col-span-2 relative flex p-2 border border-azul-ceu text-laranja bg-white flex-2 rounded-md items-center">

          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          {/* O campo fica no fluxo (não absolute) para o label ter altura própria quando os filtros empilham. */}
          <input className={`${estilos.campoPesquisa} w-full min-w-0 pr-6 outline-none`} id="pesquisa" type="text" placeholder="Pesquisar profissional..."
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
          />
        </label>

        <div className="relative flex-1 min-w-0">
          <select name="" id="" className="px-3 py-2 w-full h-full border border-azul-ceu"
            value={filtros.cargoSelecionado}
            onChange={(evento) => setFiltros(filtrosAntigos => ({
              ...filtrosAntigos,
              cargoSelecionado: evento.target.value
            }))}
          >
            <option value="all">Todos os cargos</option>

            {Object.entries(todosCargos).map(([cargo]) => (
              <option value={cargo} key={cargo}>
                {cargo}
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex-1 min-w-0 border border-azul-ceu">
          <select
            value={filtros.statusSelecionado}
            onChange={(evento) => setFiltros(filtrosAntigos => ({
              ...filtrosAntigos,
              statusSelecionado: evento.target.value
            }))}
            className="h-full w-full px-3 py-2"
          >
            <option value="all">Todos os status</option>
            <option value="true">Ativo</option>
            <option value="false">Inativo</option>
          </select>
        </div>
      </div>

      {/* Em cartões (caixa com menos de 650px) o cabeçalho da tabela fica escondido, então as ações dele vêm para cá. */}
      <div className="@min-[650px]/membros:hidden flex flex-col gap-2 px-3 pt-3">
        <div className="flex items-center justify-between gap-3 min-h-9">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selecionouTudo}
              disabled={profissionaisFiltrados.length === 0}
              onChange={alternarSelecionarTudo}
            />
            Selecionar todos
          </label>

          {profissionaisSelecionados.length > 0 && (
            <button
              type="button"
              disabled={estaRemovendo}
              className="rounded-md bg-vinho px-4 py-2 text-laranja transition-colors hover:bg-red-900 hover:text-white disabled:cursor-wait disabled:opacity-60"
              onClick={() => setConfirmacaoRemocaoAberta(true)}
            >
              {estaRemovendo ? "Removendo..." : `Remover (${profissionaisSelecionados.length})`}
            </button>
          )}
        </div>

        {confirmacaoRemocaoAberta && (
          <div className="flex items-center justify-between gap-3 rounded-md bg-vinho text-white px-4 py-2">
            <p>
              Remover {profissionaisSelecionados.length} {profissionaisSelecionados.length === 1 ? "profissional" : "profissionais"}?
            </p>
            <div className="flex gap-5">
              <button
                type="button"
                disabled={estaRemovendo}
                className="hover:text-green-500 disabled:cursor-wait disabled:opacity-60"
                onClick={removerProfissionaisSelecionados}
              >
                {estaRemovendo ? "..." : "Sim"}
              </button>
              <button
                type="button"
                disabled={estaRemovendo}
                className="hover:text-red-500 disabled:cursor-wait disabled:opacity-60"
                onClick={cancelarRemocao}
              >
                Não
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tabela principal de profissionais e permissões.
          No celular cada linha vira um cartão (ver TabelaMembros.css). */}
      <table className="tabela-padrao tabela-membros border-collapse w-full bg-azul-gelo/70">
        <thead>
          {/* Cabeçalho com seleção geral e nomes das colunas. */}
          <tr>
            {/* A largura da coluna do checkbox é definida aqui: em table-layout fixed ela vem da primeira linha. */}
            <th className="w-10 text-center!">
              <input
                type="checkbox"
                checked={selecionouTudo}
                aria-label="Selecionar todos os profissionais"
                onChange={alternarSelecionarTudo}
              />
            </th>
            <th>Perfil</th>
            <th>Cargo</th>
            <th>Serviços</th>
            <th>Nível de acesso</th>
            <th>Status</th>
            <th className="p-0! relative">
              {confirmacaoRemocaoAberta && (
                <div className="absolute top-full left-0 z-10 w-full bg-vinho text-white p-2 border-t border-black">
                  <p className="text-center text-sm  border-black">Certeza?</p>
                  <div className="flex justify-center gap-5 pb-1">
                    <button
                      type="button"
                      disabled={estaRemovendo}
                      className="hover:text-green-500 disabled:cursor-wait disabled:opacity-60"
                      onClick={removerProfissionaisSelecionados}
                    >
                      {estaRemovendo ? "..." : "Sim"}
                    </button>
                    <button
                      type="button"
                      disabled={estaRemovendo}
                      className="hover:text-red-500 disabled:cursor-wait disabled:opacity-60"
                      onClick={cancelarRemocao}
                    >
                      Não
                    </button>
                  </div>
                </div>
              )}

              {profissionaisSelecionados.length > 0 ? (
                <button
                  type="button"
                  disabled={estaRemovendo}
                  className="h-full w-full bg-vinho px-2 py-3 text-laranja transition-colors hover:bg-red-900 hover:text-white disabled:cursor-wait disabled:opacity-60"
                  onClick={() => setConfirmacaoRemocaoAberta(true)}
                >
                  {estaRemovendo ? "Removendo..." : "Remover"}
                </button>
              ) : "Ações"}
            </th>
          </tr>
        </thead>
        <tbody>

          {
            profissionaisFiltrados.map(profissional => {
              const estaSelecionado = profissionaisSelecionados.includes(profissional.id_profissional)

              return (
                <tr key={profissional.id_profissional} className={estaSelecionado ? "selecionado" : ""}>
                  {/* Cada linha representa um profissional visível após os filtros. */}

                  {/* A seleção guarda somente os IDs, evitando duplicar os objetos completos. */}
                  <td className="celula-checkbox text-center!">
                    <input
                      type="checkbox"
                      checked={estaSelecionado}
                      aria-label={`Selecionar ${profissional.nome_profissional}`}
                      onChange={() => setProfissionaisSelecionados((atuais) => (
                        atuais.includes(profissional.id_profissional)
                          ? atuais.filter((id) => id !== profissional.id_profissional)
                          : [...atuais, profissional.id_profissional]
                      ))}
                    />
                  </td>

                  {/* PERFIL: foto_url pode ser nulo para novos cadastros, então há uma imagem padrão. */}

                  <td className="celula-perfil">
                    <div className="flex gap-2 items-center">

                      <img
                        src={profissional.foto_url || FOTO_PADRAO}
                        alt={`Foto de ${profissional.nome_profissional}`}
                        className="h-10 w-10 shrink-0 self-center object-cover"
                      />

                      <div className="min-w-0">

                        <p className="text-[14px]"> <b>{profissional.nome_profissional}</b></p>
                        <p className="text-[14px] truncate" title={profissional.email_profissional}>{profissional.email_profissional}</p>
                      </div>
                    </div>
                  </td>

                  {/* data-label: no celular vira o rótulo à esquerda de cada valor do cartão. */}
                  <td data-label="Cargo">
                    {profissional.cargo}
                  </td>

                  <td data-label="Serviços">
                    {
                      nomesServicosDoProfissional(profissional.id_profissional)
                        .join(" - ") ||
                      "Sem serviços associados"
                    }
                  </td>

                  <td data-label="Nível de acesso">{profissional.nivel_acesso}</td>
                  <td data-label="Status">{profissional.status ? "Ativo" : "Inativo"}</td>
                  <td className="celula-acoes">
                    <button type="button" className="flex items-center justify-center -ml-2 text-(--texto-negrito)" onClick={() => abrirEdicaoProfissional(profissional)}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="5" r="2" />
                        <circle cx="12" cy="12" r="2" />
                        <circle cx="12" cy="19" r="2" />
                      </svg>
                      Editar
                    </button>
                  </td>

                </tr>
              )
            })
          }
        </tbody>
      </table>
    </div>
  )
}
