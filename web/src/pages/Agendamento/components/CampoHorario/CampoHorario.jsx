import { useEffect, useRef, useState } from "react"

// Campo de horário com a lista em grade (vários horários por linha) e altura máxima com rolagem.
// O <select> normal não deixa estilizar a lista aberta, por isso é um botão + uma <div>.
export default function CampoHorario({ horarios, valor, aoEscolher, textoVazio }) {
  const [aberto, setAberto] = useState(false)
  const campo = useRef(null)

  // Fecha ao clicar fora do campo ou apertar Esc
  useEffect(() => {
    if (!aberto) return

    function cliqueFora(evento) {
      if (!campo.current.contains(evento.target)) setAberto(false)
    }
    function teclaEsc(evento) {
      if (evento.key === "Escape") setAberto(false)
    }

    document.addEventListener("mousedown", cliqueFora)
    document.addEventListener("keydown", teclaEsc)
    return () => {
      document.removeEventListener("mousedown", cliqueFora)
      document.removeEventListener("keydown", teclaEsc)
    }
  }, [aberto])

  const vazio = horarios.length === 0
  // Se o dia mudou, o horário antigo pode não estar mais na lista: mostra como não escolhido
  const escolhido = horarios.includes(valor) ? valor : ""

  return (
    <div className="campo_horario" ref={campo}>
      <button
        type="button"
        className="campo_horario_botao"
        disabled={vazio}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        onClick={() => setAberto(!aberto)}
      >
        {vazio ? textoVazio : escolhido || "Selecione o horário"}
      </button>

      {aberto && (
        <div className="campo_horario_lista" role="listbox">
          {horarios.map((hora) => (
            <button
              key={hora}
              type="button"
              role="option"
              aria-selected={hora === escolhido}
              className={hora === escolhido ? "selecionado" : ""}
              onClick={() => { aoEscolher(hora); setAberto(false) }}
            >
              {hora}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
