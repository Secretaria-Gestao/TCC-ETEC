import { useEffect } from "react"
import { useForm } from "react-hook-form"

import "./EditarProfissional.css"
import AcordoFinanceiro from "./AcordoFinanceiro.jsx"

const FOTO_PADRAO = "/usuario_padrao.svg"

export default function EditarProfissional({
    profissional = null,
    todosCargos = {},
    estaEditando,
    setEstaEditando,
    onSalvar,
    idRemetente,
    onRemover,
    onAcordoSalvo
}) {
    // O painel recebe o profissional selecionado e devolve os dados por onSalvar.
    const nomeProfissional = profissional?.nome_profissional || "Carregando...  "
    const ehProprioPerfil = profissional?.id_profissional === idRemetente

    const niveisAcesso = {
        1: {
            titulo: "Administrador",
            descricao: "tem acesso total ao salão. Cadastra profissionais, altera dados do salão, gerencia agenda, serviços, pagamentos e pode excluir usuários."
        },

        2: {
            titulo: "Gerente",
            descricao: "gerencia a agenda, cadastra clientes e profissionais, altera horários e serviços, mas não pode mexer nas configurações críticas do salão (plano, exclusão do salão, etc.)."
        },

        3: {
            titulo: "Profissional",
            descricao: "Visualiza apenas a própria agenda, confirma/cancela atendimentos, vê seus clientes e pode editar algumas informações do próprio perfil."
        }
    }

    // React Hook Form mantém os campos locais e reduz atualizações manuais de estado.
    const { register, handleSubmit, reset, watch } = useForm({
        defaultValues: {
            nome_profissional: "",
            email_profissional: "",
            cargo: "",
            nivel_acesso: "",
            status: "true"
        }
    })

    useEffect(() => {
        // Ao trocar a linha selecionada, os campos precisam acompanhar o novo profissional.
        reset({
            nome_profissional: profissional?.nome_profissional ?? "",
            email_profissional: profissional?.email_profissional ?? "",
            cargo: profissional?.cargo ?? "",
            nivel_acesso: profissional?.nivel_acesso ?? "",
            status: String(profissional?.status ?? "true")
        })
    }, [profissional, reset])

    const nivelAcessoSelecionado = watch("nivel_acesso")
    const acessoSelecionado = niveisAcesso[nivelAcessoSelecionado] || niveisAcesso[3]

    function salvarDados(dadosFormulario) {
        console.log('1 clicou em Salvar', dadosFormulario)
        onSalvar?.({ ...dadosFormulario, status: dadosFormulario.status === "true" })
    }

    function removerProfissional() {
        // O próprio perfil não pode ser removido; o backend também valida essa regra.
        if (ehProprioPerfil) return

        onRemover?.(profissional?.id_profissional)
    }

    return (
        // overflow-y-auto + min-h-full: em tela baixa o painel rola, em vez de espremer as seções umas sobre as outras.
        // z-50: no celular a BarraLateral vira barra no topo e não pode ficar por cima do painel.
        // pb-0 no celular: quem dá o respiro de baixo é o rodapé fixo (sticky) com os botões.
        // Os ajustes internos usam sm: porque o painel tem no máximo 512px (max-w-lg) mesmo no computador.
        <aside className="editar-profissional z-50 w-full max-w-lg shrink-0 border border-areia bg-white p-4 pb-0 sm:p-5 top-0 right-0 h-dvh fixed flex flex-col overflow-y-auto">
            <form onSubmit={handleSubmit(salvarDados, (erros) => console.log('2 formulário inválido', erros))} className="flex min-h-full flex-col [&>*]:shrink-0">
                {/* Identificação do profissional e botão para fechar o painel. */}
                <header className="border-b border-areia pb-4 flex justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-lg">Editando</p>
                    <h2 className="text-xl sm:text-2xl font-semibold break-words">
                        {nomeProfissional}
                    </h2>
                </div>

                <button type="button" onClick={() => setEstaEditando(!estaEditando)}>Voltar</button>
                </header>

                {/* Foto e dados básicos editáveis. */}
                {/* Celular: foto menor e centralizada, com os campos embaixo dela. */}
                <div className="mt-5 flex flex-col sm:flex-row gap-4 sm:gap-5">
                <div className="flex h-28 w-24 self-center sm:self-auto sm:h-45 sm:w-35 shrink-0 items-center justify-center border border-areia bg-linho">
                    <img
                        src={profissional?.foto_url || FOTO_PADRAO}
                        alt={`Foto de ${nomeProfissional}`}
                        className="h-full w-full object-cover"
                    />
                </div>

                <div className="min-w-0 flex flex-col w-full gap-2 ">

                    <label htmlFor="nome" className="flex flex-col sm:flex-row gap-1 sm:gap-2 sm:justify-between sm:items-center">
                        Nome:
                        <input type="text"
                            className="border rounded-sm sm:flex-1 sm:max-w-62 p-1" id="nome"
                            {...register("nome_profissional")}
                        />
                    </label>

                    <label htmlFor="email" className="flex flex-col sm:flex-row gap-1 sm:gap-2 sm:justify-between sm:items-center">
                        Email:
                        <input type="email"
                            className="border rounded-sm sm:flex-1 sm:max-w-62 p-1" id="email"
                            {...register("email_profissional")}
                        />
                    </label>

                    <label htmlFor="cargo" className="flex flex-col sm:flex-row gap-1 sm:gap-2 sm:justify-between sm:items-center">
                        Cargo:
                        <select
                            id="cargo"
                            className="border rounded-sm sm:max-w-62 sm:flex-1 p-1"
                            {...register("cargo")}
                        >
                            <option value="" disabled>
                                Selecione um cargo
                            </option>

                            {Object.keys(todosCargos).map((cargo) => (
                                <option key={cargo} value={cargo}>
                                    {cargo}
                                </option>
                            ))}
                        </select>
                    </label>

                </div>
                </div>

                {/* Nível de acesso e descrição das permissões. */}
                <section className="mt-6 min-h-24  border-areia pt-4">

                {/* Celular: título, campo e explicação um embaixo do outro. */}
                <div className="flex flex-col sm:flex-row w-full gap-1 sm:gap-0 sm:justify-between">

                    <p className="text-xl sm:text-2xl sm:mb-2!"> Nível de acesso </p>

                    <select
                        className="border rounded-sm sm:max-w-62 sm:flex-1 p-1"
                        {...register("nivel_acesso")}
                    >
                        <option value="1"> Administrador </option>
                        <option value="2"> Gerente </option>
                        <option value="3"> Profissional </option>
                    </select>
                </div>

                <p className="mt-1 mb-4 sm:-mt-2 text-[14px]"> Determina os níveis de <span className="sm:block sm:-mt-1.5">acesso no sistema</span></p>

                <p> Alguém com o acesso de <b> {acessoSelecionado.titulo} </b> {acessoSelecionado.descricao} </p>

                </section>

                {/* Acordo financeiro: tem o próprio botão "Salvar acordo" e a própria rota.
                    key reinicia o formulário quando você troca de profissional na tabela. */}
                {profissional && (
                    <section className="mt-4 border-t border-slate-400 pt-4">
                        <AcordoFinanceiro
                            key={profissional.id_profissional}
                            profissional={profissional}
                            aoSalvar={onAcordoSalvo}
                        />
                    </section>
                )}

                {/* Status do profissional. */}
                <section className="flex flex-1 w-full items-end gap-3 border-areia pt-4 self-end ">
                <div className="w-full">

                    <p className="text-[20px]">Status</p>

                    <select
                        className="border rounded-sm max-w-62 w-full sm:w-2/5 flex-1 p-1"
                        {...register("status")}
                    >
                        <option value="true"> Ativado </option>
                        <option value="false"> Inativo </option>
                    </select>
                </div>

                </section>

                {/* Ações finais: remoção, cancelamento e salvamento. */}
                {/* Celular: o rodapé fica preso embaixo da tela (sticky), com Cancelar/Salvar em cima e Remover embaixo,
                    para não precisar rolar o painel inteiro até salvar. No computador volta a ser uma linha só. */}
                <footer className="sticky bottom-0 -mx-4 mt-4 flex flex-col-reverse gap-2 border-t border-areia bg-white px-4 py-3 sm:static sm:mx-0 sm:mt-0 sm:flex-row sm:w-full sm:items-center sm:justify-between sm:gap-3 sm:border-t-0 sm:px-0 sm:pt-4 sm:pb-0 self-end w-[calc(100%+2rem)]">
                <button
                    type="button"
                    disabled={ehProprioPerfil}
                    title={ehProprioPerfil ? "Você não pode remover o próprio perfil" : "Remover profissional"}
                    onClick={removerProfissional}
                    className="bg-vinho text-laranja p-2 rounded-lg "
                >
                    Remover profissional
                </button>
                <div className="flex gap-2 sm:gap-3">

                    <button type="button" className="flex-1 sm:flex-none rounded-lg border border-areia p-2 sm:rounded-none sm:border-0 sm:p-1 sm:hover:text-red-500" onClick={() => setEstaEditando(!estaEditando)}>Cancelar</button>
                    <button type="submit" className="flex-1 sm:flex-none rounded-lg bg-verde p-2 text-white sm:rounded-none sm:bg-transparent sm:p-1 sm:text-inherit sm:hover:text-green-500">Salvar</button>
                </div>
                </footer>
            </form>
        </aside>
    )
}
