/* =========================================================
   Chat do Grupo — Supabase (Auth + Postgres + Realtime + Storage)
   ========================================================= */

const SUPABASE_URL = "https://dwpysyeihmzdbqdokklz.supabase.co";
const SUPABASE_KEY = "sb_publishable_vAR5k4aH3y-MzP8IQHOHtw_d2z2Godb";
const BUCKET = "chat-arquivos";
const DOMINIO = "@chat-testec.app";
const LIMITE_ARQUIVO = 50 * 1024 * 1024; // 50 MB
const AGRUPAR_MS = 5 * 60 * 1000;        // mensagens seguidas do mesmo autor
const TITULO = "Chat do Grupo";

// Usuários do grupo (nomes públicos; a senha fica só no Supabase)
const USUARIOS = ["Silveira", "Alex", "Dudi", "João", "Ladislau", "Samuel", "Rafael", "Michel"];

/* ---------- Elementos ---------- */
const $ = (id) => document.getElementById(id);
const telaLogin = $("tela-login");
const telaChat = $("tela-chat");
const formLogin = $("form-login");
const gradeUsuarios = $("grade-usuarios");
const loginUsuario = $("login-usuario");
const listaUsuarios = $("lista-usuarios");
const statusServidor = $("status-servidor");
const statusTexto = $("status-texto");
const loginSenha = $("login-senha");
const loginErro = $("login-erro");
const btnEntrar = $("btn-entrar");
const lateral = $("lateral");
const fundoLateral = $("fundo-lateral");
const btnMenu = $("btn-menu");
const btnFecharLateral = $("btn-fechar-lateral");
const listaMembros = $("lista-membros");
const contadorOnline = $("contador-online");
const euAvatar = $("eu-avatar");
const euNome = $("eu-nome");
const topoSub = $("topo-sub");
const btnSair = $("btn-sair");
const listaMsgs = $("mensagens");
const msgVazio = $("msg-vazio");
const btnDescer = $("btn-descer");
const descerNovas = $("descer-novas");
const overlayDrop = $("overlay-drop");
const formMsg = $("form-msg");
const inputTexto = $("input-texto");
const inputArquivo = $("input-arquivo");
const btnAnexar = $("btn-anexar");
const btnEnviar = $("btn-enviar");
const previaArquivo = $("previa-arquivo");
const previaMiniatura = $("previa-miniatura");
const previaNome = $("previa-nome");
const previaTam = $("previa-tam");
const btnRemoverArquivo = $("btn-remover-arquivo");
const toast = $("toast");

/* ---------- Erros visíveis ---------- */
function erroLogin(texto) {
  loginErro.textContent = texto;
  loginErro.hidden = false;
}

if (!window.supabase || !window.supabase.createClient) {
  erroLogin("Não foi possível carregar a biblioteca do Supabase. Verifique a internet, desative bloqueadores de anúncio e recarregue a página.");
  btnEntrar.disabled = true;
  throw new Error("supabase-js não carregou");
}

// Armazenamento à prova de falhas: se o navegador bloquear o localStorage
// (modo privado, prévia em iframe, etc.) usa a memória e o login continua funcionando.
function criarArmazenamento() {
  const memoria = new Map();
  let ls = null;
  try {
    ls = window.localStorage;
    ls.setItem("__teste", "1");
    ls.removeItem("__teste");
  } catch (_) {
    ls = null;
  }
  return {
    getItem(k) {
      try { if (ls) return ls.getItem(k); } catch (_) {}
      return memoria.has(k) ? memoria.get(k) : null;
    },
    setItem(k, v) {
      try { if (ls) return ls.setItem(k, v); } catch (_) {}
      memoria.set(k, v);
    },
    removeItem(k) {
      try { if (ls) return ls.removeItem(k); } catch (_) {}
      memoria.delete(k);
    },
  };
}

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: criarArmazenamento(),
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    // Sem navigator.locks: evita travar o login em navegadores/prévias restritos
    lock: async (_nome, _tempo, fn) => await fn(),
  },
});

/* Indicador de conexão com o servidor (aparece na tela de login) */
async function checarServidor() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/health`, {
      headers: { apikey: SUPABASE_KEY },
      signal: ctrl.signal,
    });
    statusServidor.dataset.estado = r.status < 500 ? "ok" : "falha";
    statusTexto.textContent = r.status < 500 ? "Servidor conectado" : "Servidor indisponível no momento";
  } catch (err) {
    statusServidor.dataset.estado = "falha";
    statusTexto.textContent = "Sem conexão com o servidor — confira a internet e se o site abriu por https";
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- Estado ---------- */
let usuario = null;            // { id, nome }
let perfis = [];               // [{ id, nome }]
let online = new Set();        // ids online (presence)
let usuarioEscolhido = null;   // nome escolhido no login
let arquivoPendente = null;    // File
let urlMiniatura = null;
let canal = null;
let enviando = false;
let ultimoDia = "";
let ultimaMsg = null;          // { user_id, data }
let novasAbaixo = 0;
let naoLidas = 0;
const idsRenderizados = new Set();
const urlsAssinadas = new Map(); // path -> { url, expira }

/* ---------- Utilidades ---------- */
function normalizar(nome) {
  return nome
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, "");
}

function mostrarToast(texto, ms = 3500) {
  toast.textContent = texto;
  toast.hidden = false;
  clearTimeout(mostrarToast._t);
  mostrarToast._t = setTimeout(() => (toast.hidden = true), ms);
}

function formatarTamanho(bytes) {
  if (bytes == null) return "";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1024 / 1024).toFixed(1) + " MB";
}

function nomeSeguro(nome) {
  const partes = nome.split(".");
  const ext = partes.length > 1 ? "." + partes.pop().replace(/[^a-zA-Z0-9]/g, "").slice(0, 10) : "";
  const base =
    partes
      .join(".")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .slice(0, 80) || "arquivo";
  return base + ext;
}

function iconeArquivo(tipo = "", nome = "") {
  const n = nome.toLowerCase();
  if (tipo.includes("pdf") || n.endsWith(".pdf")) return "📕";
  if (tipo.includes("zip") || /\.(zip|rar|7z|tar|gz)$/.test(n)) return "🗜️";
  if (tipo.includes("sheet") || /\.(xlsx?|csv)$/.test(n)) return "📊";
  if (tipo.includes("word") || /\.(docx?|odt|txt|rtf)$/.test(n)) return "📄";
  if (tipo.includes("presentation") || /\.(pptx?)$/.test(n)) return "📽️";
  if (tipo.startsWith("audio/")) return "🎵";
  if (tipo.startsWith("video/")) return "🎬";
  return "📎";
}

function matizDoNome(nome) {
  const i = USUARIOS.findIndex((u) => normalizar(u) === normalizar(nome));
  if (i >= 0) return (i * 47 + 12) % 360;
  let h = 0;
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

function criarAvatar(nome, extra = "") {
  const el = document.createElement("div");
  el.className = "avatar " + extra;
  const h = matizDoNome(nome);
  el.style.background = `linear-gradient(135deg, hsl(${h} 62% 50%), hsl(${(h + 30) % 360} 62% 38%))`;
  el.textContent = nome.trim().charAt(0).toUpperCase();
  el.title = nome;
  return el;
}

function pertoDoFim() {
  return listaMsgs.scrollHeight - listaMsgs.scrollTop - listaMsgs.clientHeight < 140;
}

function rolarParaFim(suave = false) {
  listaMsgs.scrollTo({ top: listaMsgs.scrollHeight, behavior: suave ? "smooth" : "auto" });
}

function atualizarBotaoDescer() {
  const longe = !pertoDoFim();
  btnDescer.hidden = !longe;
  if (!longe) {
    novasAbaixo = 0;
    descerNovas.textContent = "";
  }
}

function rotuloDia(data) {
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);
  if (data.toDateString() === hoje.toDateString()) return "Hoje";
  if (data.toDateString() === ontem.toDateString()) return "Ontem";
  return data.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" });
}

function atualizarTitulo() {
  document.title = naoLidas > 0 ? `(${naoLidas}) ${TITULO}` : TITULO;
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    naoLidas = 0;
    atualizarTitulo();
  }
});

async function urlDoArquivo(path) {
  const cache = urlsAssinadas.get(path);
  if (cache && cache.expira > Date.now() + 60_000) return cache.url;
  const { data, error } = await db.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error || !data) return null;
  urlsAssinadas.set(path, { url: data.signedUrl, expira: Date.now() + 3600 * 1000 });
  return data.signedUrl;
}

/* ---------- Login: escolha de usuário ---------- */
function montarGradeUsuarios() {
  gradeUsuarios.innerHTML = "";
  USUARIOS.forEach((nome) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip-usuario";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", "false");
    b.dataset.nome = nome;
    b.append(criarAvatar(nome), Object.assign(document.createElement("span"), { textContent: nome }));
    b.addEventListener("click", () => escolherUsuario(nome));
    gradeUsuarios.appendChild(b);
  });
}

// Acha o usuário da lista a partir do que foi digitado (ignora acento e maiúscula)
function acharUsuario(texto) {
  const n = normalizar(texto || "");
  if (!n) return null;
  return USUARIOS.find((u) => normalizar(u) === n) || null;
}

function marcarChips(nome) {
  gradeUsuarios.querySelectorAll(".chip-usuario").forEach((b) =>
    b.setAttribute("aria-checked", String(b.dataset.nome === nome))
  );
}

function escolherUsuario(nome) {
  usuarioEscolhido = nome;
  loginUsuario.value = nome;
  loginErro.hidden = true;
  marcarChips(nome);
  loginSenha.focus();
}

loginUsuario.addEventListener("input", () => {
  usuarioEscolhido = acharUsuario(loginUsuario.value);
  marcarChips(usuarioEscolhido);
});
loginUsuario.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    loginSenha.focus();
  }
});

formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginErro.hidden = true;

  usuarioEscolhido = acharUsuario(loginUsuario.value);
  if (!loginUsuario.value.trim()) return erroLogin("Digite seu usuário ou toque no seu nome.");
  if (!usuarioEscolhido) return erroLogin(`Usuário não encontrado. Use um destes: ${USUARIOS.join(", ")}.`);
  if (!loginSenha.value) return erroLogin("Digite a senha.");

  btnEntrar.disabled = true;
  btnEntrar.textContent = "Entrando…";

  try {
    const email = normalizar(usuarioEscolhido) + DOMINIO;
    const limite = new Promise((_, rejeitar) =>
      setTimeout(() => rejeitar(new Error("tempo esgotado")), 20000)
    );
    const { error } = await Promise.race([
      db.auth.signInWithPassword({ email, password: loginSenha.value }),
      limite,
    ]);
    if (error) {
      console.error("Erro de login:", error);
      erroLogin(/invalid login/i.test(error.message) ? "Senha incorreta." : `Não foi possível entrar: ${error.message}`);
      return;
    }
    loginSenha.value = "";
    await iniciarChat();
  } catch (err) {
    console.error(err);
    const msg = String(err.message || err);
    erroLogin(
      /failed to fetch|network|load failed|tempo esgotado/i.test(msg)
        ? "Sem resposta do servidor. Confira a internet, desative bloqueadores e recarregue a página."
        : `Erro inesperado: ${msg}`
    );
  } finally {
    btnEntrar.disabled = false;
    btnEntrar.textContent = "Entrar";
  }
});

/* ---------- Sair ---------- */
btnSair.addEventListener("click", async () => {
  await db.auth.signOut();
  encerrarChat();
});

function encerrarChat() {
  if (canal) {
    db.removeChannel(canal);
    canal = null;
  }
  usuario = null;
  perfis = [];
  online = new Set();
  arquivoPendente = null;
  idsRenderizados.clear();
  urlsAssinadas.clear();
  ultimoDia = "";
  ultimaMsg = null;
  novasAbaixo = 0;
  naoLidas = 0;
  atualizarTitulo();
  listaMsgs.querySelectorAll(".linha, .dia").forEach((el) => el.remove());
  msgVazio.hidden = false;
  atualizarPrevia();
  fecharLateral();
  telaChat.hidden = true;
  telaLogin.hidden = false;
}

/* ---------- Início do chat ---------- */
async function iniciarChat() {
  const { data: sessao } = await db.auth.getSession();
  const user = sessao?.session?.user;
  if (!user) return encerrarChat();

  const { data, error } = await db.from("chat_perfis").select("id, nome").order("nome");
  if (error) {
    console.error(error);
    erroLogin(`Erro ao carregar o grupo: ${error.message}`);
    return;
  }
  perfis = data;
  const eu = perfis.find((p) => p.id === user.id);
  if (!eu) {
    erroLogin("Este usuário não faz parte do grupo.");
    await db.auth.signOut();
    return encerrarChat();
  }

  usuario = { id: user.id, nome: eu.nome };
  euNome.textContent = eu.nome;
  euAvatar.replaceChildren(criarAvatar(eu.nome));
  renderizarMembros();

  telaLogin.hidden = true;
  telaChat.hidden = false;

  await carregarMensagens();
  assinarCanal();
  inputTexto.focus();
}

async function carregarMensagens() {
  const { data, error } = await db
    .from("chat_mensagens")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    console.error(error);
    mostrarToast("Erro ao carregar mensagens.");
    return;
  }
  listaMsgs.querySelectorAll(".linha, .dia").forEach((el) => el.remove());
  idsRenderizados.clear();
  ultimoDia = "";
  ultimaMsg = null;
  data.reverse().forEach((m) => renderizarMensagem(m));
  rolarParaFim();
  atualizarBotaoDescer();
}

/* ---------- Realtime + presença ---------- */
function assinarCanal() {
  if (canal) db.removeChannel(canal);

  canal = db
    .channel("chat-grupo", { config: { presence: { key: usuario.id } } })
    .on("presence", { event: "sync" }, () => {
      online = new Set(Object.keys(canal.presenceState()));
      renderizarMembros();
    })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_mensagens" }, (payload) => {
      const m = payload.new;
      const minha = m.user_id === usuario?.id;
      const manter = pertoDoFim() || minha;
      const jaExistia = idsRenderizados.has(m.id);
      renderizarMensagem(m);
      if (jaExistia) return;
      if (manter) {
        rolarParaFim(true);
      } else {
        novasAbaixo++;
        descerNovas.textContent = String(novasAbaixo);
        btnDescer.hidden = false;
      }
      if (!minha && document.hidden) {
        naoLidas++;
        atualizarTitulo();
      }
    })
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "chat_mensagens" }, (payload) => {
      const el = listaMsgs.querySelector(`[data-id="${payload.old.id}"]`);
      if (el) el.remove();
      idsRenderizados.delete(payload.old.id);
    })
    .subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await canal.track({ nome: usuario.nome, em: new Date().toISOString() });
      }
    });
}

function renderizarMembros() {
  const ordenados = [...perfis].sort((a, b) => {
    const oa = online.has(a.id) || a.id === usuario?.id;
    const ob = online.has(b.id) || b.id === usuario?.id;
    if (oa !== ob) return oa ? -1 : 1;
    return a.nome.localeCompare(b.nome, "pt-BR");
  });

  listaMembros.replaceChildren();
  let qtdOnline = 0;

  ordenados.forEach((p) => {
    const estaOnline = online.has(p.id) || p.id === usuario?.id;
    if (estaOnline) qtdOnline++;

    const li = document.createElement("li");
    li.className = "membro " + (estaOnline ? "online" : "offline");

    const av = criarAvatar(p.nome);
    const ponto = document.createElement("span");
    ponto.className = "pontinho";
    av.appendChild(ponto);

    const info = document.createElement("div");
    info.className = "membro-info";
    const nome = document.createElement("span");
    nome.className = "nome";
    nome.textContent = p.nome + (p.id === usuario?.id ? " (você)" : "");
    const status = document.createElement("span");
    status.className = "status";
    status.textContent = estaOnline ? "online" : "offline";
    info.append(nome, status);

    li.append(av, info);
    listaMembros.appendChild(li);
  });

  contadorOnline.textContent = `· ${qtdOnline} online`;
  topoSub.textContent = `${perfis.length} membros · ${qtdOnline} online`;
}

/* ---------- Renderização das mensagens ---------- */
function linkificar(container, texto) {
  const re = /(https?:\/\/[^\s<]+)/g;
  let ultimo = 0;
  let m;
  while ((m = re.exec(texto)) !== null) {
    if (m.index > ultimo) container.append(texto.slice(ultimo, m.index));
    let url = m[0];
    let resto = "";
    const fim = url.match(/[.,;:!?)\]]+$/);
    if (fim) {
      resto = fim[0];
      url = url.slice(0, -resto.length);
    }
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = url;
    container.appendChild(a);
    if (resto) container.append(resto);
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) container.append(texto.slice(ultimo));
}

function renderizarMensagem(m) {
  if (idsRenderizados.has(m.id)) return;
  idsRenderizados.add(m.id);
  msgVazio.hidden = true;

  const data = new Date(m.created_at);
  const chaveDia = data.toDateString();
  if (chaveDia !== ultimoDia) {
    ultimoDia = chaveDia;
    ultimaMsg = null;
    const sep = document.createElement("div");
    sep.className = "dia";
    sep.textContent = rotuloDia(data);
    listaMsgs.appendChild(sep);
  }

  const minha = m.user_id === usuario?.id;
  const continuacao =
    ultimaMsg && ultimaMsg.user_id === m.user_id && data - ultimaMsg.data < AGRUPAR_MS;
  ultimaMsg = { user_id: m.user_id, data };

  const linha = document.createElement("div");
  linha.className = "linha" + (minha ? " minha" : "") + (continuacao ? " continuacao" : "");
  linha.dataset.id = m.id;

  if (!minha) {
    if (continuacao) {
      const esp = document.createElement("div");
      esp.className = "avatar-espaco";
      linha.appendChild(esp);
    } else {
      linha.appendChild(criarAvatar(m.autor));
    }
  }

  const bolha = document.createElement("div");
  bolha.className = "bolha";

  if (!minha && !continuacao) {
    const autor = document.createElement("div");
    autor.className = "autor";
    autor.textContent = m.autor;
    autor.style.color = `hsl(${matizDoNome(m.autor)} 75% 70%)`;
    bolha.appendChild(autor);
  }

  if (m.arquivo_path) {
    const blocoAnexo = document.createElement("div");
    bolha.appendChild(blocoAnexo);
    montarAnexo(blocoAnexo, m);
  }

  if (m.conteudo) {
    const texto = document.createElement("div");
    texto.className = "texto";
    linkificar(texto, m.conteudo);
    bolha.appendChild(texto);
  }

  const meta = document.createElement("div");
  meta.className = "meta";
  const hora = document.createElement("span");
  hora.textContent = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  meta.appendChild(hora);

  if (minha) {
    const apagar = document.createElement("button");
    apagar.type = "button";
    apagar.className = "apagar";
    apagar.textContent = "apagar";
    apagar.addEventListener("click", () => apagarMensagem(m));
    meta.appendChild(apagar);
  }
  bolha.appendChild(meta);

  linha.appendChild(bolha);
  listaMsgs.appendChild(linha);
}

async function montarAnexo(bloco, m) {
  const tipo = m.arquivo_tipo || "";
  const rolar = pertoDoFim();
  const url = await urlDoArquivo(m.arquivo_path);

  if (!url) {
    bloco.textContent = "⚠️ Arquivo indisponível";
    return;
  }

  if (tipo.startsWith("image/")) {
    const img = document.createElement("img");
    img.className = "anexo-img";
    img.alt = m.arquivo_nome || "imagem";
    img.addEventListener("load", () => rolar && rolarParaFim());
    img.addEventListener("click", () => abrirImagem(url));
    img.src = url;
    bloco.appendChild(img);
  } else if (tipo.startsWith("video/")) {
    const v = document.createElement("video");
    v.className = "anexo-video";
    v.controls = true;
    v.preload = "metadata";
    v.addEventListener("loadedmetadata", () => rolar && rolarParaFim());
    v.src = url;
    bloco.appendChild(v);
  } else if (tipo.startsWith("audio/")) {
    const a = document.createElement("audio");
    a.className = "anexo-audio";
    a.controls = true;
    a.src = url;
    bloco.appendChild(a);
  } else {
    const link = document.createElement("a");
    link.className = "anexo-arquivo";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.download = m.arquivo_nome || "arquivo";

    const icone = document.createElement("span");
    icone.className = "icone";
    icone.textContent = iconeArquivo(tipo, m.arquivo_nome || "");

    const info = document.createElement("span");
    const nome = document.createElement("div");
    nome.className = "nome";
    nome.textContent = m.arquivo_nome || "arquivo";
    const tam = document.createElement("div");
    tam.className = "tam";
    tam.textContent = formatarTamanho(m.arquivo_tamanho);
    info.append(nome, tam);

    link.append(icone, info);
    bloco.appendChild(link);
    if (rolar) rolarParaFim();
  }
}

function abrirImagem(url) {
  const fundo = document.createElement("div");
  fundo.className = "visualizador";
  const img = document.createElement("img");
  img.src = url;
  fundo.appendChild(img);

  const fechar = () => {
    fundo.remove();
    document.removeEventListener("keydown", aoTeclar);
  };
  const aoTeclar = (e) => e.key === "Escape" && fechar();
  fundo.addEventListener("click", fechar);
  document.addEventListener("keydown", aoTeclar);
  document.body.appendChild(fundo);
}

async function apagarMensagem(m) {
  if (!confirm("Apagar esta mensagem?")) return;
  const { error } = await db.from("chat_mensagens").delete().eq("id", m.id);
  if (error) return mostrarToast("Não foi possível apagar.");
  if (m.arquivo_path) await db.storage.from(BUCKET).remove([m.arquivo_path]);
  const el = listaMsgs.querySelector(`[data-id="${m.id}"]`);
  if (el) el.remove();
  idsRenderizados.delete(m.id);
}

/* ---------- Rolagem ---------- */
listaMsgs.addEventListener("scroll", atualizarBotaoDescer);
btnDescer.addEventListener("click", () => {
  rolarParaFim(true);
  novasAbaixo = 0;
  descerNovas.textContent = "";
});

/* ---------- Menu lateral (mobile) ---------- */
function abrirLateral() {
  lateral.classList.add("aberta");
  fundoLateral.hidden = false;
}
function fecharLateral() {
  lateral.classList.remove("aberta");
  fundoLateral.hidden = true;
}
btnMenu.addEventListener("click", abrirLateral);
btnFecharLateral.addEventListener("click", fecharLateral);
fundoLateral.addEventListener("click", fecharLateral);

/* ---------- Anexos ---------- */
function atualizarPrevia() {
  if (urlMiniatura) {
    URL.revokeObjectURL(urlMiniatura);
    urlMiniatura = null;
  }
  previaMiniatura.replaceChildren();

  if (!arquivoPendente) {
    previaArquivo.hidden = true;
    return;
  }

  if (arquivoPendente.type.startsWith("image/")) {
    urlMiniatura = URL.createObjectURL(arquivoPendente);
    const img = document.createElement("img");
    img.src = urlMiniatura;
    img.alt = "";
    previaMiniatura.appendChild(img);
  } else {
    previaMiniatura.textContent = iconeArquivo(arquivoPendente.type, arquivoPendente.name);
  }
  previaNome.textContent = arquivoPendente.name;
  previaTam.textContent = formatarTamanho(arquivoPendente.size);
  previaArquivo.hidden = false;
}

function definirArquivo(arquivo) {
  if (!arquivo) return;
  if (arquivo.size > LIMITE_ARQUIVO) {
    mostrarToast("Arquivo maior que 50 MB.");
    return;
  }
  arquivoPendente = arquivo;
  atualizarPrevia();
  inputTexto.focus();
}

btnAnexar.addEventListener("click", () => inputArquivo.click());
inputArquivo.addEventListener("change", () => {
  definirArquivo(inputArquivo.files[0]);
  inputArquivo.value = "";
});
btnRemoverArquivo.addEventListener("click", () => {
  arquivoPendente = null;
  atualizarPrevia();
});

// Colar imagem (Ctrl+V)
inputTexto.addEventListener("paste", (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.kind === "file");
  if (item) {
    e.preventDefault();
    definirArquivo(item.getAsFile());
  }
});

// Arrastar e soltar em qualquer lugar da tela do chat
let contadorDrag = 0;
telaChat.addEventListener("dragenter", (e) => {
  if (!e.dataTransfer?.types?.includes("Files")) return;
  e.preventDefault();
  contadorDrag++;
  overlayDrop.hidden = false;
});
telaChat.addEventListener("dragover", (e) => {
  if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
});
telaChat.addEventListener("dragleave", () => {
  contadorDrag = Math.max(0, contadorDrag - 1);
  if (contadorDrag === 0) overlayDrop.hidden = true;
});
telaChat.addEventListener("drop", (e) => {
  if (!e.dataTransfer?.files?.length) return;
  e.preventDefault();
  contadorDrag = 0;
  overlayDrop.hidden = true;
  definirArquivo(e.dataTransfer.files[0]);
});

/* ---------- Digitação ---------- */
inputTexto.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    formMsg.requestSubmit();
  }
});
inputTexto.addEventListener("input", () => {
  inputTexto.style.height = "auto";
  inputTexto.style.height = Math.min(inputTexto.scrollHeight, 140) + "px";
});

/* ---------- Envio ---------- */
formMsg.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (enviando || !usuario) return;

  const texto = inputTexto.value.trim();
  if (!texto && !arquivoPendente) return;

  enviando = true;
  btnEnviar.disabled = true;
  const registro = { conteudo: texto || null };

  try {
    if (arquivoPendente) {
      mostrarToast("Enviando arquivo…", 60000);
      const caminho = `${usuario.id}/${Date.now()}_${nomeSeguro(arquivoPendente.name)}`;
      const { error: upErr } = await db.storage.from(BUCKET).upload(caminho, arquivoPendente, {
        contentType: arquivoPendente.type || "application/octet-stream",
        upsert: false,
      });
      if (upErr) throw upErr;

      registro.arquivo_path = caminho;
      registro.arquivo_nome = arquivoPendente.name;
      registro.arquivo_tipo = arquivoPendente.type || "application/octet-stream";
      registro.arquivo_tamanho = arquivoPendente.size;
    }

    const { data, error } = await db.from("chat_mensagens").insert(registro).select().single();
    if (error) {
      if (registro.arquivo_path) await db.storage.from(BUCKET).remove([registro.arquivo_path]);
      throw error;
    }

    inputTexto.value = "";
    inputTexto.style.height = "auto";
    arquivoPendente = null;
    atualizarPrevia();
    toast.hidden = true;

    renderizarMensagem(data); // mostra na hora; o realtime depois é ignorado por id
    rolarParaFim(true);
  } catch (err) {
    console.error(err);
    mostrarToast(`Não foi possível enviar: ${err.message || err}`, 5000);
  } finally {
    enviando = false;
    btnEnviar.disabled = false;
    inputTexto.focus();
  }
});

/* ---------- Sessão ---------- */
db.auth.onAuthStateChange((evento) => {
  if (evento === "SIGNED_OUT" && usuario) encerrarChat();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharLateral();
});

(async function init() {
  montarGradeUsuarios();
  USUARIOS.forEach((nome) => {
    const o = document.createElement("option");
    o.value = nome;
    listaUsuarios.appendChild(o);
  });
  checarServidor();
  try {
    const { data } = await db.auth.getSession();
    if (data?.session) await iniciarChat();
  } catch (err) {
    console.error(err);
  }
})();
