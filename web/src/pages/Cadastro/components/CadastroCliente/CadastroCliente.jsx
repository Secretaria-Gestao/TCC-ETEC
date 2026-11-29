import { useState } from "react"
import { useNavigate, Link } from "react-router"

import { cadastrarCliente } from "../../services/CadastroCliente.js"
import { retirarPaginaPedida } from "../../../Login/services/login.js"
import '../Formulario.css'

function CadastroCliente() {

    const navegar = useNavigate()

    const [formulario, setFormulario] = useState({
        nome: "",
        email: "",
        senha: "",
        senhaRepetida: ""
    })
    
    const [mandou, setMandou] = useState(0)

    function mudarValor(evento) {
        const nomeCampo = evento.target.name
        const valorCampo = evento.target.value

        setFormulario({
            ...formulario,
            [nomeCampo]: valorCampo
        })
    }

    async function enviarFormulario(event) {
        event.preventDefault()
        setMandou(1)

        // Não envia enquanto a senha não cumprir todos os requisitos (a lista fica vermelha no que falta)
        const senha = formulario.senha
        if (senha.length < 6 || !/[A-Z]/.test(senha) || !/[0-9]/.test(senha) || !/[^a-zA-Z0-9\s]/.test(senha)) return
        if (senha != formulario.senhaRepetida) return

        const resultado = await cadastrarCliente(formulario.nome, formulario.email, formulario.senha)

        if (resultado) {
            // Se veio de um link de agendamento (login -> cadastro), volta para ele com o salão já escolhido
            navegar(retirarPaginaPedida() ?? '/agendamento')
        }

    }

    return (
        <>
            <main className="cadastro-main w-[94vw] max-w-[820px] p-5! max-[728px]:p-5! sm:p-7! md:p-10! lg:p-14! xl:p-[60px]! md:w-[80vw]  lg:w-[70vw]  xl:w-[79vw] ">
                <form className="cadastro-form" onSubmit={enviarFormulario}>
                    <b>
                        <p id="logando"> Cadastrar-se </p>
                    </b>

                    <div className="campo">
                        <label htmlFor="userName">Nome</label>
                        <input id="userName" name="nome" placeholder="Seu nome" onChange={mudarValor} />

                        {
                            mandou > 0 && (
                                !formulario.nome && (
                                    <div className="error" id="password-required-error">
                                        Nome é obrigatório
                                    </div>
                                )
                            )
                        }
                    </div>

                    <div className="campo">
                        <label htmlFor="email">Email</label>
                        <input type="email" name="email" id="email" placeholder="seu@email.com" onChange={mudarValor} />

                        {
                            mandou > 0 && (
                                !formulario.email && (
                                    <div className="error" id="password-required-error">
                                        Email é obrigatório
                                    </div>
                                )
                            )
                        }

                        {
                            formulario.email.length > 0 && (
                                
                                !/\S+@\S+\.\S+/.test(formulario.email) && (
                                    <div className="error" id="email-invalid-error">
                                    Email é inválido
                                </div>
                                )
                            )
                        }	
                        
                    </div>

                    <div className="campo">
                        <label htmlFor="senha">Senha</label>
                        <input type="password" name="senha" id="password" placeholder="sua senha" onChange={mudarValor} />

                        {/* Mesmos requisitos do cadastro de colaborador */}
                        <div className="flex text-left! flex-col gap-0.5 w-full max-w-[500px] md:w-4/5 lg:w-7/12 xl:w-[57%]">
                            <p className="text-sm font-light"> Requisitos para senha: </p>
                            <p className={`text-sm ${formulario.senha.length >= 6 ? 'text-green-500' : 'text-red-500'}`}> 6 caracteres </p>
                            <p className={`text-sm ${/[A-Z]/.test(formulario.senha) ? 'text-green-500' : 'text-red-500'}`}> letra maiúscula </p>
                            <p className={`text-sm ${/[0-9]/.test(formulario.senha) ? 'text-green-500' : 'text-red-500'}`}> número </p>
                            <p className={`text-sm ${/[^a-zA-Z0-9\s]/.test(formulario.senha) ? 'text-green-500' : 'text-red-500'}`}> caractere especial </p>
                        </div>

                        {
                            mandou > 0 && (
                                !formulario.senha && (
                                    <div className="error" id="password-required-error">
                                        Senha é obrigatória
                                    </div>
                                )
                            )
                        }
                    </div>

                    <div className="campo">
                        <label htmlFor="senhaRepetida">Repita a senha</label>
                        <input type="password" name="senhaRepetida" id="senhaRepetida" placeholder="digite a senha de novo" onChange={mudarValor} autoComplete="new-password" />

                        {
                            (formulario.senhaRepetida || mandou > 0) && formulario.senha != formulario.senhaRepetida && (
                                <div className="error" id="password-mismatch-error">
                                    As senhas não são iguais
                                </div>
                            )
                        }
                    </div>

                    <button type="submit" className="solid" id="login-button">
                        Cadastrar-se
                    </button>

                    <Link to="/login" className="outline button-link">
                        Entrar na conta
                    </Link>

                </form>
            </main>
        </>
    )
}

export default CadastroCliente
