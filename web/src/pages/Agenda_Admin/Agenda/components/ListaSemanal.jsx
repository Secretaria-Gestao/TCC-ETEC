import { horariosDoAtendimento, classeDoStatus } from '../../components/AdminAgenda/utils/AgendaHelpers.js'
import { agruparSemanaPorDia, DIAS_SEMANA, MESES } from '../../../../services/agendaSemanal.js'

// Lista que aparece no lugar da GradeSemanal quando falta largura (o CSS decide qual das duas mostrar).
// Mostra os agendamentos da semana agrupados por dia, com profissional, cliente e status.
function ListaSemanal({ domingo, agendamentos }) {
    const diasDaLista = agruparSemanaPorDia(agendamentos, domingo)

    return (
        <div className="agenda-admin-lista">
            {diasDaLista.length === 0
                ? <p className="agenda-admin-mensagem">Nenhum agendamento nesta semana.</p>
                : diasDaLista.map(({ data, agendamentos: doDia }) => (
                    <section key={data.toDateString()} className="agenda-admin-lista-dia">
                        <h3 className="agenda-admin-lista-data">
                            {DIAS_SEMANA[data.getDay()]}, {data.getDate()} de {MESES[data.getMonth()]}
                        </h3>

                        {doDia.map((ag) => {
                            const { inicio, fim } = horariosDoAtendimento(ag)

                            return (
                                <div key={ag.id_agendamento} className={`agenda-admin-lista-item${classeDoStatus(ag.status)}`}>
                                    <span className="agenda-admin-lista-hora">
                                        {inicio}
                                        {fim && <small>até {fim}</small>}
                                    </span>
                                    <span className="agenda-admin-lista-info">
                                        <b>{ag.profissional}</b>
                                        <span>Cliente: {ag.cliente || 'não informado'}</span>
                                    </span>
                                    <span className="agenda-admin-lista-status">{ag.status}</span>
                                </div>
                            )
                        })}
                    </section>
                ))
            }
        </div>
    )
}

export default ListaSemanal
