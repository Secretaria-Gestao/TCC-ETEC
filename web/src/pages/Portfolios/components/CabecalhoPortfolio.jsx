// Cabeçalho das páginas de portfólio (do profissional e do cliente): foto, nome, cargo e salão.
// Sem foto de perfil, aparecem as iniciais do nome.
function CabecalhoPortfolio({ rotulo, nome, fotoUrl, cargo, salao }) {
    const iniciais = (nome ?? "")
        .split(" ").filter(Boolean).slice(0, 2).map(parte => parte[0].toUpperCase()).join("")

    return (
        <header className="portfolio-cabecalho">
            {fotoUrl
                ? <img src={fotoUrl} alt="" className="portfolio-avatar" />
                : <div className="portfolio-avatar">{iniciais}</div>}

            <div className="min-w-0">
                <small>{rotulo}</small>
                <h1>{nome}</h1>
                <p>{[cargo, salao].filter(Boolean).join(" · ")}</p>
            </div>
        </header>
    )
}

export default CabecalhoPortfolio
