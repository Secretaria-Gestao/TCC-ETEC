import { useState } from "react"

import FundoModal from "../../components/FundoModal.jsx"
import Polaroid from "../../components/Polaroid.jsx"
import { adicionarFoto, hojeParaTela } from "../../services/portfolio.js"

// Modal aberto depois que o profissional escolhe a foto: mostra a polaroid revelando e pede
// o título e o serviço que vão na parte branca de baixo. A prévia muda enquanto ele digita.
function ModalNovaFoto({ arquivo, urlPrevia, servicos, aoFechar, aoSalvar }) {
    const [titulo, setTitulo] = useState(() => arquivo.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 40))
    const [idServico, setIdServico] = useState("")
    const [salvando, setSalvando] = useState(false)

    const previa = {
        id: 0,
        url: urlPrevia,
        titulo: titulo.trim() || "Sem título",
        servico: servicos.find(s => String(s.id_servico) === idServico)?.nome_servico ?? "",
        ...hojeParaTela()
    }

    async function salvar(evento) {
        evento.preventDefault()
        setSalvando(true)

        const idNovo = await adicionarFoto(arquivo, titulo.trim(), idServico)

        setSalvando(false)
        if (idNovo) aoSalvar(idNovo)
    }

    return (
        <FundoModal aoFechar={() => !salvando && aoFechar()}>
            <div className="portfolio-modal" role="dialog" aria-modal="true" aria-label="Nova foto do portfólio">
                <Polaroid foto={previa} revelando />

                <form onSubmit={salvar} className="flex flex-col">
                    <h3 className="portfolio-modal-titulo">Nova polaroid</h3>

                    <label className="portfolio-campo">
                        <span>Título</span>
                        <input
                            value={titulo}
                            onChange={(e) => setTitulo(e.target.value)}
                            maxLength={40}
                            placeholder="Ex.: Degradê navalhado"
                            required
                            autoFocus
                        />
                    </label>

                    <label className="portfolio-campo">
                        <span>Serviço</span>
                        <select value={idServico} onChange={(e) => setIdServico(e.target.value)}>
                            <option value="">Nenhum</option>
                            {servicos.map(s => (
                                <option key={s.id_servico} value={s.id_servico}>{s.nome_servico}</option>
                            ))}
                        </select>
                    </label>

                    <p className="portfolio-nota">A data da polaroid é o dia em que a foto é salva.</p>

                    <div className="flex gap-2 justify-end flex-wrap mt-auto">
                        <button type="button" className="portfolio-botao outline" onClick={aoFechar} disabled={salvando}>Cancelar</button>
                        <button type="submit" className="portfolio-botao solid" disabled={salvando || !titulo.trim()}>
                            {salvando ? "Salvando..." : "Salvar foto"}
                        </button>
                    </div>
                </form>
            </div>
        </FundoModal>
    )
}

export default ModalNovaFoto
