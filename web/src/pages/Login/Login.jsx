import './Login.css'
import FormularioLogin from "./components/FormularioLogin/FormularioLogin.jsx";
import Voltar from '../../components/Voltar/Voltar.jsx'

function Login() {
    return (
        <div className='login-page relative min-h-dvh px-3! pt-16! pb-6! sm:py-6!'>
            <Voltar />
            <FormularioLogin />
        </div>
    )
}
export default Login
