import { useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

import Polaroid from "../../components/Polaroid.jsx"
import FotoAmpliada from "../../components/FotoAmpliada.jsx"
import ModalNovaFoto from "./ModalNovaFoto.jsx"
import { moverFoto, removerFoto } from "../../services/portfolio.js"
import { useNotificacaoStore } from "@/Notificacao"

const IconeSeta = ({ para }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={para === "antes" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
)

// Mural de polaroids do profissional: ampliar, adicionar, reordenar e remover fotos.
function Mural({ fotos, servicos, limite }) {
    const queryClient = useQueryClient()
    const inputArquivo = useRef(null)

    const [fotoAmpliada, setFotoAmpliada] = useState(null)
    const [novaFoto, setNovaFoto] = useState(null) // { arquivo, url } enquanto o modal de nova foto está aberto
    const [idRevelando, setIdRevelando] = useState(null)
    const [ocupado, setOcupado] = useState(false)

    const cheio = fotos.length >= limite

    function escolherArquivo(evento) {
        const arquivo = evento.target.files?.[0]
        evento.target.value = "" // permite escolher o mesmo arquivo de novo depois de cancelar
        if (!arquivo) return

        if (arquivo.size > 8 * 1024 * 1024) {
            useNotificacaoStore.getState().mostrarNotificacao({ titulo: "Foto muito grande", texto: "Escolha uma foto de até 8 MB" })
            return
        }

        setNovaFoto({ arquivo, url: URL.createObjectURL(arquivo) })
    }

    function fecharNovaFoto() {
        URL.revokeObjectURL(novaFoto.url)
        setNovaFoto(null)
    }

    function fotoSalva(idNovo) {
        fecharNovaFoto()
        setIdRevelando(idNovo)
        queryClient.invalidateQueries({ queryKey: ["portfolio"] })
    }

    // Mover e remover esperam a API e depois recarregam o mural; os botões ficam travados no meio tempo
    async function alterar(acao) {
        setOcupado(true)
        if (await acao()) await queryClient.invalidateQueries({ queryKey: ["portfolio"] })
        setOcupado(false)
    }

    function abrirComTeclado(evento, foto) {
        if (evento.target === evento.currentTarget && (evento.key === "Enter" || evento.key === " ")) {
            evento.preventDefault()
            setFotoAmpliada(foto)
        }
    }

    return (
        <>
            <div className="portfolio-mural">
                {fotos.map((foto, i) => (
                    <Polaroid
                        key={foto.id}
                        foto={foto}
                        revelando={foto.id === idRevelando}
                        tabIndex={0}
                        aria-label={`Abrir foto: ${foto.titulo}`}
                        onClick={() => setFotoAmpliada(foto)}
                        onKeyDown={(evento) => abrirComTeclado(evento, foto)}
                    >
                        <div className="polaroid-controles" onClick={(evento) => evento.stopPropagation()}>
                            <button type="button" title="Mover para antes" aria-label="Mover para antes"
                                disabled={ocupado || i === 0} onClick={() => alterar(() => moverFoto(foto.id, -1))}>
                                <IconeSeta para="antes" />
                            </button>
                            <button type="button" title="Mover para depois" aria-label="Mover para depois"
                                disabled={ocupado || i === fotos.length - 1} onClick={() => alterar(() => moverFoto(foto.id, 1))}>
                                <IconeSeta para="depois" />
                            </button>
                            <button type="button" title="Remover foto" aria-label="Remover foto" className="polaroid-remover"
                                disabled={ocupado} onClick={() => alterar(() => removerFoto(foto.id))}>
                                ✕
                            </button>
                        </div>
                    </Polaroid>
                ))}

                <button type="button" className="portfolio-adicionar" disabled={cheio} onClick={() => inputArquivo.current.click()}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                        <circle cx="12" cy="13" r="3.5" />
                    </svg>
                    {cheio ? "Limite atingido" : "Adicionar foto"}
                    <small>{cheio ? "remova uma para trocar" : "câmera ou galeria do celular"}</small>
                </button>
            </div>

            <input ref={inputArquivo} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={escolherArquivo} />

            <p className="portfolio-nota mt-4!">
                {fotos.length === 0
                    ? "Seu mural ainda está vazio. Adicione fotos dos seus trabalhos para os clientes conhecerem o seu estilo."
                    : cheio
                        ? `Limite de ${limite} fotos atingido. Remova uma para revelar outra.`
                        : "Toque numa polaroid para ampliar. Use as setas para reordenar ou ✕ para remover."}
            </p>

            {fotoAmpliada && <FotoAmpliada foto={fotoAmpliada} aoFechar={() => setFotoAmpliada(null)} />}

            {novaFoto && (
                <ModalNovaFoto
                    arquivo={novaFoto.arquivo}
                    urlPrevia={novaFoto.url}
                    servicos={servicos}
                    aoFechar={fecharNovaFoto}
                    aoSalvar={fotoSalva}
                />
            )}
        </>
    )
}

export default Mural
