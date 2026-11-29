import { useState } from "react"

// Campo de texto com lista: a pessoa digita para filtrar as opções.
// É um <input> (e não um <select>) porque só assim o celular abre o teclado.
// opcoes: [{ valor, texto }]
export default function CampoBusca({ id, opcoes, valor, aoEscolher, placeholder, textoVazio }) {
  const [busca, setBusca] = useState(null) // null = não está digitando: o campo mostra a opção escolhida
  const [ativo, setAtivo] = useState(0)    // posição destacada na lista (setas do teclado)

  // Ignora maiúsculas e acentos: "sao" acha "São"
  const normalizar = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

  const aberto = busca !== null
  const escolhida = opcoes.find((opcao) => String(opcao.valor) === String(valor))
  const filtradas = aberto ? opcoes.filter((opcao) => normalizar(opcao.texto).includes(normalizar(busca))) : []

  function escolher(opcao) {
    aoEscolher(opcao.valor)
    setBusca(null)
  }

  return (
    <div className="campo_busca">
      <input
        id={id}
        type="text"
        // Para pessoas cegas
        role="combobox"
        aria-expanded={aberto}
        aria-controls={`${id}-lista`}
        aria-autocomplete="list"
        autoComplete="off"
        // Ao entrar no campo ele fica vazio para digitar, e a opção atual aparece em cinza
        placeholder={escolhida?.texto ?? placeholder}
        value={aberto ? busca : (escolhida?.texto ?? "")}
        onFocus={() => { setBusca(""); setAtivo(0) }}
        onChange={(evento) => { setBusca(evento.target.value); setAtivo(0) }}
        onBlur={() => setBusca(null)}
        
      />

      {aberto && (
        <ul id={`${id}-lista`} role="listbox" className="campo_busca_lista">
          {filtradas.length === 0 && <li className="campo_busca_vazio">{textoVazio}</li>}

          {filtradas.map((opcao, indice) => (
            <li
              key={opcao.valor}
              role="option"
              aria-selected={String(opcao.valor) === String(valor)}
              className={indice === ativo ? "ativo" : ""}
              ref={indice === ativo ? (elemento) => elemento?.scrollIntoView({ block: "nearest" }) : null}
              // onMouseDown (e não onClick): escolhe antes do onBlur do input fechar a lista
              onMouseDown={(evento) => { evento.preventDefault(); escolher(opcao) }}
              onMouseEnter={() => setAtivo(indice)}
            >
              {opcao.texto}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
