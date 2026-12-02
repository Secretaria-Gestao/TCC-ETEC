import { useEffect } from "react"

// Fundo escurecido dos modais do portfólio. Fecha com Esc ou com um clique fora do conteúdo.
function FundoModal({ aoFechar, children }) {

    useEffect(() => {
        function fecharComEsc(evento) {
            if (evento.key === "Escape") aoFechar()
        }

        document.addEventListener("keydown", fecharComEsc)
        return () => document.removeEventListener("keydown", fecharComEsc)
    }, [aoFechar])

    return (
        <div className="portfolio-fundo-modal" onClick={(evento) => evento.target === evento.currentTarget && aoFechar()}>
            {children}
        </div>
    )
}

export default FundoModal
