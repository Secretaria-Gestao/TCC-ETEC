import { useForm } from "react-hook-form"

import { useMeuPerfil } from "../../../../../../services/pegarMeuPerfil"
import estilos from "../../Abas.module.css"
import { useState } from "react"
import { mudarNome } from "../services/atualizarDados"

export default function Perfil({ setAbaAtual }) {
  const { data: perfil, isLoading } = useMeuPerfil()

  const [mudandoNome, setMudandoNome] = useState(false)

  const { register, handleSubmit, watch, reset } = useForm({
    values: perfil && {
      nome: perfil.nome_cliente,
      email: perfil.email_cliente
    }
  })

  const onSubmit = async () => {
    if (!watch("nome")) return

    const resposta = await mudarNome(watch("nome"))
    if (resposta) setMudandoNome(false)

  }

  return (
    // @max-lg/config: caixa das Configurações estreita (celular). O padding sai porque o bloco de fora já tem.
    <form className="py-5 px-3 @max-lg/config:py-3 @max-lg/config:px-0 flex flex-1 " onSubmit={handleSubmit(onSubmit)} >

      {/* @container: as linhas da grade (.cliente-perfil-grid) se reorganizam conforme a largura deste bloco */}
      <div className="@container gap-5 flex flex-1 flex-col ">
        <div className={estilos["cliente-perfil-grid"]}>
          <svg className="w-6 h-6 shrink-0 text-laranja" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4"></circle>
            <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"></path>
          </svg>

          <p>Nome</p>

          <input type="text" name="nome" disabled={!mudandoNome}
            className="p-2 rounded-lg flex-1 bg-linho"
            {...register("nome")}
          />

          {!mudandoNome && (
            <button type="button" className="py-1 px-3 rounded-lg bg-azul-ceu hover:bg-azul-ceu/90 text-white transition-colors text-sm"
              onClick={() => setMudandoNome(true)} >

              Editar
            </button>
          )}

        </div>

        <div className={estilos["cliente-perfil-grid"]}>
          <svg className="w-6 h-6 shrink-0 text-laranja" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="2"></rect>
            <path d="m22 7-10 6L2 7"></path>
          </svg>

          <p>Email:</p>

          {/* Email grande corta com "..." em vez de criar rolagem lateral; o title mostra ele inteiro no hover. */}
          <p className="truncate" title={perfil ? watch("email") : undefined}>
            {perfil ? watch("email") : "Carregando..."}
          </p>

        </div>

        {/* Texto corrido (sem flex), para quebrar a linha normalmente no celular */}
        <p className="-mt-3.5 text-xs">
          Deseja mudar de email? Clique na aba de segurança acima, ou aperte{" "}
          <button type="button" className="text-laranja" onClick={() => setAbaAtual("seguranca")}>
            Aqui.
          </button>
        </p>

        {/* No estreito os dois botões dividem a largura, para ficarem fáceis de tocar */}
        <div className="flex gap-5 @max-lg/config:gap-3 mt-auto *:@max-lg/config:flex-1">
          <button type="submit" disabled={!mudandoNome}
            className="p-2 rounded-lg bg-ameixa hover:bg-ameixa/90 text-white transition-colors "

          >

            Atualizar
          </button>

          <button type="button" disabled={!mudandoNome}
            className="p-2 rounded-lg bg-laranja hover:bg-laranja/90 text-white transition-colors "
            onClick={() => { reset(); setMudandoNome(false); }}>

            Cancelar
          </button>

        </div>

      </div>
    </form>
  )
}