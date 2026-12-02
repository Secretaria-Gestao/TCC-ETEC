import BarraLateral from "@/BarraLateral/BarraLateral"
import { useMeuPerfil } from "../../../services/pegarMeuPerfil"
import { useMeuPortfolio } from "../services/portfolio.js"

import CabecalhoPortfolio from "../components/CabecalhoPortfolio.jsx"
import SobreMim from "./components/SobreMim.jsx"
import Mural from "./components/Mural.jsx"
import "../estilos/portfolio.css"
import "../estilos/polaroid.css"
import "../estilos/edicao.css" // depois dos outros: o modal de nova foto sobrescreve regras da polaroid

// Página "Meu portfólio" do profissional: cabeçalho com foto, nome e salão, o texto "Sobre mim",
// os serviços que ele atende e o mural de até 8 fotos em formato de polaroid.
export default function PortfolioProfissionais() {
    const { data: perfil, isPending: carregandoPerfil } = useMeuPerfil()
    const { data: portfolio, isPending: carregandoPortfolio, isError, refetch } = useMeuPortfolio()

    return (
        <main className="main-principal">
            <div className="w-full min-h-dvh flex flex-col md:flex-row">
                <BarraLateral />

                <div className="portfolio">
                    {carregandoPerfil ? (
                        <p className="portfolio-nota">Carregando...</p>
                    ) : !perfil ? (
                        <p className="portfolio-nota">Não foi possível carregar o seu perfil. Recarregue a página.</p>
                    ) : (
                        <>
                            <CabecalhoPortfolio
                                nome={perfil.nome_profissional}
                                fotoUrl={perfil.foto_url}
                                cargo={perfil.cargo}
                                salao={perfil.saloes?.nome_salao}
                            />

                            <div className="portfolio-duas-colunas">
                                <section>
                                    <h2 className="portfolio-subtitulo">Sobre mim</h2>
                                    <SobreMim bioAtual={perfil.bio} />
                                </section>

                                <section>
                                    <h2 className="portfolio-subtitulo">Serviços que atende</h2>
                                    {carregandoPortfolio ? (
                                        <p className="portfolio-nota">Carregando...</p>
                                    ) : portfolio?.servicos.length ? (
                                        <div className="flex flex-wrap gap-2">
                                            {portfolio.servicos.map(s => (
                                                <span key={s.id_servico} className="portfolio-servico">{s.nome_servico}</span>
                                            ))}
                                        </div>
                                    ) : !isError && (
                                        <p className="portfolio-nota">Nenhum serviço ligado a você ainda. Quem gerencia o salão faz isso em "Serviços fornecidos".</p>
                                    )}
                                </section>
                            </div>

                            <section>
                                <div className="flex items-baseline gap-3 flex-wrap mb-3">
                                    <h2 className="portfolio-subtitulo mb-0!">Mural do portfólio</h2>
                                    <span className="portfolio-dica">Coloque suas melhores fotos</span>
                                </div>

                                {carregandoPortfolio ? (
                                    <p className="portfolio-nota">Carregando o mural...</p>
                                ) : isError ? (
                                    <div className="portfolio-painel flex flex-wrap items-center gap-3">
                                        <p className="m-0">Não foi possível carregar o mural.</p>
                                        <button type="button" className="portfolio-botao outline" onClick={() => refetch()}>Tentar de novo</button>
                                    </div>
                                ) : (
                                    <Mural fotos={portfolio.fotos} servicos={portfolio.servicos} limite={portfolio.limite} />
                                )}
                            </section>
                        </>
                    )}
                </div>
            </div>
        </main>
    )
}
