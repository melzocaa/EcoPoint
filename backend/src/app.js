
import { Router } from "express";

const EMAIL_RE = /^\S+@\S+\.\S+$/;

function erroSupabase(error) {
  return error?.message || "Não foi possível concluir a operação.";
}

export function criarApi({ supabase }) {
  const router = Router();
  const { auth, admin } = supabase;

  async function usuarioAutenticado(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return res.status(401).json({ erro: "Faça login para continuar." });
    try {
      const { data, error } = await auth.auth.getUser(token);
      if (error || !data?.user) return res.status(401).json({ erro: "Sessão inválida ou expirada." });
      req.user = data.user;
      next();
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  }

  async function perfilDoUsuario(userId) {
    const { data, error } = await admin.from("perfis").select("*").eq("id", userId).maybeSingle();
    if (error) throw error;
    return data;
  }

  async function listarPontos(ids) {
    if (ids && !ids.length) return [];
    let query = admin.from("pontos_coleta").select("*").eq("ativo", true).order("nome");
    if (ids) query = query.in("id", ids);
    const { data: registros, error } = await query;
    if (error) throw error;
    if (!registros?.length) return [];

    const { data: relacoes, error: relacoesError } = await admin.from("ponto_materiais")
      .select("ponto_id, material_id").in("ponto_id", registros.map(p => p.id));
    if (relacoesError) throw relacoesError;

    const materiaisPorPonto = new Map();
    for (const relacao of relacoes || []) {
      const materiais = materiaisPorPonto.get(relacao.ponto_id) || [];
      materiais.push(relacao.material_id);
      materiaisPorPonto.set(relacao.ponto_id, materiais);
    }

    return registros.map(p => ({
      id: p.id,
      nome: p.nome,
      endereco: p.endereco,
      bairro: p.bairro,
      cidade: p.cidade,
      lat: p.latitude,
      lng: p.longitude,
      dias: p.dias_semana || [],
      abre: p.hora_abertura,
      fecha: p.hora_fechamento,
      horarioDias: p.horario_dias,
      horarioCurto: p.horario_dias,
      horarioHoras: p.horario_horas,
      materiais: materiaisPorPonto.get(p.id) || [],
      foto: p.foto,
      sobre: p.sobre,
      impacto: p.impacto
    }));
  }

  router.get("/pontos", async (req, res) => {
    try {
      let registros = await listarPontos();
      const bairro = String(req.query.bairro || "").trim().toLocaleLowerCase("pt-BR");
      const material = String(req.query.material || "").trim();
      if (bairro) registros = registros.filter(p => p.bairro?.toLocaleLowerCase("pt-BR").includes(bairro));
      if (material) registros = registros.filter(p => p.materiais.includes(material));
      res.json({ pontos: registros });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  router.get("/pontos/:id/materiais", async (req, res) => {
    try {
      const ponto = (await listarPontos([req.params.id]))[0];
      if (!ponto) return res.status(404).json({ erro: "Ponto de coleta não encontrado." });
      res.json({ pontoId: ponto.id, materiais: ponto.materiais });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  router.get("/pontos/:id", async (req, res) => {
    try {
      const ponto = (await listarPontos([req.params.id]))[0];
      if (!ponto) return res.status(404).json({ erro: "Ponto de coleta não encontrado." });
      res.json({ ponto });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  router.get("/materiais", async (_req, res) => {
    try {
      const { data, error } = await admin.from("materiais").select("*").order("nome");
      if (error) throw error;
      res.json({ materiais: data || [] });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  router.get("/materiais/:id", async (req, res) => {
    try {
      const { data, error } = await admin.from("materiais").select("*").eq("id", req.params.id).maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ erro: "Material não encontrado." });
      res.json({ material: data });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  router.get("/ponto-materiais", async (req, res) => {
    try {
      let query = admin.from("ponto_materiais").select("ponto_id, material_id");
      const pontoId = String(req.query.pontoId || req.query.ponto_id || "").trim();
      if (pontoId) query = query.eq("ponto_id", pontoId);
      const { data, error } = await query;
      if (error) throw error;
      res.json({ ponto_materiais: data || [] });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  router.post("/auth/cadastro", async (req, res) => {
    try {
      const nome = String(req.body?.nome || "").trim();
      const email = String(req.body?.email || "").trim().toLowerCase();
      const senha = String(req.body?.senha || "");
      if (!nome) return res.status(400).json({ erro: "Informe seu nome." });
      if (!EMAIL_RE.test(email)) return res.status(400).json({ erro: "Informe um e-mail válido." });
      if (senha.length < 8) return res.status(400).json({ erro: "A senha precisa ter pelo menos 8 caracteres." });

      const { data, error } = await auth.auth.signUp({ email, password: senha, options: { data: { nome } } });
      if (error) return res.status(400).json({ erro: erroSupabase(error) });
      if (!data.user) return res.status(400).json({ erro: "Não foi possível criar a conta." });

      const { error: perfilError } = await admin.from("perfis").upsert({
        id: data.user.id, nome, email, notificacoes: true, localizacao: true
      });
      if (perfilError) return res.status(500).json({ erro: erroSupabase(perfilError) });

      if (!data.session) {
        return res.status(201).json({ mensagem: "Conta criada! Verifique seu e-mail para confirmar o cadastro e depois faça login." });
      }
      res.status(201).json({ token: data.session.access_token, usuario: {
        id: data.user.id, nome, email, notificacoes: true, localizacao: true,
        criadoEm: data.user.created_at
      }});
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  router.post("/auth/login", async (req, res) => {
    try {
      const email = String(req.body?.email || "").trim().toLowerCase();
      const senha = String(req.body?.senha || "");
      if (!EMAIL_RE.test(email) || !senha) return res.status(400).json({ erro: "Informe e-mail e senha." });
      const { data, error } = await auth.auth.signInWithPassword({ email, password: senha });
      if (error || !data.session) return res.status(401).json({ erro: "E-mail ou senha incorretos." });
      const { data: perfil, error: perfilError } = await admin.from("perfis").select("*").eq("id", data.user.id).maybeSingle();
      if (perfilError) return res.status(500).json({ erro: erroSupabase(perfilError) });
      const usuario = perfil || { id: data.user.id, nome: data.user.user_metadata?.nome || "", email };
      res.json({ token: data.session.access_token, usuario: { ...usuario, criadoEm: data.user.created_at } });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  const obterPerfil = async (req, res) => {
    try {
      const perfil = await perfilDoUsuario(req.user.id);
      if (!perfil) return res.status(404).json({ erro: "Perfil não encontrado." });
      res.json({ usuario: { ...perfil, criadoEm: req.user.created_at } });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  };
  router.get(["/perfil", "/perfis"], usuarioAutenticado, obterPerfil);

  const atualizarPerfil = async (req, res) => {
    try {
      const atualizacao = {};
      if (req.body?.nome !== undefined) {
        const nome = String(req.body.nome).trim();
        if (!nome) return res.status(400).json({ erro: "O nome não pode ficar vazio." });
        atualizacao.nome = nome;
      }
      if (req.body?.email !== undefined) {
        const email = String(req.body.email).trim().toLowerCase();
        if (!EMAIL_RE.test(email)) return res.status(400).json({ erro: "Informe um e-mail válido." });
        const { error } = await auth.auth.admin.updateUserById(req.user.id, { email });
        if (error) return res.status(400).json({ erro: erroSupabase(error) });
        atualizacao.email = email;
      }
      for (const campo of ["notificacoes", "localizacao"]) {
        if (req.body?.[campo] !== undefined) {
          if (typeof req.body[campo] !== "boolean") return res.status(400).json({ erro: `Valor inválido para ${campo}.` });
          atualizacao[campo] = req.body[campo];
        }
      }
      if (!Object.keys(atualizacao).length) return res.status(400).json({ erro: "Nenhum dado válido enviado." });
      const { data, error } = await admin.from("perfis").update(atualizacao).eq("id", req.user.id).select("*").single();
      if (error) return res.status(400).json({ erro: erroSupabase(error) });
      res.json({ usuario: data });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  };
  router.put(["/perfil", "/perfis"], usuarioAutenticado, atualizarPerfil);
  router.patch(["/perfil", "/perfis"], usuarioAutenticado, atualizarPerfil);

  router.get("/favoritos", usuarioAutenticado, async (req, res) => {
    try {
      const { data, error } = await admin.from("pontos_favoritos").select("*")
        .eq("usuario_id", req.user.id).order("criado_em", { ascending: false });
      if (error) throw error;
      const pontosFavoritos = await listarPontos((data || []).map(f => f.ponto_id));
      const pontoPorId = new Map(pontosFavoritos.map(p => [p.id, p]));
      res.json({ favoritos: (data || []).map(f => ({
        pontoId: f.ponto_id,
        criadoEm: f.criado_em,
        ponto: pontoPorId.get(f.ponto_id) || null
      })) });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  const adicionarFavorito = async (req, res) => {
    try {
      const ponto = (await listarPontos([req.params.pontoId]))[0];
      if (!ponto) return res.status(404).json({ erro: "Ponto de coleta não encontrado." });
      const { error } = await admin.from("pontos_favoritos").upsert({
        usuario_id: req.user.id, ponto_id: ponto.id
      }, { onConflict: "usuario_id,ponto_id", ignoreDuplicates: true });
      if (error) throw error;
      res.status(201).json({ mensagem: "Ponto adicionado aos favoritos.", pontoId: ponto.id });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  };
  router.post("/favoritos/:pontoId", usuarioAutenticado, adicionarFavorito);

  const removerFavorito = async (req, res) => {
    try {
      const { error } = await admin.from("pontos_favoritos").delete()
        .eq("usuario_id", req.user.id).eq("ponto_id", req.params.pontoId);
      if (error) throw error;
      res.status(204).end();
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  };
  router.delete("/favoritos/:pontoId", usuarioAutenticado, removerFavorito);

  router.get("/historico", usuarioAutenticado, async (req, res) => {
    try {
      const { data, error } = await admin.from("historico_descartes").select("*")
        .eq("usuario_id", req.user.id).order("criado_em", { ascending: false });
      if (error) throw error;
      res.json({ historico: (data || []).map(h => ({
        id: h.id, pontoId: h.ponto_id, materiais: h.materiais,
        pesoKg: h.peso_kg, criadoEm: h.criado_em
      })) });
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  router.post("/historico", usuarioAutenticado, async (req, res) => {
    try {
      const pontoId = String(req.body?.pontoId || "");
      const materiais = req.body?.materiais;
      const pesoKg = req.body?.pesoKg == null ? null : Number(req.body.pesoKg);
      const ponto = (await listarPontos([pontoId]))[0];
      if (!ponto) return res.status(400).json({ erro: "Ponto de coleta inválido." });
      if (!Array.isArray(materiais) || !materiais.length || materiais.some(m => typeof m !== "string" || !ponto.materiais.includes(m))) {
        return res.status(400).json({ erro: "Selecione materiais aceitos pelo ponto escolhido." });
      }
      if (pesoKg !== null && (!Number.isFinite(pesoKg) || pesoKg < 0 || pesoKg > 500)) {
        return res.status(400).json({ erro: "O peso deve estar entre 0 e 500 kg." });
      }
      const { data, error } = await admin.from("historico_descartes").insert({
        usuario_id: req.user.id, ponto_id: pontoId, materiais, peso_kg: pesoKg
      }).select("*").single();
      if (error) throw error;
      res.status(201).json({ descarte: {
        id: data.id, pontoId: data.ponto_id, materiais: data.materiais,
        pesoKg: data.peso_kg, criadoEm: data.criado_em
      }});
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  router.delete("/historico/:id", usuarioAutenticado, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ erro: "Identificador de descarte inválido." });
      const { error } = await admin.from("historico_descartes").delete()
        .eq("id", id).eq("usuario_id", req.user.id);
      if (error) throw error;
      res.status(204).end();
    } catch (e) { res.status(500).json({ erro: erroSupabase(e) }); }
  });

  return router;
}
