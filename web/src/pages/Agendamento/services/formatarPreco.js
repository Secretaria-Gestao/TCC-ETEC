// 50 -> "R$ 50,00"
export function formatarPreco(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
