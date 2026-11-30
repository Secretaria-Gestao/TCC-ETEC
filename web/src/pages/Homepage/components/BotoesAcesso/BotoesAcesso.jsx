import { useState } from 'react'
import { Link } from 'react-router'

const VARIANTES = {
  header: {
    lista: 'flex-row flex-wrap justify-center',
    li: '',
    botao: 'bg-black/4 shadow-md p-2 text-sm md:text-base',
    sombra: 'shadow-md',
    item: 'p-2',
  },
  destaque: {
    lista: 'flex-col sm:flex-row',
    li: 'w-full sm:w-auto',
    botao: 'bg-[#704356] shadow-lg p-3',
    sombra: 'shadow-lg',
    item: 'p-3',
  },
}

function BotoesAcesso({ variante = 'header' }) {
  const [aberto, setAberto] = useState(false)
  const v = VARIANTES[variante]

  return (
    <ul className={`flex gap-3 md:gap-5 items-center z-50 ${v.lista}`}>
      <li className={`relative z-50 ${v.li}`}>
        <button
          aria-expanded={aberto}
          className={`w-full whitespace-nowrap ${v.botao} ${aberto ? 'rounded-b-none rounded-t-md border border-black/20' : 'rounded-md'}`}
          onClick={() => setAberto(!aberto)}
        >
          Sou um profissional
        </button>

        {aberto && (
          <div className={`absolute top-full w-full z-50 bg-[#704356] ${v.sombra} border-[0px_1px_1px_1px] rounded-b-md border-black/20 flex flex-col divide-y divide-black/20`}>
            <Link to="/cadastro/gerente" className={`text-center ${v.item}`}>Criar o meu salão</Link>
            <Link to="/login" className={`text-center ${v.item}`}>Entrar no sistema</Link>
          </div>
        )}
      </li>

      <li className={v.li}>
        <Link to="/login" className={`block text-center whitespace-nowrap rounded-md ${v.botao}`}>
          Agendar um horário
        </Link>
      </li>
    </ul>
  )
}

export default BotoesAcesso