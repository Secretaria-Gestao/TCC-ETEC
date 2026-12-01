import BarraLateral from "@/BarraLateral/BarraLateral"
import { pegarMeuPerfil } from "../../../services/pegarMeuPerfil"
import { useEffect, useState } from "react"

export default function PortfolioClientes() {

    const [user, setUser] = useState([])

    useEffect(() => {

        async function pegarDados() {
            const chamarReq = await pegarMeuPerfil()

            if (chamarReq) setUser(chamarReq)
        }

        pegarDados()

    }, [])

    console.log(user)


    return (
        <div className="flex min-w-0">
            <BarraLateral />
            <header className="flex bg-amber-400 h-max w-6/10! mx-auto p-5 gap-2">
                {user && (<img src={user?.foto_url} alt="neida" className="w-25 rounded-full" />)}

                <div className="flex flex-col justify-center">

                    <p className="text-3xl font-bold">{user && (user.nome_profissional)}</p>
                    <p className="text-sm">{user && (<> {user.cargo} · {user.saloes.nome_salao} </>)}</p>

                </div>

            </header>
        </div>
    )
} 