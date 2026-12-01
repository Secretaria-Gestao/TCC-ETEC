import './CardAcesso.css'
import BotoesAcesso from '../BotoesAcesso/BotoesAcesso.jsx'
import CardComentario from '../CardComentario/CardComentario.jsx'

const comentarios = [
  { nome: 'Clarice Souza', estrelas: 4, texto: 'Achei fácil de usar, porém a tela de meus agendamentos é confusa.' },
  { nome: 'Geovana Fortes', estrelas: 3, texto: 'Achei legal, fácil e dinâmico, acho que vai ser bastante útil, só precisa fazer alguns ajustes.' },
  { nome: 'Leonardo de Lima', estrelas: 5, texto: 'É simples e intuitivo' },
]

function CardAcesso() {
  return (
    <div>
      <header className='bg-ameixa flex flex-col lg:flex-row items-center lg:justify-between gap-3 p-3 lg:p-5'>
        <div className='flex items-center gap-2 lg:p-2'>
          <img className='shrink-0 w-12 lg:w-20' src='/logo_SVG.svg' alt='' />
          <div>
            <p className='font-bold text-base lg:text-xl text-white'>Secretária gestão</p>
            <hr className='w-full text-white' />
          </div>
        </div>

        <div className='text-white lg:px-5'>
          <BotoesAcesso variante='header' />
        </div>
      </header>

      <main className='homepage-main'>
        {/* Seção 1 */}
        {/* <section className='main-secao px-4 py-8 lg:p-5 max-lg:mt-[15%] max-sm:mt-[8%]'> */}
        <section className='main-secao px-4 py-8 lg:p-5 max-lg:pt-[30%] max-sm:pt-[20%]'>
          <div className='flex flex-col lg:flex-row items-center gap-8 lg:gap-20 w-full max-w-7xl'>
            <img src='/imagem_homepage1.png' alt='' className='w-full h-auto lg:w-7/12 shadow-xl/20 rounded-2xl' />

            <div className='flex flex-col gap-2 w-full min-w-0 lg:flex-1'>
              <b className='text-2xl lg:text-4xl'>
                Organização, <br className='hidden lg:block' /> agilidade e beleza, <br className='hidden lg:block' /> tudo em um só lugar!
              </b>
              <p>
                Agende seu horário no salão em poucos cliques, ou <br className='hidden lg:block' /> gerencie agenda, profissionais e serviços do seu salão <br className='hidden lg:block' /> em um painel só.
              </p>

              <div className='secao-card-comentarios'>
                {comentarios.map((c) => <CardComentario key={c.nome} {...c} />)}
              </div>
            </div>
          </div>
        </section>

        {/* Seção 2 */}
        {/* <section className='bg-azul-profundo text-white max-lg:pt-[10%] max-sm:pt-[5%] max-lg:mt-[10%] max-sm:mt-[5%] px-4 py-10 lg:p-5 lg:min-h-dvh flex items-center justify-center'> */}
        <section className='bg-azul-profundo text-white px-4 py-10 max-lg:mt-[25%] max-sm:mt-[10%] lg:p-5 lg:min-h-dvh flex items-center justify-center'>
          <div className='flex flex-col lg:flex-row items-center gap-8 lg:gap-20 w-full max-w-7xl'>
            <img src='/imagem_homepage2.png' alt='' className='w-full h-auto lg:w-7/12 shadow-xl/20 rounded-2xl' />

            <div className='flex flex-col gap-4 w-full lg:w-110'>
              <div className='flex flex-col gap-6 lg:gap-15'>
                <p className='text-xl lg:text-3xl lg:text-justify'>
                  Deseja agendar um horário, ou fazer parte de um salão como um profissional?
                </p>
                <p className='text-lg lg:text-xl'>Clique logo abaixo e utilize o sistema!</p>
              </div>
              <BotoesAcesso variante='destaque' />
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default CardAcesso
