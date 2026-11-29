// Tela grande: um botão em cada ponta e a data no meio. Tela pequena: a data em cima e os botões embaixo (ver o CSS)
function NavegacaoSemana({ tituloSemana, mudarSemana }) {
    return (
        <div className="agenda-admin-navegacao-semana">
            <button type="button" className="agenda-admin-semana-anterior" onClick={() => mudarSemana(-1)}>‹ Voltar uma semana</button>
            <span className="agenda-admin-titulo-semana">{tituloSemana}</span>
            <button type="button" className="agenda-admin-semana-proxima" onClick={() => mudarSemana(1)}>Ir para próxima semana ›</button>
        </div>
    )
}

export default NavegacaoSemana
