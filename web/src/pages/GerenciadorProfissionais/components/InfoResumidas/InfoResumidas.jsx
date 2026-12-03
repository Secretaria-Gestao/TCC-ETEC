import estilos from "./InfoResumidas.module.css"
import { contaNoMes } from "../../../Agenda_Admin/components/AdminAgenda/utils/contarAtendimentos.js"

const FOTO_PADRAO = "/usuario_padrao.svg"

export default function InfoResumidas({ profissionais, agendamentos, todosCargos, abrirEdicaoProfissional }) {

  // A lista original não é alterada: as cópias permitem ordenar sem mudar o estado do React.
  const ordemRecente = [...profissionais].sort((a, b) => {
    return new Date(b.criado_em) - new Date(a.criado_em)
  })

  // Cada profissional recebe uma contagem calculada somente com os agendamentos do mês.
  const profissionaisQntd = profissionais.map(profissional => {
    const totalAgendamentos = agendamentos.filter((agendamento) => {
      return (
        agendamento.profissionais?.id_profissional == profissional.id_profissional && contaNoMes(agendamento)
      )

    }).length

    return { ...profissional, totalAgendamentos }
  })

  // O destaque é o profissional com mais atendimentos; em empate, mantém a ordem recebida.
  const maisOcupado = [...profissionaisQntd].sort((a, b) => {
    return (b.totalAgendamentos - a.totalAgendamentos)
  })[0]

  const profissionalDestacado = maisOcupado?.totalAgendamentos > 0 ? maisOcupado : null

  return (
    // As medidas olham a largura do bloco de resumos (@container/resumo, na página), e não a da tela:
    // - lista (padrão): os três empilhados e separados por uma linha embaixo, como no celular;
    // - @min-[800px]: os três lado a lado numa versão compacta ("Adicionado recentemente" em cima do cartão,
    //   foto e fontes menores, menos espaço entre os blocos). Com menos de 800px o destaque do mês ficaria
    //   com menos de ~200px e ruim de ler, então vira lista;
    // - @min-[1220px]: lado a lado no tamanho normal (os três juntos precisam de uns 1200px).
    // Lado a lado, os três ficam centralizados no bloco (justify-center), e não encostados à esquerda.
    <div className="w-full flex flex-col gap-4 @min-[800px]/resumo:flex-row @min-[800px]/resumo:justify-center @min-[800px]/resumo:gap-5 @min-[1220px]/resumo:gap-10">

      {/* Resumo da quantidade de profissionais e do último cadastro. */}
      <div className="flex flex-col pb-4 border-b border-azul-po @min-[800px]/resumo:min-w-max @min-[800px]/resumo:pb-0 @min-[800px]/resumo:pr-5 @min-[1220px]/resumo:pr-15 @min-[800px]/resumo:border-b-0 @min-[800px]/resumo:border-r @min-[800px]/resumo:border-current">
        {
          profissionais.length > 0 && (
            <>
              <p className="@min-[800px]/resumo:text-[15px] @min-[1220px]/resumo:text-base">Equipe cadastrada: <b className="ml-1">{profissionais.length} Profissionais</b>  </p>

              <div className="flex flex-col w-full gap-1 @min-[800px]/resumo:min-w-max @min-[1220px]/resumo:flex-row">
                <div className="mt-2 @min-[1220px]/resumo:self-center @min-[1220px]/resumo:mt-6">
                  <p className="text-sm @min-[1220px]/resumo:ml-2 @min-[1220px]/resumo:text-[17px]">Adicionado <span className="@min-[1220px]/resumo:block @min-[1220px]/resumo:-mt-1.5">recentemente:</span></p>

                </div>

                {/* Profissional adicionado recentemente. */}
                <div className="w-full @min-[800px]/resumo:min-w-max @min-[1220px]/resumo:p-2">
                  {/* Altura pelo conteúdo: com altura fixa, um nome em duas linhas vazava pela borda */}
                  <div className="border p-3 flex items-center justify-between gap-3 @min-[800px]/resumo:min-w-max @min-[1220px]/resumo:p-4">
                    <img
                      src={ordemRecente[0]?.foto_url || FOTO_PADRAO}
                      alt={`Foto de ${ordemRecente[0]?.nome_profissional || "profissional"}`}
                      className="h-12 w-12 shrink-0 object-cover @min-[1220px]/resumo:h-15 @min-[1220px]/resumo:w-15"
                    />
                    <div className="min-w-0 flex-1 @min-[800px]/resumo:flex-none @min-[800px]/resumo:whitespace-nowrap">
                      {
                        ordemRecente.length > 0 ? (
                          <>
                            <p className="truncate @min-[800px]/resumo:overflow-visible">{ordemRecente[0].nome_profissional}</p>
                            <p className="truncate @min-[800px]/resumo:overflow-visible">{ordemRecente[0].cargo}</p>
                          </>
                        ) : <p>Carregando...</p>
                      }

                    </div>

                    {ordemRecente.length > 0 && (
                      <button
                        className="shrink-0 flex items-center text-(--texto-negrito)"
                        type="button"
                        aria-label="Editar profissional adicionado recentemente"
                        onClick={() => abrirEdicaoProfissional?.(ordemRecente[0])}
                      >
                        <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                          <circle cx="12" cy="5" r="2" />
                          <circle cx="12" cy="12" r="2" />
                          <circle cx="12" cy="19" r="2" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

              </div>
            </>
          )
        }

      </div>

      {/* Profissional com maior número de agendamentos no mês atual. */}
      <div className="flex flex-col pb-4 border-b border-azul-po @min-[800px]/resumo:pb-0 @min-[800px]/resumo:pr-5 @min-[1220px]/resumo:pr-15 @min-[800px]/resumo:border-b-0 @min-[800px]/resumo:border-r @min-[800px]/resumo:border-current">

        <div className={estilos.destaqueProfissional}>
          {/* Destaque do mês. */}
          <p className="text-[14px] mb-0.5 ">Destaque do mês</p>

          {/* flex-wrap: com pouco espaço o cargo desce para a linha de baixo se o nome for comprido. */}
          <div className="flex flex-wrap gap-x-2 text-[18px] @min-[800px]/resumo:text-base @min-[1220px]/resumo:text-[18px]">
            <b>
              <p> {profissionalDestacado ? profissionalDestacado.nome_profissional : "Nenhum profissional contém agendamentos"} </p>
            </b>
            { profissionalDestacado && ( <p> | </p> )}
            <b>
              <p> {profissionalDestacado ? profissionalDestacado.cargo : ""} </p>

            </b>

          </div>


          <p className="text-[14px] mt-2"> <b>{profissionalDestacado ? profissionalDestacado.totalAgendamentos : "" }</b> {profissionalDestacado ? "de agendamentos no mês" : ""}</p>
            { profissionalDestacado && ( <p className="text-[14px]">  por enquanto </p> )}
        </div>
      </div>

      {/* Quantidade de profissionais agrupada por cargo. */}
      {/* shrink-0 e whitespace-nowrap: lado a lado, quem encolhe é o destaque do mês (o texto dele pode descer de linha);
          aqui "1 Cabeleireiro(a)" partido em duas linhas ficava ruim de ler */}
      <div className="flex flex-col @min-[800px]/resumo:shrink-0">
        {
          profissionais.length > 0 && (
            <div>
              {/* Distribuição por cargo. */}
              <p className="mb-2">Distribuição por cargo:</p>
              <ul className="grid grid-cols-2 gap-x-4 @min-[800px]/resumo:text-[15px] @min-[1220px]/resumo:text-base">
                {todosCargos && (
                  Object.entries(todosCargos).map(([cargo, quantidade]) => (
                    <li key={cargo} className="whitespace-nowrap">
                      <b>{quantidade}</b> {cargo}
                    </li>
                  ))
                )}
              </ul>
            </div>
          )
        }
      </div>

    </div>
  )
}
