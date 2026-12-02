export default function HeaderAbas({ abaAtual, setAbaAtual, setConfigAberto, perfil }) {
    return (
        // As abas e o X ficam em blocos separados: só as abas rolam para o lado (no celular as 4 abas do admin não
        // cabem), e o X fica sempre visível. Cada bloco tem a própria linha de baixo; o items-stretch deixa os dois
        // com a mesma altura, então as linhas se juntam numa só.
        // shrink-0: sem ele, a área de conteúdo (h-full) espreme o cabeçalho e o overflow-y-hidden corta a
        // borda laranja de baixo da aba ativa.
        <div className="relative shrink-0 flex items-stretch md:text-[18px]">

            {/* [scrollbar-width:none]: se as abas não couberem (celular bem estreito) elas rolam com o dedo, mas sem
                mostrar a barra de rolagem, que ficaria por cima da linha laranja da aba ativa. */}
            <div className="flex flex-1 min-w-0 gap-3 md:gap-[1.5rem] items-end border-b border-black/90 overflow-x-auto overflow-y-hidden [scrollbar-width:none]">

                {/* shrink-0 nas abas: elas não se espremem, quem cede é a rolagem */}
                <button type="button"
                    className={`shrink-0 border-b ${abaAtual == "perfil" ? "border-laranja border-b-2" : "border-transparent"} -mb-px px-1 pb-2`}
                    onClick={() => setAbaAtual("perfil")}
                >
                    Perfil
                </button>

                <button type="button"
                    className={`shrink-0 border-b ${abaAtual == "seguranca" ? "border-laranja border-b-2" : "border-transparent"} -mb-px px-1 pb-2`}
                    onClick={() => setAbaAtual("seguranca")}

                >
                    Segurança
                </button>

                {/* Cliente não tem horário de trabalho: para ele a aba mostrava a tela de Segurança */}
                {perfil != "cliente" && (
                    <button type="button"
                        className={`shrink-0 border-b ${abaAtual == "horariosProfissional" ? "border-laranja border-b-2" : "border-transparent"} -mb-px px-1 pb-2`}
                        onClick={() => setAbaAtual("horariosProfissional")}
                    >
                        Horários
                    </button>
                )}

                {perfil == "admin" && (
                    <button type="button"
                        className={`shrink-0 border-b ${abaAtual == "salao" ? "border-laranja border-b-2" : "border-transparent"} -mb-px px-1 pb-2`}
                        onClick={() => setAbaAtual("salao")}
                    >
                        Salão
                    </button>
                )}
            </div>

            <div className="shrink-0 flex items-center pl-3 border-b border-black/90">
                <button
                    type="button"
                    aria-label="Fechar configurações"
                    className="text-laranja text-3xl"
                    onClick={() => setConfigAberto(false)}
                >
                    X
                </button>
            </div>

        </div>
    )
}
