import { Link } from 'react-router'
import './Voltar.css'

// Botão de voltar para a página inicial, no canto de cima do login e do cadastro.
// A página que usa precisa ser "relative" para ele ficar no canto dela.
export default function Voltar() {
    return (
        <Link className="voltar" to={'/'}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            >
                <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
            Voltar
        </Link>
    )
}
