import FundoModal from "./FundoModal.jsx"
import Polaroid from "./Polaroid.jsx"

// A polaroid em tamanho grande, sobre o fundo escurecido. Fecha com o ✕, com Esc ou clicando fora.
function FotoAmpliada({ foto, aoFechar }) {
    return (
        <FundoModal aoFechar={aoFechar}>
            <button type="button" className="portfolio-fechar" aria-label="Fechar" autoFocus onClick={aoFechar}>✕</button>
            <div className="portfolio-ampliada">
                <Polaroid foto={foto} />
            </div>
        </FundoModal>
    )
}

export default FotoAmpliada
