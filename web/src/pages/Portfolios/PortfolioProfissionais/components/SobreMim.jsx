import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { salvarBio } from "../../services/portfolio.js"

// Texto "Sobre mim" (coluna bio da tabela profissionais), que o cliente vai ver no perfil do profissional.
function SobreMim({ bioAtual }) {
    const queryClient = useQueryClient()
    const [bio, setBio] = useState(bioAtual ?? "")
    const [salvando, setSalvando] = useState(false)

    const mudou = bio.trim() !== (bioAtual ?? "").trim()

    async function salvar() {
        setSalvando(true)
        const deuCerto = await salvarBio(bio)
        setSalvando(false)

        // A bio vem junto do perfil, então o cache do perfil precisa ser atualizado
        if (deuCerto) queryClient.invalidateQueries({ queryKey: ["perfil"] })
    }

    return (
        <div className="portfolio-painel">
            <label htmlFor="portfolio-bio" className="portfolio-nota block">Texto que o cliente vê no seu perfil</label>

            <textarea
                id="portfolio-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={300}
                placeholder="Conte em poucas linhas no que você é especialista"
            />

            <div className="flex items-center gap-3 mt-2.5">
                <button type="button" className="portfolio-botao solid" onClick={salvar} disabled={salvando || !mudou}>
                    {salvando ? "Salvando..." : "Salvar"}
                </button>
                <span className="portfolio-nota m-0! ml-auto!">{bio.length}/300</span>
            </div>
        </div>
    )
}

export default SobreMim
