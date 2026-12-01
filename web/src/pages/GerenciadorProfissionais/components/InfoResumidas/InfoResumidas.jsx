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
    // Celular: os três resumos ficam empilhados e separados por uma linha embaixo.
    // Computador (md): ficam lado a lado, separados por uma borda à direita.
    <div className="w-full md:w-8/12 flex flex-col md:flex-row md:min-w-max gap-4 md:gap-10">

      {/* Resumo da quantidade de profissionais e do último cadastro. */}
      <div className="flex flex-col md:min-w-max pb-4 md:pb-0 md:pr-15 border-b border-azul-po md:border-b-0 md:border-r md:border-current">
        {
          profissionais.length > 0 && (
            <>
              <p>Equipe cadastrada: <b className="ml-1">{profissionais.length} Profissionais</b>  </p>

              <div className="flex flex-col md:flex-row w-full md:min-w-max gap-1 ">
                <div className="md:self-center mt-2 md:mt-6">
                  <p className="md:ml-2 text-sm md:text-[17px]">Adicionado <span className="md:block md:-mt-1.5">recentemente:</span></p>

                </div>

                {/* Profissional adicionado recentemente. */}
                <div className="md:min-w-max w-full md:p-2">
                  {/* Altura pelo conteúdo: com altura fixa, um nome em duas linhas vazava pela borda */}
                  <div className=" border p-3 md:p-4 flex items-center justify-between md:min-w-max gap-3">
                    <img
                      src={ordemRecente[0]?.foto_url || FOTO_PADRAO}
                      alt={`Foto de ${ordemRecente[0]?.nome_profissional || "profissional"}`}
                      className="h-12 w-12 md:h-15 md:w-15 shrink-0 object-cover"
                    />
                    <div className="min-w-0 flex-1 md:flex-none md:whitespace-nowrap">
                      {
                        ordemRecente.length > 0 ? (
                          <>
                            <p className="truncate md:overflow-visible">{ordemRecente[0].nome_profissional}</p>
                            <p className="truncate md:overflow-visible">{ordemRecente[0].cargo}</p>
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
      <div className="flex flex-col pb-4 md:pb-0 md:pr-15 border-b border-azul-po md:border-b-0 md:border-r md:border-current">

        <div className={estilos.destaqueProfissional}>
          {/* Destaque do mês. */}
          <p className="text-[14px] mb-0.5 ">Destaque do mês</p>

          {/* flex-wrap: no celular o cargo desce para a linha de baixo se o nome for comprido. */}
          <div className="flex flex-wrap gap-x-2">
            <b>
              <p className="text-[18px]"> {profissionalDestacado ? profissionalDestacado.nome_profissional : "Nenhum profissional contém agendamentos"} </p>
            </b>
            { profissionalDestacado && ( <p className="text-[18px]"> | </p> )}
            <b>
              <p className="text-[18px]"> {profissionalDestacado ? profissionalDestacado.cargo : ""} </p>

            </b>

          </div>


          <p className="text-[14px] mt-2"> <b>{profissionalDestacado ? profissionalDestacado.totalAgendamentos : "" }</b> {profissionalDestacado ? "de agendamentos no mês" : ""}</p>
            { profissionalDestacado && ( <p className="text-[14px]">  por enquanto </p> )}
        </div>
      </div>

      {/* Quantidade de profissionais agrupada por cargo. */}
      <div className=" flex flex-col">
        {
          profissionais.length > 0 && (
            <div>
              {/* Distribuição por cargo. */}
              <p className="mb-2">Distribuição por cargo:</p>
              <ul className="grid grid-cols-2 gap-x-4">
                {todosCargos && (
                  Object.entries(todosCargos).map(([cargo, quantidade]) => (
                    <li key={cargo}>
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
