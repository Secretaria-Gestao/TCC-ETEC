import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"

import { supabase } from "../../../../../../services/SupabaseConfig"
import { pegarSessao } from "../../../../../../services/pegarSessao"

import { useMeuPerfil } from "../../../../../../services/pegarMeuPerfil"
import { mudarSenha, mudarEmail, excluirConta, excluirSalao } from "../services/atualizarDados"

import estilos from "../../Abas.module.css"

// Aba Segurança, usada pelos três tipos de usuário:
//  - cliente: nenhuma prop; pode excluir a própria conta.
//  - profissional: profissional={true}; não exclui a conta, precisa pedir ao administrador.
//  - admin: profissional e admin; "Excluir conta" apaga também o salão (abre o modal de confirmação).
export default function Seguranca({ profissional, admin }) {
  const { data: perfil, isLoading } = useMeuPerfil()

  const [mudandoSenha, setMudandoSenha] = useState(false)
  const [mudandoEmail, setMudandoEmail] = useState(false)

  // Modal de exclusão do salão (só o administrador vê o botão que o abre).
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [confirmacao, setConfirmacao] = useState("")
  const [excluindo, setExcluindo] = useState(false)

  // Contas que entram só pelo Google não têm senha nem email próprio para editar.
  const [temSenha, setTemSenha] = useState(true)

  // app_metadata.providers lista como a conta entra: "email" (com senha) e/ou "google".
  // Quem não tem "email" na lista só existe pelo Google, então escondemos os botões de senha e email.
  useEffect(() => {
    pegarSessao().then((sessao) => {
      const provedores = sessao?.user?.app_metadata?.providers ?? []
      setTemSenha(provedores.includes("email"))
    })
  }, [])

  // Com "values" o campo de email se preenche sozinho quando o perfil carrega, e cada tipo de usuário
  // guarda o email em uma coluna diferente (email_profissional / email_cliente).
  const { register, handleSubmit, watch, reset } = useForm({ values: perfil && { email: profissional ? perfil.email_profissional : perfil.email_cliente } })

  // Um único formulário serve para senha e email; mudandoSenha / mudandoEmail dizem qual dos dois está aberto.
  const onSubmit = async () => {

    if (mudandoSenha) {
      // O botão Atualizar não fica desabilitado, então as regras da senha são conferidas de novo aqui.
      // Se alguma falhar, simplesmente não envia (a lista vermelha/verde da tela mostra o que falta).
      if (watch("novaSenha") != watch("novaSenhaRepetida")) return

      if (!/[A-Z]/.test(watch("novaSenha"))) return
      if (!/[0-9]/.test(watch("novaSenha"))) return
      if (!/[^a-zA-Z0-9\s]/.test(watch("novaSenha"))) return

      const resposta = await mudarSenha(watch("senhaAtual"), watch("novaSenha"))

      if (resposta) {
        reset()
        setMudandoSenha(false)
      }
    }

    if (mudandoEmail) {
      const resposta = await mudarEmail(watch("email"))

      if (resposta) setMudandoEmail(false)
    }
  }

  async function sair() {
    if (!window.confirm("Tem certeza que deseja sair da sua conta?")) return
    await supabase.auth.signOut()
    // replace() troca a página em vez de empilhar no histórico (o botão voltar não leva a uma tela de quem já saiu)
    // e recarrega tudo, o que também limpa o cache do perfil da pessoa anterior.
    window.location.replace(profissional ? '/login' : '/login')
  }

  async function excluir() {
    if (!window.confirm("Tem certeza que deseja excluir sua conta? Essa ação não pode ser desfeita.")) return

    const resposta = await excluirConta()

    if (resposta) await sair()
  }

  function fecharExclusao() {
    setConfirmandoExclusao(false)
    setConfirmacao("")
  }

  async function excluirSalaoEConta() {
    setExcluindo(true)

    // Quem tem senha confirma com a senha; quem entra só pelo Google, com o nome do salão.
    const resposta = await excluirSalao(temSenha ? confirmacao : "", temSenha ? "" : confirmacao)

    setExcluindo(false)

    if (!resposta) return

    // Sai direto, sem o confirm do sair(): a conta já foi bloqueada.
    await supabase.auth.signOut()
    window.location.replace('/')
  }

  return (

    // @max-lg/config: caixa das Configurações estreita (celular). O padding sai porque o bloco de fora já tem.
    <form className="py-5 px-3 @max-lg/config:py-3 @max-lg/config:px-0 h-full flex-1 flex flex-col mt-auto " onSubmit={handleSubmit(onSubmit)}>

      {/* @container: as linhas da grade (.cliente-perfil-grid) se reorganizam conforme a largura deste bloco */}
      <div className="@container gap-5 flex flex-col flex-1 h-full">
        <div className={estilos["cliente-perfil-grid"]}>
          <svg className="w-6 h-6 shrink-0 text-laranja" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>

          <p>Senha</p>

          {/* truncate: no celular os asteriscos são cortados em vez de passarem por baixo do botão Editar */}
          <p className="truncate"> ************** </p>

          {temSenha ? (
            <button type="button" className="py-1 px-3 rounded-lg bg-azul-ceu hover:bg-azul-ceu/90 text-white transition-colors text-sm" onClick={() => setMudandoSenha(true)}>
              Editar
            </button>
          ) : (
            <p className="text-sm opacity-70">Conta Google</p>
          )}

        </div> 

        {mudandoSenha && (
          <div className="w-[93%] @max-lg/config:w-full flex flex-col flex-1 gap-3 p-2 self-end rounded-xl bg-marfim  ">
            <label htmlFor="senhaAtual" className="text-sm flex flex-col gap-1">
              Senha Atual
              <input type="password" name="senhaAtual"
                className="p-2 rounded-lg flex-1 bg-linho border-cobre "
                {...register("senhaAtual")}
              />
            </label>

            <label htmlFor="novaSenha" className="text-sm flex flex-col gap-1">
              Nova senha
              <input type="password" name="novaSenha"
                className="p-2 rounded-lg flex-1 bg-linho border-cobre "
                {...register("novaSenha")}
              />
            </label>

            <div>
              <p className={`text-sm ${/[A-Z]/.test(watch("novaSenha")) ? 'text-green-500' : 'text-red-500'}`}> Pelo menos uma letra maiúscula</p>
              <p className={`text-sm ${/[0-9]/.test(watch("novaSenha")) ? 'text-green-500' : 'text-red-500'}`}> Pelo menos um número </p>
              <p className={`text-sm ${/[^a-zA-Z0-9\s]/.test(watch("novaSenha")) ? 'text-green-500' : 'text-red-500'}`}> Pelo menos um caractere especial </p>
            </div>

            <label htmlFor="novaSenhaRepetida" className="text-sm flex flex-col gap-1">
              Repita a nova senha
              <input type="password" name="novaSenhaRepetida"
                className="p-2 rounded-lg flex-1 bg-linho border-cobre "
                {...register("novaSenhaRepetida")}
              />
            </label>

            {watch("novaSenha") != watch("novaSenhaRepetida") && (
              <p className="text-sm text-red-500">As senhas não são iguais</p>
            )}

            {/* No estreito, 20% da largura não cabe o texto: os botões dividem a largura toda */}
            <div className="flex gap-5 @max-lg/config:gap-3 mt-2">
              <button type="submit"
                className="p-1 @max-lg/config:p-2 rounded-lg bg-ameixa hover:bg-ameixa/90 text-white transition-colors w-2/10 @max-lg/config:w-auto @max-lg/config:flex-1">

                Atualizar
              </button>

              <button type="button" className="p-1 @max-lg/config:p-2 rounded-lg bg-laranja hover:bg-laranja/90 text-white transition-colors w-2/10 @max-lg/config:w-auto @max-lg/config:flex-1"
                onClick={() => { reset(); setMudandoSenha(false); }}>

                Cancelar
              </button>

            </div>

          </div>
        )}

        <div className={estilos["cliente-perfil-grid"]}>
          <svg className="w-6 h-6 shrink-0 text-laranja" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="2"></rect>
            <path d="m22 7-10 6L2 7"></path>
          </svg>

          <p>Email</p>

          <input type="text" name="email" disabled={!mudandoEmail}
            className="p-2 rounded-lg flex-1 bg-linho disabled:opacity-70"
            {...register("email")}
          />

          {!mudandoEmail && temSenha && (
            <button type="button" className="py-1 px-3 rounded-lg bg-azul-ceu hover:bg-azul-ceu/90 text-white transition-colors text-sm" onClick={() => setMudandoEmail(true)}>
              Editar
            </button>
          )}

          {mudandoEmail && (
            <div className={estilos["cliente-perfil-email"]}>

              <button type="submit"
                className="p-1.5 flex-1 rounded-lg bg-ameixa hover:bg-ameixa/90 text-white transition-colors "
                onClick={() => console.log("a")}>

                Atualizar
              </button>

              <button type="button" className="p-1.5 rounded-lg bg-laranja hover:bg-laranja/90 transition-colors text-white "
                onClick={() => { reset(); setMudandoEmail(false); }}>

                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sair / Excluir só aparecem quando nenhum campo está em edição. Como && pesa mais que ||, isto é lido como
          mudandoEmail || (!mudandoSenha && botões): com o email em edição o resultado é "true", que o React não desenha. */}
      {mudandoEmail || !mudandoSenha && (
        // No estreito os botões dividem a largura (o texto do profissional comum não estica: ele não é botão)
        <div className="flex gap-5 @max-lg/config:gap-3 mt-auto [&>button]:@max-lg/config:flex-1">
          <button type="submit"
            className="p-2 rounded-lg bg-red-500 hover:bg-red-500/70 transition-colors text-white "
            onClick={() => sair()}
          >

            Sair da conta
          </button>

          {/* Três casos: admin (exclui a conta e o salão, via modal), profissional comum (não exclui, pede ao admin)
              e cliente (exclui a própria conta, com um window.confirm simples). */}
          {admin ? (
            <button type="button"
              className="p-2 rounded-lg bg-vinho/40 hover:bg-vinho/70 transition-colors text-white "
              onClick={() => setConfirmandoExclusao(true)}
            >

              Excluir conta
            </button>
          ) : profissional ? (
            <p className="text-sm opacity-70 self-center">
              Para encerrar seu acesso, <br /> fale com o administrador
            </p>
          ) : (
            <button type="button"
              className="p-2 rounded-lg bg-vinho/40 hover:bg-vinho/70 transition-colors text-white "
              onClick={() => excluir()}
            >

              Excluir conta
            </button>
          )}

        </div>
      )}

      {/* Modal de exclusão do salão. O "fixed inset-0" cobre a tela inteira e o z-[100] o deixa acima do resto do
          painel. O campo muda conforme a conta: senha (conta com email) ou nome do salão (conta Google). */}
      {confirmandoExclusao && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/70">
          {/* w-full max-w-96 mx-4: 384px no máximo, mas no celular encolhe e deixa uma margem nas laterais */}
          <div className="w-full max-w-96 mx-4 p-5 rounded-2xl bg-vinho border-2 border-cobre flex flex-col items-center gap-4 text-center">
            <p className="text-lg">Tem certeza?</p>

            <p className="text-xs">Esta ação causará a exclusão da sua conta e a do salão.</p>

            <input type={temSenha ? "password" : "text"}
              placeholder={temSenha ? "Digite sua senha" : "Digite o nome do salão"}
              value={confirmacao}
              onChange={(e) => setConfirmacao(e.target.value)}
              className="p-2 rounded-lg w-full bg-linho"
            />

            <p className="text-xs">Não haverá reversão caso confirme.</p>

            <div className="flex gap-5">
              <button type="button" disabled={!confirmacao || excluindo}
                className="p-2 rounded-lg bg-red-500 hover:bg-red-500/70 transition-colors text-white disabled:opacity-50"
                onClick={() => excluirSalaoEConta()}
              >

                Excluir
              </button>

              <button type="button" disabled={excluindo}
                className="p-2 rounded-lg bg-laranja hover:bg-laranja/90 text-white transition-colors disabled:opacity-50"
                onClick={() => fecharExclusao()}
              >

                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

    </form>
  )
}
