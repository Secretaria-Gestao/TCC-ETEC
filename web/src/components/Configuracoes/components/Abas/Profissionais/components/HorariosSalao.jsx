import { useEffect, useState } from 'react'
import { buscarHorarios, salvarHorarios } from '../../../../../../services/horariosSalao.js' // ajuste o caminho

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

// Estado inicial: 7 dias, seg a sáb abertos 09:00–18:00, domingo fechado
const padrao = DIAS.map((_, i) => ({
  dia_semana: i,
  hora_abertura: '09:00',
  hora_fechamento: '18:00',
  fechado: i === 0,
}))

export default function HorariosSalao({ idSalao }) {
  const [horarios, setHorarios] = useState(padrao)
  const [mensagem, setMensagem] = useState('')

  useEffect(() => {
    if (!idSalao) return
    buscarHorarios(idSalao)
      .then((dados) => {
        if (dados.length === 0) return // nada salvo ainda: mantém o padrão
        // Mescla o que veio do banco por cima do padrão
        setHorarios(padrao.map((p) => {
          const salvo = dados.find((d) => d.dia_semana === p.dia_semana)
          return salvo
            ? { ...p, ...salvo,
                // O banco devolve "09:00:00"; o <input type="time"> quer "09:00"
                hora_abertura: salvo.hora_abertura?.slice(0, 5) || p.hora_abertura,
                hora_fechamento: salvo.hora_fechamento?.slice(0, 5) || p.hora_fechamento }
            : p
        }))
      })
      .catch(() => setMensagem('Não foi possível carregar os horários.'))
  }, [idSalao])

  // Altera um campo de um dia específico
  function mudar(indice, campo, valor) {
    setHorarios((atuais) => atuais.map((h, i) => (i === indice ? { ...h, [campo]: valor } : h)))
  }

  async function salvar() {
    const resultado = await salvarHorarios(horarios)
    setMensagem(resultado.sucesso ? 'Horários salvos!' : resultado.erro)
  }

  return (
    <div className="py-5 px-3 @max-lg/config:py-3 @max-lg/config:px-0 flex flex-col gap-3">
      <h3>Horário de funcionamento</h3>
      {horarios.map((h, i) => (
        // Caixa das Configurações estreita (@max-lg/config, celular): cada dia vira um cartão. Em cima o nome do dia
        // e o "Fechado"; embaixo (order-last + basis-full) os dois horários dividindo a largura.
        <div key={h.dia_semana} className="flex flex-wrap items-center gap-3
          @max-lg/config:gap-y-2 @max-lg/config:p-3 @max-lg/config:rounded-xl @max-lg/config:border @max-lg/config:border-azul-po">

          <span className="@max-lg/config:flex-1 @max-lg/config:font-medium">{DIAS[h.dia_semana]}</span>

          <div className="flex items-center gap-3 @max-lg/config:order-last @max-lg/config:basis-full @max-lg/config:gap-2">
            <input type="time" aria-label={`Abertura — ${DIAS[h.dia_semana]}`}
              className="p-2 rounded-lg bg-linho @max-lg/config:flex-1 @max-lg/config:min-w-0" value={h.hora_abertura} disabled={h.fechado}
              onChange={(e) => mudar(i, 'hora_abertura', e.target.value)} />
            <span>às</span>
            <input type="time" aria-label={`Fechamento — ${DIAS[h.dia_semana]}`}
              className="p-2 rounded-lg bg-linho @max-lg/config:flex-1 @max-lg/config:min-w-0" value={h.hora_fechamento} disabled={h.fechado}
              onChange={(e) => mudar(i, 'hora_fechamento', e.target.value)} />
          </div>

          <label>
            <input type="checkbox" checked={h.fechado}
              onChange={(e) => mudar(i, 'fechado', e.target.checked)} /> Fechado
          </label>
        </div>
      ))}
      <button type="button" onClick={salvar} className="p-2 rounded-lg bg-ameixa hover:bg-ameixa/90 text-white">
        Salvar horários
      </button>
      {mensagem && <p>{mensagem}</p>}
    </div>
  )
}