import { useState } from "react"
import { useForm } from "react-hook-form"
import { useQueryClient } from "@tanstack/react-query"

import { useNotificacaoStore } from "@/Notificacao"
import { useMeuPerfil } from "../../../../../../services/pegarMeuPerfil"
import estilos from "../../Abas.module.css"
import { mudarFoto, mudarNome, mudarTelefone } from "../../Clientes/services/atualizarDados"

export default function PerfilProfissional({ setAbaAtual }) {
  const { data: perfil } = useMeuPerfil()
  const queryClient = useQueryClient()

  const [mudandoNome, setMudandoNome] = useState(false)
  const [mudandoTelefone, setMudandoTelefone] = useState(false)

  // Usar "values" (e não "defaultValues") faz o formulário se preencher quando o perfil termina de carregar,
  // e o reset() do botão Cancelar volta para os valores salvos.
  const { register, handleSubmit, watch, reset } = useForm({
    values: perfil && {
      nome: perfil.nome_profissional,
      telefone: perfil.telefone_profissional
    }
  })

  // Nome e telefone são salvos um de cada vez, na ordem. Se o nome falhar, o telefone nem é enviado
  // e o campo continua em edição para a pessoa tentar de novo.
  // invalidateQueries atualiza o cache do perfil, para a tela e a barra lateral mostrarem o valor novo.
  const onSubmit = async () => {
    if (mudandoNome) {
      if (!watch("nome")?.trim()) return

      const resposta = await mudarNome(watch("nome"))
      if (!resposta) return

      setMudandoNome(false)
      queryClient.invalidateQueries({ queryKey: ["perfil"] })
    }

    if (mudandoTelefone) {
      const resposta = await mudarTelefone(watch("telefone"))
      if (!resposta) return

      setMudandoTelefone(false)
      queryClient.invalidateQueries({ queryKey: ["perfil"] })
    }
  }

  const editando = mudandoNome || mudandoTelefone

  async function trocarFoto(arquivo) {
    if (!arquivo) return

    // Limite de 8 MB, conferido aqui no front antes de enviar (8 * 1024 * 1024 bytes).
    if (arquivo.size > 8 * 1024 * 1024) {
      useNotificacaoStore.getState().mostrarNotificacao({
        titulo: "Foto grande demais",
        texto: "Escolha uma imagem de até 8 MB"
      })
      return
    }

    const resposta = await mudarFoto(arquivo)

    if (resposta) queryClient.invalidateQueries({ "queryKey": ["perfil"] })

      console.log(perfil.foto)

  }

  return (
    // @max-lg/config: caixa das Configurações estreita (celular). O padding sai porque o bloco de fora já tem.
    <form className="py-5 px-3 @max-lg/config:py-3 @max-lg/config:px-0 flex flex-1 " onSubmit={handleSubmit(onSubmit)}>

      <div className="gap-5 flex flex-1 flex-col ">
        {/* Estreito: a foto vai para cima, centralizada e menor, e os campos ocupam a largura toda embaixo */}
        <div className="flex gap-6 @max-lg/config:flex-col @max-lg/config:items-center @max-lg/config:gap-4">

          <div className="w-40 h-44 @max-lg/config:w-28 @max-lg/config:h-32 shrink-0 rounded-lg bg-white/10 flex items-center justify-center overflow-hidden">
            <div className="m-0 p-0 h-full w-full group relative flex items-center justify-center">
              {perfil?.foto_url ? (
                <img src={perfil.foto_url} alt="Foto do profissional" className="w-full h-full object-cover transition-opacity opacity-100 group-hover:opacity-20" />
              ) : (
                <svg className="w-12 h-12 text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="8" r="4"></circle>
                  <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"></path>
                </svg>
              )}

              <p className="absolute w-full h-full inset-0 -mt-3 top-1/2 text-center opacity-0 transition-opacity group-hover:opacity-100">
                Mudar foto
              </p>

              {/* Tela de toque não tem hover, então o "Mudar foto" de cima nunca apareceria: aqui ele fica fixo
                  numa faixa embaixo da foto (pointer-coarse = o aparelho é usado com o dedo). */}
              <span className="hidden pointer-coarse:block absolute bottom-0 inset-x-0 py-1 bg-black/60 text-white text-xs text-center">
                Mudar foto
              </span>

              {/* O input de arquivo fica invisível por cima da foto inteira, então clicar nela abre o seletor.
                  O "Mudar foto" acima só aparece no hover (group-hover). O e.target.value = "" limpa o campo
                  depois de escolher, para ser possível selecionar o mesmo arquivo de novo. */}
              <input className="absolute inset-0 w-full h-full opacity-0"
                type="file"
                accept="image/jpeg, image/png, image/webp"
                onChange={(e) => { trocarFoto(e.target.files[0]); e.target.value = ""; }}
              />

            </div>
          </div>

          {/* @container: as linhas da grade (.cliente-perfil-grid) se reorganizam conforme a largura deste bloco
              (ao lado da foto ele fica estreito mesmo no computador). O self-stretch é obrigatório no estreito:
              com items-center o bloco teria a largura do conteúdo, que num @container conta como zero. */}
          <div className="@container flex flex-col flex-1 min-w-0 gap-5 @max-lg/config:self-stretch">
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
                  onClick={() => setMudandoNome(true)}>

                  Editar
                </button>
              )}
            </div>

            <div className={estilos["cliente-perfil-grid"]}>
              <svg className="w-6 h-6 shrink-0 text-laranja" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"></path>
              </svg>

              <p>Telefone</p>

              <input type="text" name="telefone" disabled={!mudandoTelefone}
                className="p-2 rounded-lg flex-1 bg-linho"
                {...register("telefone")}
              />

              {!mudandoTelefone && (
                <button type="button" className="py-1 px-3 rounded-lg bg-azul-ceu hover:bg-azul-ceu/90 text-white transition-colors text-sm"
                  onClick={() => setMudandoTelefone(true)}>

                  Editar
                </button>
              )}
            </div>

            <div className={estilos["cliente-perfil-grid"]}>
              <svg className="w-6 h-6 shrink-0 text-laranja" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="7" width="20" height="14" rx="2"></rect>
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path>
              </svg>

              <p>Cargo:</p>

              <p> {perfil ? perfil.cargo : "Carregando..."} </p>
            </div>

            <div className={estilos["cliente-perfil-grid"]}>
              <svg className="w-6 h-6 shrink-0 text-laranja" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                <path d="m22 7-10 6L2 7"></path>
              </svg>

              <p>Email:</p>

              {/* Email grande corta com "..." em vez de criar rolagem lateral; o title mostra ele inteiro no hover. */}
              <p className="truncate" title={perfil?.email_profissional}>
                {perfil ? perfil.email_profissional : "Carregando..."}
              </p>
            </div>

            {/* Texto corrido (sem flex), para quebrar a linha normalmente no celular */}
            <p className="-mt-3.5 text-xs">
              Deseja mudar de email? Clique na aba de segurança acima, ou aperte{" "}
              <button type="button" className="text-laranja" onClick={() => setAbaAtual("seguranca")}>
                Aqui.
              </button>
            </p>
          </div>
        </div>

        {/* No estreito os dois botões dividem a largura, para ficarem fáceis de tocar */}
        <div className="flex gap-5 @max-lg/config:gap-3 mt-auto *:@max-lg/config:flex-1">
          <button type="submit" disabled={!editando}
            className="p-2 rounded-lg bg-ameixa hover:bg-ameixa/90 text-white transition-colors  disabled:opacity-50">

            Salvar
          </button>

          <button type="button" disabled={!editando}
            className="p-2 rounded-lg bg-laranja hover:bg-laranja/90 text-white transition-colors disabled:opacity-50"
            onClick={() => { reset(); setMudandoNome(false); setMudandoTelefone(false) }}>

            Cancelar
          </button>
        </div>

      </div>
    </form>
  )
}
