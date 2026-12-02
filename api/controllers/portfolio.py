import time
from uuid import UUID
from flask import request, jsonify

from database import supabase_admin
from controllers.autenticacao import autenticar

# Funções da página "Meu portfólio". Todas descobrem o profissional pelo token e só mexem nos dados dele:
# o id do profissional nunca vem do corpo da requisição, porque o supabase_admin ignora as regras de acesso (RLS).

LIMITE_FOTOS = 8
TIPOS_ACEITOS = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
TAMANHO_MAXIMO = 8 * 1024 * 1024  # 8 MB, o mesmo limite das fotos de perfil
TAMANHO_TITULO = 40
TAMANHO_BIO = 300


def usuario_logado():
    # Devolve (id_usuario, None) ou (None, resposta de erro) para a rota devolver direto.
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if not token:
        return None, (jsonify({"sucesso": False, "erro": "Token ausente"}), 401)

    id_usuario = autenticar(token)
    if not id_usuario:
        return None, (jsonify({"sucesso": False, "erro": "Token inválido"}), 401)

    return id_usuario, None


def profissional_logado():
    # Igual ao usuario_logado, mas só deixa passar um profissional ativo.
    id_usuario, erro = usuario_logado()
    if erro:
        return None, erro

    # Só profissional ativo tem portfólio (cliente ou profissional removido não passa daqui).
    resultado = (
        supabase_admin.table("profissionais")
        .select("id_profissional")
        .eq("id_profissional", id_usuario)
        .eq("removido", False)
        .execute()
    )
    if not resultado.data:
        return None, (jsonify({"sucesso": False, "erro": "Só profissionais têm portfólio"}), 403)

    return id_usuario, None


def servicos_do_profissional(id_profissional):
    # Serviços que o profissional atende, sem os que o salão removeu.
    resultado = (
        supabase_admin.table("profissionais_servicos")
        .select("id_servico, servicos(nome_servico, removido)")
        .eq("id_profissional", id_profissional)
        .execute()
    )
    servicos = [
        {"id_servico": linha["id_servico"], "nome_servico": linha["servicos"]["nome_servico"]}
        for linha in resultado.data
        if linha.get("servicos") and not linha["servicos"].get("removido")
    ]
    return sorted(servicos, key=lambda s: s["nome_servico"])


def fotos_do_profissional(id_profissional):
    # "servicos(nome_servico)" traz o nome do serviço pela chave estrangeira id_servico (pode vir vazio).
    resultado = (
        supabase_admin.table("portfolio_profissional")
        .select("id, url_imagem, titulo, ordem, criado_em, id_servico, servicos(nome_servico)")
        .eq("id_profissional", id_profissional)
        .order("ordem")
        .order("id")
        .execute()
    )
    return resultado.data


def caminho_no_bucket(url_imagem):
    # A URL pública termina em ".../object/public/portfolio/<pasta>/<arquivo>"; o Storage quer só "<pasta>/<arquivo>".
    return url_imagem.split("/object/public/portfolio/")[-1].split("?")[0]


def meu_portfolio():
    id_profissional, erro = profissional_logado()
    if erro:
        return erro

    try:
        return jsonify({
            "sucesso": True,
            "servicos": servicos_do_profissional(id_profissional),
            "fotos": fotos_do_profissional(id_profissional),
            "limite": LIMITE_FOTOS,
        })

    except Exception as erro:
        print("Erro ao buscar o portfólio:", erro)
        return jsonify({"sucesso": False, "erro": "Não foi possível carregar o portfólio"}), 500


def portfolio_do_profissional(id_profissional):
    # Visão do cliente: qualquer usuário logado lê o portfólio de um profissional ativo.
    # Só sai o que é público (nome, cargo, foto, bio, salão, serviços e mural), nunca e-mail, telefone ou comissão.
    _, erro = usuario_logado()
    if erro:
        return erro

    # O id vem da URL: se não for um uuid, o Supabase daria erro 500 em vez de "não encontrado".
    try:
        UUID(id_profissional)
    except ValueError:
        return jsonify({"sucesso": False, "erro": "Profissional não encontrado"}), 404

    try:
        resultado = (
            supabase_admin.table("profissionais")
            .select("nome_profissional, cargo, foto_url, bio, saloes!salao_associado(nome_salao)")
            .eq("id_profissional", id_profissional)
            .eq("removido", False)
            .execute()
        )
        if not resultado.data:
            return jsonify({"sucesso": False, "erro": "Profissional não encontrado"}), 404

        return jsonify({
            "sucesso": True,
            "profissional": resultado.data[0],
            "servicos": servicos_do_profissional(id_profissional),
            "fotos": fotos_do_profissional(id_profissional),
        })

    except Exception as erro:
        print("Erro ao buscar o portfólio do profissional:", erro)
        return jsonify({"sucesso": False, "erro": "Não foi possível carregar o portfólio"}), 500


def adicionar_foto():
    id_profissional, erro = profissional_logado()
    if erro:
        return erro

    arquivo = request.files.get("foto")
    titulo = str(request.form.get("titulo") or "").strip()
    id_servico = request.form.get("id_servico") or None

    if not arquivo:
        return jsonify({"sucesso": False, "erro": "Arquivo não enviado"}), 400

    if arquivo.mimetype not in TIPOS_ACEITOS:
        return jsonify({"sucesso": False, "erro": "Envie uma foto em JPG, PNG ou WEBP"}), 400

    if not titulo or len(titulo) > TAMANHO_TITULO:
        return jsonify({"sucesso": False, "erro": f"O título precisa ter de 1 a {TAMANHO_TITULO} letras"}), 400

    foto = arquivo.read()
    if len(foto) > TAMANHO_MAXIMO:
        return jsonify({"sucesso": False, "erro": "A foto passa de 8 MB"}), 400

    try:
        # O serviço é opcional, mas se vier precisa ser um dos que o profissional atende.
        if id_servico is not None:
            try:
                id_servico = int(id_servico)
            except ValueError:
                return jsonify({"sucesso": False, "erro": "Serviço inválido"}), 400

            if id_servico not in [s["id_servico"] for s in servicos_do_profissional(id_profissional)]:
                return jsonify({"sucesso": False, "erro": "Você não atende esse serviço"}), 400

        fotos = fotos_do_profissional(id_profissional)
        if len(fotos) >= LIMITE_FOTOS:
            return jsonify({"sucesso": False, "erro": f"O mural já tem {LIMITE_FOTOS} fotos. Remova uma para adicionar outra"}), 400

        # A foto nova entra no fim do mural.
        ordem = max([f["ordem"] for f in fotos], default=0) + 1

        # Uma pasta por profissional e o horário no nome, para duas fotos nunca terem o mesmo caminho.
        caminho = f"{id_profissional}/{int(time.time() * 1000)}.{TIPOS_ACEITOS[arquivo.mimetype]}"
        bucket = supabase_admin.storage.from_("portfolio")
        bucket.upload(caminho, foto, {"content-type": arquivo.mimetype})
        url_imagem = bucket.get_public_url(caminho)

        try:
            resultado = supabase_admin.table("portfolio_profissional").insert({
                "id_profissional": id_profissional,
                "url_imagem": url_imagem,
                "titulo": titulo,
                "id_servico": id_servico,
                "ordem": ordem,
            }).execute()

        except Exception:
            # Se o banco recusar, o arquivo não pode ficar sobrando no bucket.
            bucket.remove([caminho])
            raise

        return jsonify({"sucesso": True, "foto": resultado.data[0]})

    except Exception as erro:
        print("Erro ao adicionar foto ao portfólio:", erro)
        return jsonify({"sucesso": False, "erro": "Tente novamente"}), 500


def remover_foto():
    id_profissional, erro = profissional_logado()
    if erro:
        return erro

    info = request.get_json(silent=True) or {}
    id_foto = info.get("id")
    if not isinstance(id_foto, int):
        return jsonify({"sucesso": False, "erro": "Foto inválida"}), 400

    try:
        # As duas condições garantem que o profissional só apaga as próprias fotos.
        resultado = (
            supabase_admin.table("portfolio_profissional")
            .delete()
            .eq("id", id_foto)
            .eq("id_profissional", id_profissional)
            .execute()
        )
        if not resultado.data:
            return jsonify({"sucesso": False, "erro": "Foto não encontrada"}), 404

        # O arquivo só sai do bucket depois que o banco não aponta mais para ele; se falhar, só sobra o arquivo.
        try:
            supabase_admin.storage.from_("portfolio").remove([caminho_no_bucket(resultado.data[0]["url_imagem"])])
        except Exception as erro:
            print("Erro ao apagar o arquivo do portfólio:", erro)

        return jsonify({"sucesso": True})

    except Exception as erro:
        print("Erro ao remover foto do portfólio:", erro)
        return jsonify({"sucesso": False, "erro": "Tente novamente"}), 500


def mover_foto():
    id_profissional, erro = profissional_logado()
    if erro:
        return erro

    info = request.get_json(silent=True) or {}
    id_foto = info.get("id")
    direcao = info.get("direcao")
    if not isinstance(id_foto, int) or direcao not in (-1, 1):
        return jsonify({"sucesso": False, "erro": "Movimento inválido"}), 400

    try:
        fotos = fotos_do_profissional(id_profissional)
        ids = [f["id"] for f in fotos]

        if id_foto not in ids:
            return jsonify({"sucesso": False, "erro": "Foto não encontrada"}), 404

        i = ids.index(id_foto)
        j = i + direcao
        if j < 0 or j >= len(ids):
            return jsonify({"sucesso": False, "erro": "A foto já está na ponta do mural"}), 400

        # Troca as duas vizinhas de lugar e renumera o mural de 1 em diante, gravando só o que mudou.
        ids[i], ids[j] = ids[j], ids[i]
        ordem_atual = {f["id"]: f["ordem"] for f in fotos}
        for posicao, id_atual in enumerate(ids, start=1):
            if ordem_atual[id_atual] != posicao:
                (
                    supabase_admin.table("portfolio_profissional")
                    .update({"ordem": posicao})
                    .eq("id", id_atual)
                    .eq("id_profissional", id_profissional)
                    .execute()
                )

        return jsonify({"sucesso": True})

    except Exception as erro:
        print("Erro ao reordenar o portfólio:", erro)
        return jsonify({"sucesso": False, "erro": "Tente novamente"}), 500


def editar_bio():
    id_profissional, erro = profissional_logado()
    if erro:
        return erro

    info = request.get_json(silent=True) or {}
    bio = str(info.get("bio") or "").strip()
    if len(bio) > TAMANHO_BIO:
        return jsonify({"sucesso": False, "erro": f"O texto pode ter até {TAMANHO_BIO} letras"}), 400

    try:
        # Texto vazio vira null: o perfil volta a não ter "Sobre mim".
        (
            supabase_admin.table("profissionais")
            .update({"bio": bio or None})
            .eq("id_profissional", id_profissional)
            .execute()
        )
        return jsonify({"sucesso": True})

    except Exception as erro:
        print("Erro ao editar a bio:", erro)
        return jsonify({"sucesso": False, "erro": "Tente novamente"}), 500
