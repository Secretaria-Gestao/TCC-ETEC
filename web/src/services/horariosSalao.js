import { supabase } from './SupabaseConfig.js'

// Pega o token da sessão atual
async function pegarToken() {
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token
}

// Lê os horários de um salão (devolve [] se ainda não configurou)
export async function buscarHorarios(idSalao) {
  const token = await pegarToken()
  const resposta = await fetch(`/api/salao/${idSalao}/horarios`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  const resultado = await resposta.json()
  if (!resultado.sucesso) throw new Error(resultado.erro)
  return resultado.horarios
}

// Regra do salão no dia escolhido ("2026-12-10"), no formato da tela. null = sem restrição
// (dia não escolhido ou salão que não configurou os horários)
export function regraDoDia(horarios, dia) {
  if (!dia || horarios.length === 0) return null
  // "T00:00" faz o JS ler a data no fuso local; getDay(): 0 = domingo ... 6 = sábado
  const diaSemana = new Date(`${dia}T00:00`).getDay()
  const regra = horarios.find((h) => h.dia_semana === diaSemana)
  if (!regra) return null
  return {
    fechado: regra.fechado,
    // O banco devolve "09:00:00"; a tela usa "09:00"
    abertura: regra.hora_abertura?.slice(0, 5),
    fechamento: regra.hora_fechamento?.slice(0, 5),
  }
}

// Lista "HH:MM" de 5 em 5 minutos em que dá para marcar, seguindo as mesmas regras da API:
// - regra: funcionamento do salão no dia (null = dia inteiro); o atendimento precisa começar antes de fechar
// - disponibilidade: { expediente, ocupados } do profissional (null = ainda não carregou, não filtra)
//   o atendimento inteiro (início + duracao) precisa caber no expediente, fora do intervalo e dos horários marcados
// - se o dia escolhido for hoje, pula os horários que já passaram
export function horariosDisponiveis({ regra, disponibilidade, duracao, dia, hoje }) {
  if (!dia || regra?.fechado) return []
  if (disponibilidade && !disponibilidade.expediente) return [] // profissional não atende no dia

  const paraMinutos = (hora) => {
    const [h, m] = hora.split(':').map(Number)
    return h * 60 + m
  }

  // Arredonda a abertura para cima, para sempre cair em múltiplo de 5 (09:03 -> 09:05)
  let inicio = Math.ceil((regra?.abertura ? paraMinutos(regra.abertura) : 0) / 5) * 5
  const fim = regra?.fechamento ? paraMinutos(regra.fechamento) : 24 * 60

  if (dia === hoje) {
    const agora = new Date()
    inicio = Math.max(inicio, agora.getHours() * 60 + agora.getMinutes() + 1)
    inicio = Math.ceil(inicio / 5) * 5
  }

  // Trechos em que o profissional não pode: intervalo e atendimentos já marcados
  const expediente = disponibilidade?.expediente
  const bloqueados = (disponibilidade?.ocupados ?? []).map(o => [paraMinutos(o.inicio), paraMinutos(o.fim)])
  if (expediente?.intervaloInicio && expediente?.intervaloFim) {
    bloqueados.push([paraMinutos(expediente.intervaloInicio), paraMinutos(expediente.intervaloFim)])
  }

  const lista = []
  for (let minutos = inicio; minutos < fim; minutos += 5) {
    const termino = minutos + duracao

    if (expediente && (minutos < paraMinutos(expediente.inicio) || termino > paraMinutos(expediente.fim))) continue
    // Encostar pode: terminar às 12:00 não conflita com algo que começa às 12:00
    if (bloqueados.some(([de, ate]) => minutos < ate && termino > de)) continue

    const h = String(Math.floor(minutos / 60)).padStart(2, '0')
    const m = String(minutos % 60).padStart(2, '0')
    lista.push(`${h}:${m}`)
  }
  return lista
}

// Salva os 7 dias de uma vez
export async function salvarHorarios(horarios) {
  const token = await pegarToken()
  const resposta = await fetch('/api/editar/salao-horarios', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ horarios })
  })
  return await resposta.json() // { sucesso, erro? }
}