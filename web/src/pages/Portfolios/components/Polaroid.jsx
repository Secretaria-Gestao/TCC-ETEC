// Uma foto do mural no formato de polaroid revelada: a foto quadrada em cima e a borda branca
// de baixo com o título, o serviço e a data. A fitinha que prende a foto muda de cor e de
// inclinação conforme o id, para o mural não ficar com todas as fitas iguais.
const CORES_FITA = ["var(--fita-rose)", "var(--fita-azul)", "var(--fita-areia)", "var(--fita-nude)", "var(--fita-cobre)"]
const GIROS_FITA = [-4, 3, -2, 5, -3, 2, -5]

function Polaroid({ foto, revelando = false, children, ...props }) {
    const estiloFita = {
        "--fita": CORES_FITA[foto.id % CORES_FITA.length],
        "--giro": `${GIROS_FITA[foto.id % GIROS_FITA.length]}deg`
    }

    return (
        <figure className="polaroid" style={estiloFita} {...props}>
            <img
                className={`polaroid-foto ${revelando ? "polaroid-revelando" : ""}`}
                src={foto.url}
                alt={foto.titulo}
                loading="lazy"
            />

            {/* Botões de mover e remover (só na visão do profissional) */}
            {children}

            <figcaption className="polaroid-info">
                <p className="polaroid-titulo">{foto.titulo}</p>
                <p className="polaroid-detalhe">
                    {foto.servico && <>{foto.servico} · </>}
                    <time dateTime={foto.data}>{foto.dataBR}</time>
                </p>
            </figcaption>
        </figure>
    )
}

export default Polaroid
