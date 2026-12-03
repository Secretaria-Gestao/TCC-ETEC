import CampoBusca from "../CampoBusca/CampoBusca"
import { formatarPreco } from "../../services/formatarPreco.js"

export default function Card2({
  dados,
  setDados,
  todosSaloes,
  preco,
  enviando,
  avisoHorario,
  enviarDados,
  resetarDados
}) {

  return (
    // @container: as classes "@sm:" abaixo (logo e Localização) olham a largura DESTE card, e não a da tela
    <div className="card_2 @container flex flex-col w-full h-120 2xl:min-h-125 ">
      <header className="agendamento-header sm:gap-2">
        <h1 className=" text-azul-ceu! text-3xl! sm:text-[45px]! font-bold">Agendamento</h1>
        {/* Some quando o card fica estreito (abaixo de 384px), senão o título encosta nela */}
        <img className="logo rotate-y-180 hidden @sm:block" src="/logo_pequena.png" alt="Logo da Secretária Gestão" />
      </header>

      <div className="flex flex-col gap-2 @sm:flex-row @sm:items-center">

        <label htmlFor="endereco" className="text-white"> Localização: </label>

        {todosSaloes.length === 0 ? (
          <p className='text-white'>Nenhum salão disponível no momento.</p>
        ) : (
          <CampoBusca
            id="endereco"
            opcoes={todosSaloes.map((salao) => ({ valor: salao.id_salao, texto: `${salao.nome_salao}. ${salao.endereco_salao}` }))}
            valor={dados.endereco}
            aoEscolher={(idSalao) => setDados(d => ({ ...d, endereco: idSalao }))}
            placeholder="Digite o nome ou o endereço do salão"
            textoVazio="Nenhum salão encontrado"
          />
        )}

      </div>

      <div className='text-white flex gap-2 mt-2'>
        <p>Preço total: </p>
        <p className="font-bold text-white!">
          {formatarPreco(preco)}
        </p>
      </div>

      <div className="div_btn mt-auto">
        <button id="btn-enviar" type="button" className="enviar bg-ameixa/50! solid" onClick={enviarDados} disabled={enviando || todosSaloes.length === 0 || Boolean(avisoHorario)}> {enviando ? 'Enviando...' : 'Enviar'} </button>
        <button id="btn-resetar" type="reset" className="resetar bg-ameixa/50! solid" onClick={resetarDados}> Resetar </button>
      </div>

    </div>
  )
}