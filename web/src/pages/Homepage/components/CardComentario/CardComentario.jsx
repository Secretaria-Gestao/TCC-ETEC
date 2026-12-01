function CardComentario({ nome, estrelas, texto }) {
  return (
    <div className='bg-azul-profundo text-white card-comentarios'>
      <div>
        <div className='text-sm flex flex-wrap justify-between gap-x-4'>
          {nome}
          <div aria-label={`${estrelas} de 5 estrelas`}>
            {'★'.repeat(estrelas)}{'☆'.repeat(5 - estrelas)}
          </div>
        </div>
        <p className='font-extralight text-sm'>— Cliente</p>
      </div>
      <p>"{texto}"</p>
    </div>
  )
}

export default CardComentario