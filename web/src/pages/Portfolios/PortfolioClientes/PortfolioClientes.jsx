import { useLocation, useNavigate, useParams } from "react-router"
import BarraLateral from "@/BarraLateral/BarraLateral"
import { usePortfolioDoProfissional } from "../services/portfolioPublico.js"

import CabecalhoPortfolio from "../components/CabecalhoPortfolio.jsx"
import MuralLeitura from "./components/MuralLeitura.jsx"
import "../estilos/portfolio.css"
import "../estilos/polaroid.css"

// Portfólio de um profissional como o cliente vê (/profissional/:id/portfolio): cabeçalho, "Sobre mim",
// os serviços que ele atende e o mural de polaroids. É só leitura; quem edita é o PortfolioProfissionais.
export default function PortfolioClientes() {
    const { id } = useParams()
    const navegar = useNavigate()
    const { state } = useLocation()
    const { data, isPending, isError, refetch } = usePortfolioDoProfissional(id)

    // Vindo do agendamento, volta para ele com o salão e o profissional já escolhidos.
    // Vindo de outro lugar, volta uma página; se foi aberto direto pelo link (sem página anterior), vai para o início.
    function voltar() {
        if (state?.voltarPara) navegar(state.voltarPara)
        else if (window.history.state?.idx > 0) navegar(-1)
        else navegar("/")
    }

    return (
        <main className="main-principal">
            <div className="w-full min-h-dvh flex flex-col md:flex-row">
                <BarraLateral />

                <div className="portfolio">
                    <button type="button" className="portfolio-voltar" onClick={voltar}>
                        <span aria-hidden="true">←</span> {state?.voltarPara ? "Voltar para o agendamento" : "Voltar"}
                    </button>

                    {isPending ? (
                        <p className="portfolio-nota">Carregando...</p>
                    ) : isError ? (
                        <div className="portfolio-painel flex flex-wrap items-center gap-3">
                            <p className="m-0">Não foi possível carregar este portfólio.</p>
                            <button type="button" className="portfolio-botao outline" onClick={() => refetch()}>Tentar de novo</button>
                        </div>
                    ) : (
                        <>
                            <CabecalhoPortfolio
                                nome={data.profissional.nome_profissional}
                                fotoUrl={data.profissional.foto_url}
                                cargo={data.profissional.cargo}
                                salao={data.profissional.saloes?.nome_salao}
                            />

                            <div className="portfolio-duas-colunas">
                                <section>
                                    <h2 className="portfolio-subtitulo">Sobre</h2>
                                    <div className="portfolio-painel">
                                        {data.profissional.bio
                                            ? <p className="portfolio-bio">{data.profissional.bio}</p>
                                            : <p className="portfolio-nota m-0!">Este profissional ainda não escreveu o texto de apresentação.</p>}
                                    </div>
                                </section>

                                <section>
                                    <h2 className="portfolio-subtitulo">Serviços que atende</h2>
                                    {data.servicos.length ? (
                                        <div className="flex flex-wrap gap-2">
                                            {data.servicos.map(s => (
                                                <span key={s.id_servico} className="portfolio-servico">{s.nome_servico}</span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="portfolio-nota">Nenhum serviço cadastrado.</p>
                                    )}
                                </section>
                            </div>

                            <section>
                                <h2 className="portfolio-subtitulo">Trabalhos realizados</h2>
                                <MuralLeitura fotos={data.fotos} />
                            </section>
                        </>
                    )}
                </div>
            </div>
        </main>
    )
}
