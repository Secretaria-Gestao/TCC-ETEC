import { useState } from "react"

import Polaroid from "../../components/Polaroid.jsx"
import FotoAmpliada from "../../components/FotoAmpliada.jsx"

// Mural do profissional como o cliente vê: as polaroids só para olhar e ampliar, sem botões de editar.
function MuralLeitura({ fotos }) {
    const [fotoAmpliada, setFotoAmpliada] = useState(null)

    function abrirComTeclado(evento, foto) {
        if (evento.target === evento.currentTarget && (evento.key === "Enter" || evento.key === " ")) {
            evento.preventDefault()
            setFotoAmpliada(foto)
        }
    }

    if (fotos.length === 0) {
        return <p className="portfolio-nota">Este profissional ainda não publicou fotos dos seus trabalhos.</p>
    }

    return (
        <>
            <div className="portfolio-mural">
                {fotos.map((foto) => (
                    <Polaroid
                        key={foto.id}
                        foto={foto}
                        tabIndex={0}
                        aria-label={`Abrir foto: ${foto.titulo}`}
                        onClick={() => setFotoAmpliada(foto)}
                        onKeyDown={(evento) => abrirComTeclado(evento, foto)}
                    />
                ))}
            </div>

            <p className="portfolio-nota mt-4!">Toque numa polaroid para ampliar.</p>

            {fotoAmpliada && <FotoAmpliada foto={fotoAmpliada} aoFechar={() => setFotoAmpliada(null)} />}
        </>
    )
}

export default MuralLeitura
