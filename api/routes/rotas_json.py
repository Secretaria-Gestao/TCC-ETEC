from flask import Flask, Blueprint
from controllers.login_controller import cadastroUserCliente
from controllers.login_controller import cadastroUserGerente
from controllers.agendamento_controller import agendar, horarios_ocupados
from controllers.admin_controller import cadastrar_profissional, editar_profissional, minha_renda, relatorio_acertos, remover_profissional, agendamentos_cliente, buscar_profissional_email, buscar_Todosprofissionais, mostrarMembros, meu_perfil, agendamentos_profissional, agendamentos_salao, atualizar_status_agendamento, historico_cliente, buscar_horarios_salao, salvar_horarios_salao, definir_acordo_financeiro 
from controllers.admin_controller import cadastrar_profissional, editar_profissional, remover_profissional, agendamentos_cliente, buscar_profissional_email, buscar_Todosprofissionais, mostrarMembros, meu_perfil, agendamentos_profissional, agendamentos_salao, atualizar_status_agendamento, cancelar_agendamento_cliente, historico_cliente, buscar_horarios_salao, salvar_horarios_salao
from controllers.admin_controller import buscar_horarios_profissional, salvar_horarios_profissional
from controllers.buscar_salao import buscar_salao, buscar_servicos_fornecidos, criar_servicos_fornecidos, editar_servicos_fornecidos, deletar_servicos_fornecidos
from controllers.buscar_saloes import buscar_saloes
from controllers.buscar_servicos import buscar_servicos_agendamento
from controllers.editar_perfil import editar_email, editar_nome, editar_telefone, editar_foto, editar_salao, excluir_conta, excluir_salao
from controllers.portfolio import meu_portfolio, portfolio_do_profissional, adicionar_foto, remover_foto, mover_foto, editar_bio

rotas_json = Blueprint("rotas_json", __name__)


# Rotas de API chamadas pelo JavaScript. A regra principal fica nos controllers.
@rotas_json.route("/api/cadastro/cliente", methods=["POST"])
def validandoCliente():
    return cadastroUserCliente()

@rotas_json.route("/api/cadastro/gerente", methods=["POST"])
def validandoGerente():
    return cadastroUserGerente()

@rotas_json.route("/api/agendando", methods=["POST"])
def agendamento():
    return agendar()

@rotas_json.route("/api/cadastro/profissional", methods=["POST"])
def cadastrar_prof():
    return cadastrar_profissional()

@rotas_json.route("/api/agendamentos/cliente", methods=["GET"])
def buscar_agendamentos():
    return agendamentos_cliente()

@rotas_json.route("/api/buscar/profissionais/email", methods=["GET"])
def buscar_profEmail():
    return buscar_profissional_email()

@rotas_json.route("/api/buscar/profissionais/todos", methods=["POST"])
def buscar_Todosprof():
    return buscar_Todosprofissionais()

@rotas_json.route("/api/mostrar/membros", methods=["GET"])
def mostrar_membros():
    return mostrarMembros()

@rotas_json.route("/api/editar/profissional", methods=["POST"])
def editar_prof():
    return editar_profissional()

@rotas_json.route("/api/deletar/profissional", methods=["POST"])
def deletar_prof():
    return remover_profissional()

@rotas_json.route("/api/buscar/salao", methods=["GET"])
def buscarSalao():
    return buscar_salao()

@rotas_json.route("/api/buscar/saloes", methods=["GET", "POST"])
def buscar_todos_saloes():
    return buscar_saloes()

@rotas_json.route("/api/buscar/servicos-agendamento", methods=["POST"])
def buscar_Servicos_Agendamento():
    return buscar_servicos_agendamento()

# Rotas usadas pela página de gerenciamento de serviços. Cada função apenas
# encaminha a requisição para o controller que contém a regra de negócio.
@rotas_json.route("/api/buscar/servicos-fornecidos", methods=["GET"])
def buscar_Servicos_Fornecidos():
    return buscar_servicos_fornecidos()

@rotas_json.route("/api/criar/servico-fornecido", methods=['POST'])
def criar_Servicos_Fornecidos():
    return criar_servicos_fornecidos()

@rotas_json.route("/api/editar/servico-fornecido", methods=['POST'])
def editar_Servicos_Fornecidos():
    return editar_servicos_fornecidos()

# Rotas da tela de Configurações (perfil, segurança e aba Salão do admin).
# Quem está logado é identificado pelo token, por isso nenhuma delas recebe id na URL.
@rotas_json.route("/api/editar/email", methods=['POST'])
def editar_Email():
    return editar_email()

@rotas_json.route("/api/editar/nome", methods=['POST'])
def editar_Nome():
    return editar_nome()

@rotas_json.route("/api/editar/telefone", methods=['POST'])
def editar_Telefone():
    return editar_telefone()

@rotas_json.route("/api/editar/foto", methods=['POST'])
def editar_Foto():
    return editar_foto()

@rotas_json.route("/api/editar/salao", methods=['POST'])
def editar_Salao():
    return editar_salao()

@rotas_json.route("/api/deletar/salao", methods=['POST'])
def deletar_Salao():
    return excluir_salao()

@rotas_json.route("/api/deletar/conta", methods=['POST'])
def deletar_Conta():
    return excluir_conta()

@rotas_json.route("/api/deletar/servico-fornecido", methods=['POST'])
def deletar_Servicos_Fornecidos():
    return deletar_servicos_fornecidos()

@rotas_json.route("/api/perfil/meu-perfil", methods=["GET"])
def meu_perfil_rota():
    # Rota usada pelo profissional/admin para buscar os próprios dados pelo token.
    return meu_perfil()

@rotas_json.route("/api/agendamentos/profissional/<id_profissional>", methods=["GET"])
def buscar_agendamentos_profissional(id_profissional):
    # Rota usada pela página do profissional para carregar a própria agenda.
    return agendamentos_profissional(id_profissional)

@rotas_json.route("/api/agendamentos/salao", methods=["GET"])
def buscar_agendamentos_salao():
    # Rota usada pela página do admin para ver todos os agendamentos do salão.
    return agendamentos_salao()

@rotas_json.route("/api/agendamentos/status", methods=["POST"])
def atualizar_status():
    # Rota usada pelo profissional para atualizar o status de um agendamento.
    return atualizar_status_agendamento()

@rotas_json.route("/api/agendamentos/cancelar", methods=["POST"])
def cancelar_agendamento():
    # Rota usada pelo cliente para cancelar um agendamento dele (até 2h30 antes).
    return cancelar_agendamento_cliente()

@rotas_json.route("/api/agendamentos/cliente/<id_cliente>/historico", methods=["GET"])
def buscar_historico_cliente(id_cliente):
    # Rota usada pelo cliente para ver o histórico de agendamentos.
    return historico_cliente(id_cliente)

@rotas_json.route("/api/salao/<id_salao>/horarios", methods=["GET"])
def horarios_salao(id_salao):
    # Os nomes das funções das rotas NÃO podem ser iguais aos importados (recursão infinita)
    return buscar_horarios_salao(id_salao)

@rotas_json.route("/api/editar/salao-horarios", methods=["POST"])
def editar_horarios_salao():
    return salvar_horarios_salao()

@rotas_json.route("/api/profissional/<id_profissional>/horarios", methods=["GET"])
def horarios_profissional(id_profissional):
    # Igual à rota de horários do salão: usada pela tela de agendamento do cliente e pelas Configurações do profissional
    return buscar_horarios_profissional(id_profissional)

@rotas_json.route("/api/profissional/<id_profissional>/ocupados", methods=["GET"])
def ocupados_profissional(id_profissional):
    # Usada pela tela de agendamento do cliente: ?dia=AAAA-MM-DD devolve os horários já marcados
    return horarios_ocupados(id_profissional)

@rotas_json.route("/api/editar/profissional-horarios", methods=["POST"])
def editar_horarios_profissional():
    return salvar_horarios_profissional()

@rotas_json.route("/api/profissionais/acordo-financeiro", methods=["POST"])
def acordo_financeiro():
    # Nome diferente da função importada, para não chamar a si mesma
    return definir_acordo_financeiro()

@rotas_json.route("/api/financeiro/acertos", methods=["GET"])
def rota_acertos():
    return relatorio_acertos()

@rotas_json.route("/api/financeiro/minha-renda", methods=["GET"])
def rota_minha_renda():
    return minha_renda()


# Página "Meu portfólio" do profissional: mural de fotos e texto "Sobre mim".
@rotas_json.route("/api/portfolio/meu-portfolio", methods=["GET"])
def rota_meu_portfolio():
    return meu_portfolio()

@rotas_json.route("/api/portfolio/adicionar-foto", methods=["POST"])
def rota_adicionar_foto():
    return adicionar_foto()

@rotas_json.route("/api/portfolio/remover-foto", methods=["POST"])
def rota_remover_foto():
    return remover_foto()

@rotas_json.route("/api/portfolio/mover-foto", methods=["POST"])
def rota_mover_foto():
    return mover_foto()

@rotas_json.route("/api/portfolio/editar-bio", methods=["POST"])
def rota_editar_bio():
    return editar_bio()

# Visão do cliente: o portfólio de um profissional, só leitura.
@rotas_json.route("/api/portfolio/profissional/<id_profissional>", methods=["GET"])
def rota_portfolio_do_profissional(id_profissional):
    return portfolio_do_profissional(id_profissional)
