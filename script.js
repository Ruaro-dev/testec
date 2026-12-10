/* =========================================================
   Chat do Grupo — Supabase (Auth + Postgres + Realtime + Storage)
   Grupo, conversas privadas, perfil (foto e nome) e figurinhas
   ========================================================= */

const SUPABASE_URL = "https://dwpysyeihmzdbqdokklz.supabase.co";
const SUPABASE_KEY = "sb_publishable_vAR5k4aH3y-MzP8IQHOHtw_d2z2Godb";
const BUCKET = "chat-arquivos";
const DOMINIO = "@chat-testec.app";
const LIMITE_ARQUIVO = 50 * 1024 * 1024; // 50 MB
const LIMITE_IMAGEM = 10 * 1024 * 1024;  // 10 MB (foto de perfil e figurinha)
const AGRUPAR_MS = 5 * 60 * 1000;
const TITULO = "Chat do Grupo";

// Logins do grupo (a senha fica só no Supabase)
const USUARIOS = ["Silveira", "Alex", "Dudi", "João", "Ladislau", "Samuel", "Rafael", "Michel"];

// Figurinhas prontas
const PACOTE = [
  { k: "kkk", e: "😂", t: "KKKKK", a: "#ffb703", b: "#fb8500" },
  { k: "boa", e: "👏", t: "BOA!", a: "#34d399", b: "#059669" },
  { k: "top", e: "🔥", t: "TOP", a: "#fb7185", b: "#e11d48" },
  { k: "oxe", e: "😳", t: "ÔXE", a: "#f472b6", b: "#be185d" },
  { k: "saifora", e: "🙅", t: "SAI FORA", a: "#94a3b8", b: "#475569" },
  { k: "fome", e: "🍕", t: "FOME", a: "#fbbf24", b: "#d97706" },
  { k: "sono", e: "😴", t: "SONO", a: "#818cf8", b: "#4338ca" },
  { k: "calma", e: "🧘", t: "CALMA", a: "#2dd4bf", b: "#0f766e" },
  { k: "vamo", e: "🚀", t: "VAMO!", a: "#a78bfa", b: "#6d28d9" },
  { k: "fechado", e: "🤝", t: "FECHADO", a: "#60a5fa", b: "#1d4ed8" },
  { k: "amo", e: "😍", t: "AMO", a: "#f9a8d4", b: "#db2777" },
  { k: "snif", e: "😭", t: "SNIF", a: "#7dd3fc", b: "#0369a1" },
  { k: "raiva", e: "😡", t: "RAIVA", a: "#f87171", b: "#b91c1c" },
  { k: "parabens", e: "🎉", t: "PARABÉNS", a: "#c084fc", b: "#9333ea" },
  { k: "gol", e: "⚽", t: "GOOOL", a: "#4ade80", b: "#15803d" },
  { k: "bora", e: "🍻", t: "BORA?", a: "#fcd34d", b: "#b45309" },
];

const EMOJIS = [
  "😀", "😂", "🤣", "😍", "😘", "😎", "🤔", "😅", "😭", "😡",
  "🥳", "😴", "🤯", "🙄", "😬", "🤗", "👍", "👎", "👏", "🙌",
  "🙏", "💪", "🤝", "✌️", "👀", "🔥", "❤️", "💔", "🎉", "⭐",
  "💯", "✅", "❌", "🍕", "🍺", "⚽", "🚀", "💩", "👻", "🤡",
];

/* ---------- Elementos ---------- */
const $ = (id) => document.getElementById(id);
const telaLogin = $("tela-login");
const telaChat = $("tela-chat");
const formLogin = $("form-login");
const gradeUsuarios = $("grade-usuarios");
const loginUsuario = $("login-usuario");
const listaUsuarios = $("lista-usuarios");
const loginSenha = $("login-senha");
const loginErro = $("login-erro");
const btnEntrar = $("btn-entrar");
const statusServidor = $("status-servidor");
const statusTexto = $("status-texto");
const lateral = $("lateral");
const fundoLateral = $("fundo-lateral");
const btnMenu = $("btn-menu");
const btnFecharLateral = $("btn-fechar-lateral");
const listaGrupo = $("lista-grupo");
const listaMembros = $("lista-membros");
const contadorOnline = $("contador-online");
const btnPerfil = $("btn-perfil");
const euAvatar = $("eu-avatar");
const euNome = $("eu-nome");
const btnSair = $("btn-sair");
const topoAvatar = $("topo-avatar");
const topoTitulo = $("topo-titulo");
const topoSub = $("topo-sub");
const listaMsgs = $("mensagens");
const msgVazio = $("msg-vazio");
const vazioTitulo = $("vazio-titulo");
const vazioTexto = $("vazio-texto");
const btnDescer = $("btn-descer");
const descerNovas = $("descer-novas");
const overlayDrop = $("overlay-drop");
const previaArquivo = $("previa-arquivo");
const previaMiniatura = $("previa-miniatura");
const previaNome = $("previa-nome");
const previaTam = $("previa-tam");
const btnRemoverArquivo = $("btn-remover-arquivo");
const painelFig = $("painel-fig");
const figFechar = $("fig-fechar");
const figGrade = $("fig-grade");
const figArquivo = $("fig-arquivo");
const formMsg = $("form-msg");
const inputArquivo = $("input-arquivo");
const btnAnexar = $("btn-anexar");
const btnFigurinha = $("btn-figurinha");
const inputTexto = $("input-texto");
const btnEnviar = $("btn-enviar");
const modalPerfil = $("modal-perfil");
const btnNomeGrupo = $("btn-nome-grupo");
const modalGrupo = $("modal-grupo");
const grupoNomeInput = $("grupo-nome");
const grupoErro = $("grupo-erro");
const grupoCancelar = $("grupo-cancelar");
const grupoSalvar = $("grupo-salvar");
const perfilFotoBtn = $("perfil-foto-btn");
const perfilAvatar = $("perfil-avatar");
const perfilArquivo = $("perfil-arquivo");
const perfilRemoverFoto = $("perfil-remover-foto");
const perfilNome = $("perfil-nome");
const perfilLogin = $("perfil-login");
const perfilErro = $("perfil-erro");
const perfilCancelar = $("perfil-cancelar");
const perfilSalvar = $("perfil-salvar");
const perfilSenhaToggle = $("perfil-senha-toggle");
const perfilSenhaArea = $("perfil-senha-area");
const perfilSenhaAtual = $("perfil-senha-atual");
const perfilSenhaNova = $("perfil-senha-nova");
const perfilSenhaConf = $("perfil-senha-conf");
const perfilTitulo = $("perfil-titulo");
const btnSenha = $("btn-senha");
const btnEnquete = $("btn-enquete");
const modalEnquete = $("modal-enquete");
const enqPergunta = $("enq-pergunta");
const enqOpcoes = $("enq-opcoes");
const enqAdd = $("enq-add");
const enqMultipla = $("enq-multipla");
const enqPrazo = $("enq-prazo");
const enqErro = $("enq-erro");
const enqCancelar = $("enq-cancelar");
const enqCriar = $("enq-criar");
const toast = $("toast");
const btnTela = $("btn-tela");
const btnTruco = $("btn-truco");
const faixaTruco = $("faixa-truco");
const faixaTrucoTexto = $("faixa-truco-texto");
const btnTrucoVoltar = $("btn-truco-voltar");
const modalTrucoSalas = $("modal-truco-salas");
const trucoCriarBtn = $("truco-criar");
const trucoListaSalas = $("truco-lista-salas");
const trucoSalasVazio = $("truco-salas-vazio");
const trucoSalasFechar = $("truco-salas-fechar");
const trucoMesaEl = $("truco-mesa");
const trucoPlacarA = $("truco-placar-a");
const trucoPlacarB = $("truco-placar-b");
const trucoSairBtn = $("truco-sair");
const trucoEspera = $("truco-espera");
const trucoContagem = $("truco-contagem");
const trucoEsperaNomes = $("truco-espera-nomes");
const trucoComecarBtn = $("truco-comecar");
const trucoTabuleiro = $("truco-tabuleiro");
const trucoJogTopo = $("truco-jog-topo");
const trucoJogEsq = $("truco-jog-esq");
const trucoJogDir = $("truco-jog-dir");
const trucoJogEu = $("truco-jog-eu");
const trucoCartaVira = $("truco-carta-vira");
const trucoMesaCartas = $("truco-mesa-cartas");
const trucoAviso = $("truco-aviso");
const trucoMinhasCartasEl = $("truco-minhas-cartas");
const trucoAcoes = $("truco-acoes");
const trucoFim = $("truco-fim");
const trucoFimTexto = $("truco-fim-texto");
const trucoFimFechar = $("truco-fim-fechar");
const faixaTela = $("faixa-tela");
const faixaTexto = $("faixa-texto");
const btnAssistir = $("btn-assistir");
const painelTela = $("painel-tela");
const telaTitulo = $("tela-titulo");
const telaInfo = $("tela-info");
const telaCheia = $("tela-cheia");
const telaFechar = $("tela-fechar");
const telaVideo = $("tela-video");
const telaEspera = $("tela-espera");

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

// Armazenamento à prova de falhas (modo privado, iframe, etc.)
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

const armazenamento = criarArmazenamento();

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: armazenamento,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    lock: async (_nome, _tempo, fn) => await fn(),
  },
});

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
let usuario = null;             // { id, nome, login }
let perfis = [];                // [{ id, nome, foto_path }]
let nomeGrupo = "Grupo";        // vem da tabela chat_config (id = 1)
const perfilPorId = new Map();
let online = new Set();
let conversa = "grupo";         // "grupo" ou id do outro usuário
let mensagens = [];             // da conversa aberta
let naoLidas = {};              // conversa -> quantidade
let lidoEm = {};                // conversa -> ISO
let rascunhos = {};             // conversa -> texto
let cargaId = 0;
let usuarioEscolhido = null;
let arquivoPendente = null;
let urlMiniatura = null;
let canal = null;
let enviando = false;
let ultimoDia = "";
let ultimaMsg = null;
let novasAbaixo = 0;
let abaFig = "pacote";
let figurinhas = [];            // [{ id, user_id, path }]
let figCarregadas = false;
let perfilFotoBlob = null;
let perfilFotoPreview = null;
let perfilRemover = false;
const idsRenderizados = new Set();
const enquetes = new Map(); // id -> { id, user_id, pergunta, opcoes, multipla, encerrada, encerra_em }
const votos = new Map();    // id -> [{ user_id, opcao }]
const urlsAssinadas = new Map(); // path -> { url, expira }

/* ---------- Utilidades ---------- */
function normalizar(nome) {
  return nome.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "");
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
    partes.join(".").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 80) ||
    "arquivo";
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

function estaOnline(id) {
  return id === usuario?.id || online.has(id);
}

function nomeDe(id, reserva = "?") {
  return perfilPorId.get(id)?.nome || reserva;
}

function totalNaoLidas() {
  return Object.values(naoLidas).reduce((a, b) => a + b, 0);
}

function atualizarTitulo() {
  const n = totalNaoLidas();
  document.title = n > 0 ? `(${n}) ${TITULO}` : TITULO;
}

/* ---------- Links assinados (bucket privado) ---------- */
function urlValida(path) {
  const c = urlsAssinadas.get(path);
  return c && c.expira > Date.now() + 60_000 ? c.url : null;
}

async function urlDoArquivo(path) {
  const cache = urlValida(path);
  if (cache) return cache;
  const { data, error } = await db.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error || !data) return null;
  urlsAssinadas.set(path, { url: data.signedUrl, expira: Date.now() + 3600 * 1000 });
  return data.signedUrl;
}

async function preAssinar(paths) {
  const faltam = [...new Set(paths.filter((p) => p && !urlValida(p)))];
  if (!faltam.length) return;
  const { data } = await db.storage.from(BUCKET).createSignedUrls(faltam, 3600);
  (data || []).forEach((d) => {
    if (d.signedUrl && d.path) urlsAssinadas.set(d.path, { url: d.signedUrl, expira: Date.now() + 3600 * 1000 });
  });
}

/* ---------- Avatares (com foto) ---------- */
function criarAvatar(nome, extra = "", fotoPath = null) {
  const el = document.createElement("div");
  el.className = "avatar " + extra;
  const h = matizDoNome(nome);
  el.style.background = `linear-gradient(135deg, hsl(${h} 62% 50%), hsl(${(h + 30) % 360} 62% 38%))`;
  el.title = nome;
  const ini = document.createElement("span");
  ini.className = "ini";
  ini.textContent = (nome.trim().charAt(0) || "?").toUpperCase();
  el.appendChild(ini);
  if (fotoPath) colocarFoto(el, fotoPath);
  return el;
}

async function colocarFoto(el, path) {
  const url = await urlDoArquivo(path);
  if (!url) return;
  const img = new Image();
  img.alt = "";
  img.className = "avatar-img";
  img.addEventListener("load", () => el.appendChild(img));
  img.src = url;
}

function avatarDe(id, extra = "") {
  const p = perfilPorId.get(id);
  return criarAvatar(p?.nome || "?", extra, p?.foto_path || null);
}

/* ---------- Login ---------- */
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
    const limite = new Promise((_, rejeitar) => setTimeout(() => rejeitar(new Error("tempo esgotado")), 20000));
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

btnSair.addEventListener("click", async () => {
  await db.auth.signOut();
  encerrarChat();
});

function encerrarChat() {
  limparTelaTudo();
  limparTrucoTudo();
  if (canal) {
    db.removeChannel(canal);
    canal = null;
  }
  usuario = null;
  perfis = [];
  perfilPorId.clear();
  online = new Set();
  conversa = "grupo";
  mensagens = [];
  naoLidas = {};
  lidoEm = {};
  rascunhos = {};
  figurinhas = [];
  figCarregadas = false;
  arquivoPendente = null;
  idsRenderizados.clear();
  enquetes.clear();
  votos.clear();
  urlsAssinadas.clear();
  ultimoDia = "";
  ultimaMsg = null;
  novasAbaixo = 0;
  atualizarTitulo();
  listaMsgs.querySelectorAll(".linha, .dia").forEach((el) => el.remove());
  msgVazio.hidden = false;
  inputTexto.value = "";
  atualizarPrevia();
  fecharPainelFig();
  fecharPerfil();
  fecharEnquete();
  fecharLateral();
  telaChat.hidden = true;
  telaLogin.hidden = false;
}

/* ---------- Início do chat ---------- */
async function carregarPerfis() {
  const { data, error } = await db.from("chat_perfis").select("id, nome, foto_path").order("nome");
  if (error) throw error;
  perfis = data;
  perfilPorId.clear();
  perfis.forEach((p) => perfilPorId.set(p.id, p));
  await preAssinar(perfis.map((p) => p.foto_path));
}

async function carregarNomeGrupo() {
  const { data, error } = await db.from("chat_config").select("nome").eq("id", 1).maybeSingle();
  if (error) return console.error(error);
  if (data?.nome) nomeGrupo = data.nome;
}

function aplicarNomeGrupo(novo) {
  if (!novo || novo === nomeGrupo) return false;
  nomeGrupo = novo;
  renderizarLateral();
  atualizarCabecalho();
  return true;
}

function abrirNomeGrupo() {
  grupoNomeInput.value = nomeGrupo;
  grupoErro.hidden = true;
  grupoSalvar.disabled = false;
  modalGrupo.hidden = false;
  grupoNomeInput.focus();
  grupoNomeInput.select();
}

function fecharNomeGrupo() {
  modalGrupo.hidden = true;
}

async function salvarNomeGrupo() {
  const novo = grupoNomeInput.value.trim().replace(/\s+/g, " ");
  if (!novo) {
    grupoErro.textContent = "Digite um nome para o grupo.";
    grupoErro.hidden = false;
    return;
  }
  if (novo === nomeGrupo) return fecharNomeGrupo();

  grupoSalvar.disabled = true;
  const { error } = await db
    .from("chat_config")
    .update({ nome: novo, updated_at: new Date().toISOString() })
    .eq("id", 1);
  grupoSalvar.disabled = false;

  if (error) {
    console.error(error);
    grupoErro.textContent = `Não foi possível salvar: ${error.message}`;
    grupoErro.hidden = false;
    return;
  }
  aplicarNomeGrupo(novo);
  fecharNomeGrupo();
  mostrarToast("Nome do grupo alterado.");
}

async function iniciarChat() {
  const { data: sessao } = await db.auth.getSession();
  const user = sessao?.session?.user;
  if (!user) return encerrarChat();

  try {
    await Promise.all([carregarPerfis(), carregarNomeGrupo()]);
  } catch (error) {
    console.error(error);
    erroLogin(`Erro ao carregar o grupo: ${error.message}`);
    return;
  }

  const eu = perfilPorId.get(user.id);
  if (!eu) {
    erroLogin("Este usuário não faz parte do grupo.");
    await db.auth.signOut();
    return encerrarChat();
  }

  usuario = { id: user.id, nome: eu.nome, login: (user.email || "").split("@")[0] };
  conversa = "grupo";
  rascunhos = {};

  try { lidoEm = JSON.parse(armazenamento.getItem(`chat-lido-${usuario.id}`) || "{}") || {}; } catch (_) { lidoEm = {}; }
  const agora = new Date().toISOString();
  ["grupo", ...perfis.filter((p) => p.id !== usuario.id).map((p) => p.id)].forEach((k) => {
    if (!lidoEm[k]) lidoEm[k] = agora;
  });
  salvarLidos();
  await calcularNaoLidas();

  telaLogin.hidden = true;
  telaChat.hidden = false;

  atualizarMinhaCaixa();
  renderizarLateral();
  atualizarCabecalho();
  await carregarMensagens();
  assinarCanal();
  await carregarTruco();
  assinarTrucoGlobal();
  marcarLida("grupo");
  inputTexto.focus();
}

function atualizarMinhaCaixa() {
  euNome.textContent = usuario.nome;
  euAvatar.replaceChildren(avatarDe(usuario.id));
}

/* ---------- Conversas e não lidas ---------- */
function chaveDaMensagem(m) {
  if (!m.destinatario_id) return "grupo";
  return m.user_id === usuario.id ? m.destinatario_id : m.user_id;
}

function salvarLidos() {
  if (usuario) armazenamento.setItem(`chat-lido-${usuario.id}`, JSON.stringify(lidoEm));
}

async function calcularNaoLidas() {
  naoLidas = {};
  const { data } = await db
    .from("chat_mensagens")
    .select("user_id, destinatario_id, created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  (data || []).forEach((m) => {
    if (m.user_id === usuario.id) return;
    const c = chaveDaMensagem(m);
    const lido = lidoEm[c];
    if (lido && new Date(m.created_at) > new Date(lido)) naoLidas[c] = (naoLidas[c] || 0) + 1;
  });
  atualizarTitulo();
}

function marcarLida(chave) {
  naoLidas[chave] = 0;
  lidoEm[chave] = new Date().toISOString();
  salvarLidos();
  renderizarLateral();
  atualizarTitulo();
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && usuario) marcarLida(conversa);
});

async function abrirConversa(chave) {
  fecharLateral();
  if (chave === conversa) return;

  rascunhos[conversa] = inputTexto.value;
  conversa = chave;
  arquivoPendente = null;
  atualizarPrevia();
  fecharPainelFig();
  inputTexto.value = rascunhos[chave] || "";
  ajustarAltura();

  marcarLida(chave);
  atualizarCabecalho();
  await carregarMensagens();
  if (window.matchMedia("(min-width: 821px)").matches) inputTexto.focus();
}

/* ---------- Lateral e cabeçalho ---------- */
function iconeGrupo() {
  const s = document.createElement("span");
  s.className = "icone-grupo";
  s.innerHTML =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 5 18.5V20"/><circle cx="11" cy="8" r="3.5"/><path d="M19 20v-1.2a3 3 0 0 0-2-2.8M16 4.6a3.5 3.5 0 0 1 0 6.8"/></svg>';
  return s;
}

function criarItem({ ativa, avatar, nome, status, ligado, badge, aoClicar }) {
  const li = document.createElement("li");
  li.className = "membro" + (ativa ? " ativa" : "") + (ligado === true ? " online" : ligado === false ? " offline" : "");
  li.tabIndex = 0;
  li.setAttribute("role", "button");

  const info = document.createElement("div");
  info.className = "membro-info";
  const n = document.createElement("span");
  n.className = "nome";
  n.textContent = nome;
  const s = document.createElement("span");
  s.className = "status";
  s.textContent = status;
  info.append(n, s);

  li.append(avatar, info);
  if (badge > 0) {
    const b = document.createElement("span");
    b.className = "badge";
    b.textContent = badge > 99 ? "99+" : String(badge);
    li.appendChild(b);
  }
  li.addEventListener("click", aoClicar);
  li.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      aoClicar();
    }
  });
  return li;
}

function renderizarLateral() {
  if (!usuario) return;
  const qtdOnline = perfis.filter((p) => estaOnline(p.id)).length;

  listaGrupo.replaceChildren(
    criarItem({
      ativa: conversa === "grupo",
      avatar: iconeGrupo(),
      nome: nomeGrupo,
      status: `${perfis.length} membros · ${qtdOnline} online`,
      ligado: null,
      badge: naoLidas.grupo || 0,
      aoClicar: () => abrirConversa("grupo"),
    })
  );

  const outros = perfis
    .filter((p) => p.id !== usuario.id)
    .sort((a, b) => {
      const oa = estaOnline(a.id), ob = estaOnline(b.id);
      if (oa !== ob) return oa ? -1 : 1;
      return a.nome.localeCompare(b.nome, "pt-BR");
    });

  listaMembros.replaceChildren(
    ...outros.map((p) => {
      const on = estaOnline(p.id);
      const av = avatarDe(p.id);
      const ponto = document.createElement("span");
      ponto.className = "pontinho";
      av.appendChild(ponto);
      return criarItem({
        ativa: conversa === p.id,
        avatar: av,
        nome: p.nome,
        status: on ? "online" : "offline",
        ligado: on,
        badge: naoLidas[p.id] || 0,
        aoClicar: () => abrirConversa(p.id),
      });
    })
  );

  contadorOnline.textContent = `· ${Math.max(qtdOnline - 1, 0)} online`;
}

function atualizarCabecalho() {
  if (!usuario) return;
  btnEnquete.hidden = conversa !== "grupo"; // enquete só existe no grupo
  btnTela.hidden = !suportaTela || (conversa !== "grupo" && !meuStream);
  btnTruco.hidden = conversa !== "grupo";
  btnNomeGrupo.hidden = conversa !== "grupo";
  topoAvatar.replaceChildren();
  const qtdOnline = perfis.filter((p) => estaOnline(p.id)).length;

  if (conversa === "grupo") {
    topoAvatar.appendChild(iconeGrupo());
    topoTitulo.textContent = nomeGrupo;
    topoSub.textContent = `${perfis.length} membros · ${qtdOnline} online`;
    inputTexto.placeholder = "Escreva uma mensagem…";
    vazioTitulo.textContent = "Nenhuma mensagem ainda";
    vazioTexto.textContent = "Seja o primeiro a dizer olá!";
  } else {
    const p = perfilPorId.get(conversa);
    const nome = p?.nome || "?";
    topoAvatar.appendChild(avatarDe(conversa));
    topoTitulo.textContent = nome;
    topoSub.replaceChildren();
    const tag = document.createElement("span");
    tag.className = "privada";
    tag.textContent = "Conversa privada";
    topoSub.append(tag, ` · ${estaOnline(conversa) ? "online" : "offline"}`);
    inputTexto.placeholder = `Mensagem para ${nome}…`;
    vazioTitulo.textContent = `Nenhuma mensagem com ${nome}`;
    vazioTexto.textContent = "Só vocês dois veem esta conversa.";
  }
}

/* ---------- Mensagens ---------- */
async function carregarMensagens() {
  const id = ++cargaId;
  let q = db.from("chat_mensagens").select("*").order("created_at", { ascending: false }).limit(200);
  if (conversa === "grupo") {
    q = q.is("destinatario_id", null);
  } else {
    q = q.or(
      `and(user_id.eq.${usuario.id},destinatario_id.eq.${conversa}),and(user_id.eq.${conversa},destinatario_id.eq.${usuario.id})`
    );
  }
  const { data, error } = await q;
  if (id !== cargaId) return; // o usuário já trocou de conversa
  if (error) {
    console.error(error);
    mostrarToast("Erro ao carregar mensagens.");
    return;
  }
  const idsEnquete = data.map((m) => m.enquete_id).filter(Boolean);
  if (idsEnquete.length) {
    await carregarEnquetes(idsEnquete);
    if (id !== cargaId) return;
  }
  mensagens = data.reverse();
  renderizarTudo();
  rolarParaFim();
  atualizarBotaoDescer();
}

function renderizarTudo() {
  listaMsgs.querySelectorAll(".linha, .dia").forEach((el) => el.remove());
  idsRenderizados.clear();
  ultimoDia = "";
  ultimaMsg = null;
  msgVazio.hidden = mensagens.length > 0;
  mensagens.forEach((m) => renderizarMensagem(m));
}

function adicionarMensagem(m) {
  if (idsRenderizados.has(m.id)) return false;
  mensagens.push(m);
  renderizarMensagem(m);
  return true;
}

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

function criarPre(p, mini = false) {
  const d = document.createElement("div");
  d.className = "fig-pre" + (mini ? " mini" : "");
  d.style.background = `linear-gradient(135deg, ${p.a}, ${p.b})`;
  const e = document.createElement("span");
  e.className = "e";
  e.textContent = p.e;
  const t = document.createElement("span");
  t.className = "t";
  t.textContent = p.t;
  d.append(e, t);
  return d;
}

function montarFigurinha(bloco, valor, rolar) {
  const i = valor.indexOf(":");
  const tipo = i >= 0 ? valor.slice(0, i) : "";
  const dado = i >= 0 ? valor.slice(i + 1) : "";

  if (tipo === "emoji") {
    const d = document.createElement("div");
    d.className = "fig-emoji";
    d.textContent = dado;
    bloco.appendChild(d);
  } else if (tipo === "pre") {
    const p = PACOTE.find((x) => x.k === dado);
    if (p) bloco.appendChild(criarPre(p));
  } else if (tipo === "img" && dado.startsWith("figurinhas/")) {
    const img = document.createElement("img");
    img.className = "fig-img";
    img.alt = "figurinha";
    img.addEventListener("load", () => rolar && rolarParaFim());
    bloco.appendChild(img);
    urlDoArquivo(dado).then((u) => u && (img.src = u));
  }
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
  const noGrupo = conversa === "grupo";
  const continuacao = ultimaMsg && ultimaMsg.user_id === m.user_id && data - ultimaMsg.data < AGRUPAR_MS;
  ultimaMsg = { user_id: m.user_id, data };

  const linha = document.createElement("div");
  linha.className = "linha" + (minha ? " minha" : "") + (continuacao ? " continuacao" : "");
  linha.dataset.id = m.id;

  if (!minha && noGrupo) {
    if (continuacao) {
      const esp = document.createElement("div");
      esp.className = "avatar-espaco";
      linha.appendChild(esp);
    } else {
      linha.appendChild(avatarDe(m.user_id));
    }
  }

  const bolha = document.createElement("div");
  bolha.className = "bolha" + (m.figurinha ? " figurinha" : "") + (m.enquete_id ? " enquete" : "");

  if (!minha && noGrupo && !continuacao) {
    const nome = nomeDe(m.user_id, m.autor);
    const autor = document.createElement("div");
    autor.className = "autor";
    autor.textContent = nome;
    autor.style.color = `hsl(${matizDoNome(nome)} 75% 70%)`;
    bolha.appendChild(autor);
  }

  const rolar = pertoDoFim();

  if (m.figurinha) {
    const bloco = document.createElement("div");
    bolha.appendChild(bloco);
    montarFigurinha(bloco, m.figurinha, rolar);
  }

  if (m.enquete_id) {
    const card = document.createElement("div");
    card.className = "enq-card";
    card.dataset.enquete = String(m.enquete_id);
    bolha.appendChild(card);
    desenharEnquete(card);
  }

  if (m.arquivo_path) {
    const blocoAnexo = document.createElement("div");
    bolha.appendChild(blocoAnexo);
    montarAnexo(blocoAnexo, m);
  }

  if (m.conteudo && !m.enquete_id) {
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
  removerMensagemLocal(m.id);
}

function removerMensagemLocal(id) {
  const el = listaMsgs.querySelector(`[data-id="${id}"]`);
  if (el) el.remove();
  idsRenderizados.delete(id);
  mensagens = mensagens.filter((x) => x.id !== id);
  if (!mensagens.length) msgVazio.hidden = false;
}

/* ---------- Enquetes: leitura, desenho e voto ---------- */
const votando = new Set();

async function carregarEnquetes(ids) {
  const lista = [...new Set((ids || []).filter((i) => i != null))];
  if (!lista.length) return;
  const [e, v] = await Promise.all([
    db.from("chat_enquetes").select("*").in("id", lista),
    db.from("chat_votos").select("enquete_id, user_id, opcao").in("enquete_id", lista),
  ]);
  if (e.error || v.error) {
    console.error(e.error || v.error);
    return;
  }
  e.data.forEach((x) => {
    enquetes.set(x.id, x);
    votos.set(x.id, []);
  });
  v.data.forEach((x) => {
    if (votos.has(x.enquete_id)) votos.get(x.enquete_id).push({ user_id: x.user_id, opcao: x.opcao });
  });
}

function enqAberta(e) {
  return !e.encerrada && !(e.encerra_em && new Date(e.encerra_em) <= new Date());
}

function rotuloPrazo(e) {
  if (e.encerrada) return "Encerrada";
  if (!e.encerra_em) return "Sem prazo";
  const ms = new Date(e.encerra_em) - Date.now();
  if (ms <= 0) return "Encerrada";
  const min = Math.ceil(ms / 60000);
  if (min < 60) return `Encerra em ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `Encerra em ${h} h`;
  return `Encerra em ${Math.round(h / 24)} dias`;
}

function desenharEnquete(card) {
  const id = Number(card.dataset.enquete);
  const e = enquetes.get(id);
  card.replaceChildren();
  if (!e || !usuario) {
    card.textContent = "⚠️ Enquete indisponível";
    return;
  }

  const lista = votos.get(id) || [];
  const aberta = enqAberta(e);
  const meus = new Set(lista.filter((v) => v.user_id === usuario.id).map((v) => v.opcao));
  const eleitores = new Set(lista.map((v) => v.user_id)).size;

  const topo = document.createElement("div");
  topo.className = "enq-topo";
  topo.textContent = `📊 Enquete · ${e.multipla ? "escolha várias" : "escolha uma"}`;

  const pergunta = document.createElement("div");
  pergunta.className = "enq-pergunta";
  pergunta.textContent = e.pergunta;
  card.append(topo, pergunta);

  e.opcoes.forEach((txt, i) => {
    const doVoto = lista.filter((v) => v.opcao === i);
    const qtd = doVoto.length;
    const pct = eleitores ? Math.round((qtd * 100) / eleitores) : 0;

    const b = document.createElement("button");
    b.type = "button";
    b.className = "enq-opcao" + (meus.has(i) ? " minha" : "");
    b.disabled = !aberta;
    b.title = qtd ? doVoto.map((v) => nomeDe(v.user_id)).join(", ") : "Ninguém votou ainda";

    const barra = document.createElement("span");
    barra.className = "enq-barra";
    barra.style.width = pct + "%";

    const marca = document.createElement("span");
    marca.className = "enq-marca" + (e.multipla ? " quadrada" : "");
    marca.textContent = "✓";

    const texto = document.createElement("span");
    texto.className = "enq-texto";
    texto.textContent = txt;

    const num = document.createElement("span");
    num.className = "enq-num";
    num.append(String(qtd));
    const peq = document.createElement("small");
    peq.textContent = pct + "%";
    num.appendChild(peq);

    b.append(barra, marca, texto, num);
    b.addEventListener("click", () => votar(id, i));
    card.appendChild(b);
  });

  const rodape = document.createElement("div");
  rodape.className = "enq-rodape";
  const info = document.createElement("span");
  info.textContent = `${eleitores} ${eleitores === 1 ? "pessoa votou" : "pessoas votaram"} · ${rotuloPrazo(e)}`;
  rodape.appendChild(info);
  if (aberta && e.user_id === usuario.id) {
    const enc = document.createElement("button");
    enc.type = "button";
    enc.className = "enq-encerrar";
    enc.textContent = "Encerrar";
    enc.addEventListener("click", () => encerrarEnquete(id));
    rodape.appendChild(enc);
  }
  card.appendChild(rodape);
}

function atualizarCartaoEnquete(id) {
  listaMsgs.querySelectorAll(`[data-enquete="${id}"]`).forEach(desenharEnquete);
}

async function votar(id, opcao) {
  const e = enquetes.get(id);
  if (!e || !usuario || votando.has(id)) return;
  if (!enqAberta(e)) {
    atualizarCartaoEnquete(id);
    return;
  }
  const atuais = (votos.get(id) || []).filter((v) => v.user_id === usuario.id).map((v) => v.opcao);
  let novas;
  if (e.multipla) novas = atuais.includes(opcao) ? atuais.filter((x) => x !== opcao) : [...atuais, opcao];
  else novas = atuais.includes(opcao) ? [] : [opcao];

  votando.add(id);
  try {
    const { error } = await db.rpc("chat_votar", { p_enquete: id, p_opcoes: novas });
    if (error) {
      console.error(error);
      mostrarToast(/encerrada/i.test(error.message) ? "Essa enquete já foi encerrada." : `Não foi possível votar: ${error.message}`);
      await carregarEnquetes([id]);
      atualizarCartaoEnquete(id);
      return;
    }
    const resto = (votos.get(id) || []).filter((v) => v.user_id !== usuario.id);
    votos.set(id, [...resto, ...novas.map((o) => ({ user_id: usuario.id, opcao: o }))]);
    atualizarCartaoEnquete(id);
  } catch (err) {
    console.error(err);
    mostrarToast("Não foi possível votar. Confira a conexão.");
  } finally {
    votando.delete(id);
  }
}

async function encerrarEnquete(id) {
  if (!confirm("Encerrar a enquete? Depois disso ninguém mais poderá votar.")) return;
  const { data, error } = await db.from("chat_enquetes").update({ encerrada: true }).eq("id", id).select().single();
  if (error) {
    console.error(error);
    return mostrarToast("Não foi possível encerrar a enquete.");
  }
  enquetes.set(id, { ...enquetes.get(id), ...data });
  atualizarCartaoEnquete(id);
}

function aoMudarVoto(tipo, v) {
  if (!v || !enquetes.has(v.enquete_id)) return;
  const lista = votos.get(v.enquete_id) || [];
  const i = lista.findIndex((x) => x.user_id === v.user_id && x.opcao === v.opcao);
  if (tipo === "INSERT" && i < 0) lista.push({ user_id: v.user_id, opcao: v.opcao });
  if (tipo === "DELETE" && i >= 0) lista.splice(i, 1);
  votos.set(v.enquete_id, lista);
  atualizarCartaoEnquete(v.enquete_id);
}

/* ---------- Transmissão de tela (WebRTC; o Realtime só combina a conexão) ---------- */
const suportaTela = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && window.RTCPeerConnection);
const ICE = { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }] };
let meuStream = null;          // quem transmite: a captura da tela
let pcsTela = new Map();       // quem transmite: viewerId -> RTCPeerConnection
let telaNoAr = null;           // { hostId, nome, visto } — alguém transmitindo
let pcVendo = null;            // quem assiste: a conexão com o transmissor
let gelosPendentes = [];       // candidatos ICE que chegaram antes da oferta
let batidaTela = null;
let limiteConexao = null;

function enviarTela(p) {
  if (!canal || !usuario) return;
  canal.send({ type: "broadcast", event: "tela", payload: { ...p, de: usuario.id } });
}

function desenharTela() {
  const transmitindo = !!meuStream;
  const vendo = !!pcVendo;
  faixaTela.hidden = !(telaNoAr && !transmitindo && !vendo);
  if (telaNoAr) faixaTexto.textContent = telaNoAr.nome + " está transmitindo a tela";
  painelTela.hidden = !(transmitindo || vendo);
  btnTela.classList.toggle("ativo", transmitindo);
  btnTela.title = transmitindo ? "Parar transmissão" : "Compartilhar tela";
  if (transmitindo) {
    telaTitulo.textContent = "Você está transmitindo";
    telaFechar.textContent = "Parar transmissão";
    const n = [...pcsTela.values()].filter((p) => p.connectionState === "connected").length;
    telaInfo.textContent = n === 1 ? "1 pessoa assistindo" : n + " pessoas assistindo";
    telaEspera.hidden = true;
  } else if (vendo) {
    telaTitulo.textContent = telaNoAr ? telaNoAr.nome + " · ao vivo" : "Ao vivo";
    telaFechar.textContent = "Sair";
    telaInfo.textContent = "";
  }
  atualizarCabecalho();
}

function fecharConexaoVendo() {
  clearTimeout(limiteConexao);
  gelosPendentes = [];
  if (pcVendo) {
    try { pcVendo.close(); } catch {}
    pcVendo = null;
  }
  telaVideo.srcObject = null;
}

function sairDaTela(avisar = true) {
  if (pcVendo && avisar && telaNoAr) enviarTela({ tipo: "sair", para: telaNoAr.hostId });
  fecharConexaoVendo();
  desenharTela();
}

async function iniciarTransmissao() {
  if (!usuario || meuStream) return;
  if (telaNoAr && telaNoAr.hostId !== usuario.id) {
    mostrarToast(telaNoAr.nome + " já está transmitindo. Espere acabar.");
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
  } catch (e) {
    if (e && e.name !== "NotAllowedError") mostrarToast("Não consegui capturar a tela.");
    return;
  }
  if (!usuario) { stream.getTracks().forEach((t) => t.stop()); return; }
  sairDaTela(true);
  meuStream = stream;
  stream.getVideoTracks()[0].addEventListener("ended", pararTransmissao);
  telaVideo.srcObject = stream;
  telaVideo.muted = true;
  telaNoAr = { hostId: usuario.id, nome: usuario.nome, visto: Date.now() };
  const anunciar = () => enviarTela({ tipo: "inicio", nome: usuario.nome });
  anunciar();
  batidaTela = setInterval(anunciar, 8000);
  desenharTela();
}

function pararTransmissao() {
  if (!meuStream) return;
  enviarTela({ tipo: "fim" });
  clearInterval(batidaTela);
  batidaTela = null;
  meuStream.getTracks().forEach((t) => t.stop());
  meuStream = null;
  pcsTela.forEach((pc) => { try { pc.close(); } catch {} });
  pcsTela.clear();
  telaVideo.srcObject = null;
  telaNoAr = null;
  desenharTela();
}

function limparTelaTudo() {
  if (meuStream) pararTransmissao();
  fecharConexaoVendo();
  telaNoAr = null;
  faixaTela.hidden = true;
  painelTela.hidden = true;
}

async function atenderEspectador(vid) {
  if (!meuStream) return;
  if (pcsTela.has(vid)) { try { pcsTela.get(vid).close(); } catch {} }
  const pc = new RTCPeerConnection(ICE);
  pcsTela.set(vid, pc);
  meuStream.getTracks().forEach((t) => pc.addTrack(t, meuStream));
  pc.onicecandidate = (e) => e.candidate && enviarTela({ tipo: "ice", para: vid, cand: e.candidate.toJSON() });
  pc.onconnectionstatechange = () => {
    if (["failed", "closed"].includes(pc.connectionState) && pcsTela.get(vid) === pc) pcsTela.delete(vid);
    desenharTela();
  };
  try {
    for (const s of pc.getSenders()) {
      if (s.track && s.track.kind === "video") {
        const par = s.getParameters();
        par.encodings = par.encodings && par.encodings.length ? par.encodings : [{}];
        par.encodings[0].maxBitrate = 2500000;
        await s.setParameters(par).catch(() => {});
      }
    }
    await pc.setLocalDescription(await pc.createOffer());
    enviarTela({ tipo: "oferta", para: vid, sdp: pc.localDescription.toJSON() });
  } catch (e) {
    console.warn("oferta falhou", e);
  }
}

async function assistirTela() {
  if (!telaNoAr || meuStream || pcVendo) return;
  telaEspera.hidden = false;
  telaEspera.textContent = "Conectando…";
  const pc = new RTCPeerConnection(ICE);
  pcVendo = pc;
  gelosPendentes = [];
  pc.ontrack = (e) => {
    telaVideo.srcObject = e.streams[0];
    telaVideo.muted = false;
    telaVideo.play().catch(() => { telaVideo.muted = true; telaVideo.play().catch(() => {}); });
  };
  pc.onicecandidate = (e) => e.candidate && telaNoAr && enviarTela({ tipo: "ice", para: telaNoAr.hostId, cand: e.candidate.toJSON() });
  pc.onconnectionstatechange = () => {
    if (pc !== pcVendo) return;
    if (pc.connectionState === "connected") {
      clearTimeout(limiteConexao);
      telaEspera.hidden = true;
    } else if (pc.connectionState === "failed") {
      falhaAoAssistir();
    } else if (pc.connectionState === "disconnected") {
      setTimeout(() => { if (pc === pcVendo && pc.connectionState !== "connected") falhaAoAssistir(); }, 6000);
    }
  };
  clearTimeout(limiteConexao);
  limiteConexao = setTimeout(() => { if (pc === pcVendo && pc.connectionState !== "connected") falhaAoAssistir(); }, 20000);
  desenharTela();
  enviarTela({ tipo: "assistir", para: telaNoAr.hostId });
}

function falhaAoAssistir() {
  const havia = !!pcVendo;
  sairDaTela(true);
  if (havia) mostrarToast("Não consegui conectar na transmissão. Sua rede pode estar bloqueando.", 6000);
}

async function aoSinalTela(p) {
  if (!usuario || !p || p.de === usuario.id) return;
  if (p.para && p.para !== usuario.id) return;
  switch (p.tipo) {
    case "inicio":
      if (meuStream) return;
      telaNoAr = { hostId: p.de, nome: p.nome || nomeDe(p.de), visto: Date.now() };
      desenharTela();
      break;
    case "fim":
      if (telaNoAr && telaNoAr.hostId === p.de) {
        const vendo = !!pcVendo;
        fecharConexaoVendo();
        telaNoAr = null;
        desenharTela();
        if (vendo) mostrarToast("A transmissão acabou.");
      }
      break;
    case "quem":
      if (meuStream) enviarTela({ tipo: "inicio", nome: usuario.nome });
      break;
    case "assistir":
      atenderEspectador(p.de);
      break;
    case "oferta": {
      const pc = pcVendo;
      if (!pc || !telaNoAr || telaNoAr.hostId !== p.de) return;
      await pc.setRemoteDescription(p.sdp);
      for (const c of gelosPendentes) await pc.addIceCandidate(c).catch(() => {});
      gelosPendentes = [];
      await pc.setLocalDescription(await pc.createAnswer());
      enviarTela({ tipo: "resposta", para: p.de, sdp: pc.localDescription.toJSON() });
      break;
    }
    case "resposta": {
      const pc = pcsTela.get(p.de);
      if (pc) await pc.setRemoteDescription(p.sdp).catch(() => {});
      break;
    }
    case "ice": {
      if (meuStream) {
        const pc = pcsTela.get(p.de);
        if (pc) await pc.addIceCandidate(p.cand).catch(() => {});
      } else if (pcVendo) {
        if (pcVendo.remoteDescription) await pcVendo.addIceCandidate(p.cand).catch(() => {});
        else gelosPendentes.push(p.cand);
      }
      break;
    }
    case "sair":
      if (pcsTela.has(p.de)) {
        try { pcsTela.get(p.de).close(); } catch {}
        pcsTela.delete(p.de);
        desenharTela();
      }
      break;
  }
}

btnTela.addEventListener("click", () => (meuStream ? pararTransmissao() : iniciarTransmissao()));
btnAssistir.addEventListener("click", assistirTela);
telaFechar.addEventListener("click", () => (meuStream ? pararTransmissao() : sairDaTela(true)));
telaCheia.addEventListener("click", () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (telaVideo.requestFullscreen) telaVideo.requestFullscreen().catch(() => {});
});
window.addEventListener("pagehide", () => {
  if (meuStream) enviarTela({ tipo: "fim" });
  else if (pcVendo && telaNoAr) enviarTela({ tipo: "sair", para: telaNoAr.hostId });
});
// se o transmissor sumir sem avisar (fechou a aba, caiu a internet), o aviso expira
setInterval(() => {
  if (telaNoAr && !meuStream && Date.now() - telaNoAr.visto > 25000) {
    fecharConexaoVendo();
    telaNoAr = null;
    desenharTela();
  }
}, 5000);

/* ---------- Realtime + presença ---------- */
function assinarCanal() {
  if (canal) db.removeChannel(canal);

  canal = db
    .channel("chat-grupo", { config: { presence: { key: usuario.id } } })
    .on("presence", { event: "sync" }, () => {
      online = new Set(Object.keys(canal.presenceState()));
      renderizarLateral();
      atualizarCabecalho();
    })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_mensagens" }, (payload) => {
      aoChegarMensagem(payload.new);
    })
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "chat_mensagens" }, (payload) => {
      removerMensagemLocal(payload.old.id);
    })
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_perfis" }, (payload) => {
      aoMudarPerfil(payload.new);
    })
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_config" }, (payload) => {
      if (payload.new?.id === 1 && aplicarNomeGrupo(payload.new.nome)) {
        mostrarToast(`O grupo agora se chama “${payload.new.nome}”.`);
      }
    })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_figurinhas" }, (payload) => {
      if (!figurinhas.some((f) => f.id === payload.new.id)) {
        figurinhas.unshift(payload.new);
        if (!painelFig.hidden && abaFig === "grupo") renderizarFig();
      }
    })
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "chat_figurinhas" }, (payload) => {
      figurinhas = figurinhas.filter((f) => f.id !== payload.old.id);
      if (!painelFig.hidden && abaFig === "grupo") renderizarFig();
    })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_votos" }, (payload) => {
      aoMudarVoto("INSERT", payload.new);
    })
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "chat_votos" }, (payload) => {
      aoMudarVoto("DELETE", payload.old);
    })
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_enquetes" }, (payload) => {
      const antiga = enquetes.get(payload.new.id);
      if (!antiga) return;
      enquetes.set(payload.new.id, { ...antiga, ...payload.new });
      atualizarCartaoEnquete(payload.new.id);
    })
    .on("broadcast", { event: "tela" }, ({ payload }) => aoSinalTela(payload))
    .subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await canal.track({ nome: usuario.nome, em: new Date().toISOString() });
        enviarTela({ tipo: "quem" });
      }
    });
}

async function aoChegarMensagem(m) {
  if (!usuario) return;
  if (m.enquete_id && !enquetes.has(m.enquete_id)) {
    await carregarEnquetes([m.enquete_id]);
    if (!usuario) return;
  }
  const minha = m.user_id === usuario.id;
  const chave = chaveDaMensagem(m);

  if (chave === conversa) {
    const manter = pertoDoFim() || minha;
    const nova = adicionarMensagem(m);
    if (nova) {
      if (manter) {
        rolarParaFim(true);
      } else {
        novasAbaixo++;
        descerNovas.textContent = String(novasAbaixo);
        btnDescer.hidden = false;
      }
    }
    if (!minha && nova) {
      if (document.hidden) {
        naoLidas[chave] = (naoLidas[chave] || 0) + 1;
        atualizarTitulo();
        renderizarLateral();
      } else {
        lidoEm[chave] = new Date().toISOString();
        salvarLidos();
      }
    }
  } else if (!minha) {
    naoLidas[chave] = (naoLidas[chave] || 0) + 1;
    atualizarTitulo();
    renderizarLateral();
  }
}

function aoMudarPerfil(novo) {
  const antigo = perfilPorId.get(novo.id);
  if (!antigo) return;
  Object.assign(antigo, novo);
  if (novo.id === usuario.id) {
    usuario.nome = novo.nome;
    atualizarMinhaCaixa();
  }
  const refazer = async () => {
    await preAssinar([novo.foto_path]);
    renderizarLateral();
    atualizarCabecalho();
    const perto = pertoDoFim();
    const topo = listaMsgs.scrollTop;
    renderizarTudo();
    if (perto) rolarParaFim();
    else listaMsgs.scrollTop = topo;
  };
  refazer();
}

/* ---------- Rolagem e menu ---------- */
listaMsgs.addEventListener("scroll", atualizarBotaoDescer);
btnDescer.addEventListener("click", () => {
  rolarParaFim(true);
  novasAbaixo = 0;
  descerNovas.textContent = "";
});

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

/* ---------- Imagens: redimensionar no navegador ---------- */
function carregarImagem(arquivo) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não foi possível ler essa imagem."));
    };
    img.src = url;
  });
}

async function redimensionar(arquivo, { max, quadrado = false, tipo, qualidade }) {
  if (!arquivo.type.startsWith("image/")) throw new Error("Escolha um arquivo de imagem.");
  if (arquivo.size > LIMITE_IMAGEM) throw new Error("A imagem passa de 10 MB.");
  const img = await carregarImagem(arquivo);
  let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight, dw, dh;

  if (quadrado) {
    const lado = Math.min(sw, sh);
    sx = (sw - lado) / 2;
    sy = (sh - lado) / 2;
    sw = sh = lado;
    dw = dh = Math.min(max, lado);
  } else {
    const esc = Math.min(1, max / Math.max(sw, sh));
    dw = Math.max(1, Math.round(sw * esc));
    dh = Math.max(1, Math.round(sh * esc));
  }

  const canvas = document.createElement("canvas");
  canvas.width = dw;
  canvas.height = dh;
  const ctx = canvas.getContext("2d");
  if (tipo === "image/jpeg") {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, dw, dh);
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);

  const blob = await new Promise((res) => canvas.toBlob(res, tipo, qualidade));
  if (!blob) throw new Error("Não foi possível processar a imagem.");
  return blob;
}

function extensaoDoTipo(tipo) {
  if (tipo === "image/webp") return "webp";
  if (tipo === "image/jpeg") return "jpg";
  return "png";
}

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

inputTexto.addEventListener("paste", (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.kind === "file");
  if (item) {
    e.preventDefault();
    definirArquivo(item.getAsFile());
  }
});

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
function ajustarAltura() {
  inputTexto.style.height = "auto";
  inputTexto.style.height = Math.min(inputTexto.scrollHeight, 140) + "px";
}
inputTexto.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    formMsg.requestSubmit();
  }
});
inputTexto.addEventListener("input", ajustarAltura);

/* ---------- Envio ---------- */
async function inserirMensagem(registro, alvo) {
  if (alvo !== "grupo") registro.destinatario_id = alvo;
  const { data, error } = await db.from("chat_mensagens").insert(registro).select().single();
  if (error) throw error;
  if (conversa === alvo) {
    adicionarMensagem(data);
    rolarParaFim(true);
  }
  return data;
}

formMsg.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (enviando || !usuario) return;

  const texto = inputTexto.value.trim();
  if (!texto && !arquivoPendente) return;

  const alvo = conversa;
  const arquivo = arquivoPendente;
  enviando = true;
  btnEnviar.disabled = true;
  const registro = { conteudo: texto || null };

  try {
    if (arquivo) {
      mostrarToast("Enviando arquivo…", 60000);
      const caminho = `${usuario.id}/${Date.now()}_${nomeSeguro(arquivo.name)}`;
      const { error: upErr } = await db.storage.from(BUCKET).upload(caminho, arquivo, {
        contentType: arquivo.type || "application/octet-stream",
        upsert: false,
      });
      if (upErr) throw upErr;
      registro.arquivo_path = caminho;
      registro.arquivo_nome = arquivo.name;
      registro.arquivo_tipo = arquivo.type || "application/octet-stream";
      registro.arquivo_tamanho = arquivo.size;
    }

    try {
      await inserirMensagem(registro, alvo);
    } catch (err) {
      if (registro.arquivo_path) await db.storage.from(BUCKET).remove([registro.arquivo_path]);
      throw err;
    }

    if (conversa === alvo) {
      inputTexto.value = "";
      ajustarAltura();
      arquivoPendente = null;
      atualizarPrevia();
    } else {
      rascunhos[alvo] = "";
    }
    toast.hidden = true;
  } catch (err) {
    console.error(err);
    mostrarToast(`Não foi possível enviar: ${err.message || err}`, 5000);
  } finally {
    enviando = false;
    btnEnviar.disabled = false;
    inputTexto.focus();
  }
});

/* ---------- Figurinhas ---------- */
function abrirPainelFig() {
  painelFig.hidden = false;
  btnFigurinha.classList.add("ativo");
  renderizarFig();
  if (!figCarregadas) carregarFigurinhas();
}
function fecharPainelFig() {
  painelFig.hidden = true;
  btnFigurinha.classList.remove("ativo");
}
btnFigurinha.addEventListener("click", () => (painelFig.hidden ? abrirPainelFig() : fecharPainelFig()));
figFechar.addEventListener("click", fecharPainelFig);

painelFig.querySelectorAll(".fig-aba").forEach((b) =>
  b.addEventListener("click", () => {
    abaFig = b.dataset.aba;
    painelFig.querySelectorAll(".fig-aba").forEach((x) => x.classList.toggle("ativa", x === b));
    renderizarFig();
  })
);

async function carregarFigurinhas() {
  const { data, error } = await db
    .from("chat_figurinhas")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    console.error(error);
    mostrarToast("Erro ao carregar as figurinhas do grupo.");
    return;
  }
  figurinhas = data;
  figCarregadas = true;
  await preAssinar(figurinhas.map((f) => f.path));
  if (!painelFig.hidden) renderizarFig();
}

function botaoFig(classe = "") {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "fig-btn " + classe;
  return b;
}

function renderizarFig() {
  figGrade.replaceChildren();

  if (abaFig === "pacote") {
    PACOTE.forEach((p) => {
      const b = botaoFig();
      b.title = p.t;
      b.appendChild(criarPre(p, true));
      b.addEventListener("click", () => enviarFigurinha("pre:" + p.k));
      figGrade.appendChild(b);
    });
  } else if (abaFig === "emoji") {
    EMOJIS.forEach((e) => {
      const b = botaoFig("emoji");
      b.textContent = e;
      b.addEventListener("click", () => enviarFigurinha("emoji:" + e));
      figGrade.appendChild(b);
    });
  } else {
    const add = botaoFig("fig-add");
    add.textContent = "+";
    add.title = "Criar figurinha a partir de uma imagem";
    add.addEventListener("click", () => figArquivo.click());
    figGrade.appendChild(add);

    if (!figurinhas.length) {
      const v = document.createElement("p");
      v.className = "fig-vazio";
      v.textContent = figCarregadas
        ? "Ainda não há figurinhas do grupo. Toque no + para criar a primeira!"
        : "Carregando…";
      figGrade.appendChild(v);
    }

    figurinhas.forEach((f) => {
      const item = document.createElement("div");
      item.className = "fig-item";
      const b = botaoFig();
      const img = new Image();
      img.className = "fig-thumb";
      img.alt = "figurinha";
      urlDoArquivo(f.path).then((u) => u && (img.src = u));
      b.appendChild(img);
      b.addEventListener("click", () => enviarFigurinha("img:" + f.path));
      item.appendChild(b);

      if (f.user_id === usuario.id) {
        const x = document.createElement("button");
        x.type = "button";
        x.className = "fig-del";
        x.title = "Remover da coleção";
        x.textContent = "✕";
        x.addEventListener("click", () => removerFigurinha(f));
        item.appendChild(x);
      }
      figGrade.appendChild(item);
    });
  }
}

async function enviarFigurinha(valor) {
  if (enviando || !usuario) return;
  enviando = true;
  const alvo = conversa;
  fecharPainelFig();
  try {
    await inserirMensagem({ figurinha: valor }, alvo);
  } catch (err) {
    console.error(err);
    mostrarToast(`Não foi possível enviar a figurinha: ${err.message || err}`, 5000);
  } finally {
    enviando = false;
  }
}

async function removerFigurinha(f) {
  if (!confirm("Remover esta figurinha da coleção do grupo?")) return;
  const { error } = await db.from("chat_figurinhas").delete().eq("id", f.id);
  if (error) return mostrarToast("Não foi possível remover.");
  figurinhas = figurinhas.filter((x) => x.id !== f.id);
  renderizarFig();
}

figArquivo.addEventListener("change", async () => {
  const arquivo = figArquivo.files[0];
  figArquivo.value = "";
  if (!arquivo) return;
  try {
    mostrarToast("Criando figurinha…", 30000);
    let tipo = "image/webp";
    let blob = await redimensionar(arquivo, { max: 512, tipo, qualidade: 0.92 });
    if (blob.type !== "image/webp") tipo = blob.type || "image/png";
    const caminho = `figurinhas/${usuario.id}/${Date.now()}.${extensaoDoTipo(blob.type)}`;
    const { error: upErr } = await db.storage.from(BUCKET).upload(caminho, blob, {
      contentType: blob.type || "image/png",
      upsert: false,
    });
    if (upErr) throw upErr;
    const { data, error } = await db.from("chat_figurinhas").insert({ path: caminho }).select().single();
    if (error) {
      await db.storage.from(BUCKET).remove([caminho]);
      throw error;
    }
    if (!figurinhas.some((f) => f.id === data.id)) figurinhas.unshift(data);
    await preAssinar([caminho]);
    abaFig = "grupo";
    painelFig.querySelectorAll(".fig-aba").forEach((x) => x.classList.toggle("ativa", x.dataset.aba === "grupo"));
    if (painelFig.hidden) abrirPainelFig();
    else renderizarFig();
    mostrarToast("Figurinha criada! Toque nela para enviar.");
  } catch (err) {
    console.error(err);
    mostrarToast(`Não foi possível criar a figurinha: ${err.message || err}`, 5000);
  }
});

/* ---------- Perfil: foto e nome ---------- */
function desenharAvatarPerfil() {
  perfilAvatar.replaceChildren();
  const nome = perfilNome.value.trim() || usuario.nome;
  const atual = perfilPorId.get(usuario.id);
  let foto = null;
  if (!perfilRemover && !perfilFotoBlob) foto = atual?.foto_path || null;
  const av = criarAvatar(nome, "grande", foto);
  if (perfilFotoPreview) {
    const img = document.createElement("img");
    img.className = "avatar-img";
    img.alt = "";
    img.src = perfilFotoPreview;
    av.appendChild(img);
  }
  perfilAvatar.appendChild(av);
  perfilRemoverFoto.hidden = !(perfilFotoPreview || (!perfilRemover && atual?.foto_path));
}

function abrirPerfil(somenteSenha = false) {
  if (!usuario) return;
  perfilFotoBlob = null;
  perfilRemover = false;
  if (perfilFotoPreview) URL.revokeObjectURL(perfilFotoPreview);
  perfilFotoPreview = null;
  perfilNome.value = usuario.nome;
  perfilLogin.textContent = usuario.login;
  perfilErro.hidden = true;
  resetSenha();
  desenharAvatarPerfil();
  modalPerfil.classList.toggle("modo-senha", somenteSenha);
  perfilTitulo.textContent = somenteSenha ? "Trocar senha" : "Seu perfil";
  modalPerfil.hidden = false;
  if (somenteSenha) {
    perfilSenhaArea.hidden = false;
    perfilSenhaToggle.setAttribute("aria-expanded", "true");
    perfilSenhaAtual.focus();
  } else {
    perfilNome.focus();
    perfilNome.select();
  }
  fecharLateral();
}

function fecharPerfil() {
  modalPerfil.hidden = true;
  modalPerfil.classList.remove("modo-senha");
  perfilTitulo.textContent = "Seu perfil";
  resetSenha();
  if (perfilFotoPreview) URL.revokeObjectURL(perfilFotoPreview);
  perfilFotoPreview = null;
  perfilFotoBlob = null;
}

function erroPerfil(texto) {
  perfilErro.textContent = texto;
  perfilErro.hidden = false;
}

function resetSenha() {
  perfilSenhaAtual.value = "";
  perfilSenhaNova.value = "";
  perfilSenhaConf.value = "";
  perfilSenhaArea.hidden = true;
  perfilSenhaToggle.setAttribute("aria-expanded", "false");
  perfilSenhaToggle.textContent = "Trocar senha";
}

perfilSenhaToggle.addEventListener("click", () => {
  const abrir = perfilSenhaArea.hidden;
  perfilSenhaArea.hidden = !abrir;
  perfilSenhaToggle.setAttribute("aria-expanded", String(abrir));
  perfilSenhaToggle.textContent = abrir ? "Cancelar troca de senha" : "Trocar senha";
  if (abrir) perfilSenhaAtual.focus();
  else {
    perfilSenhaAtual.value = "";
    perfilSenhaNova.value = "";
    perfilSenhaConf.value = "";
  }
});

function traduzirErroSenha(msg = "") {
  if (/different from the old/i.test(msg)) return "a nova senha precisa ser diferente da atual.";
  if (/at least|too short|characters/i.test(msg)) return "a senha precisa ter pelo menos 6 caracteres.";
  if (/weak|pwned|easy to guess/i.test(msg)) return "essa senha é fraca demais, escolha outra.";
  if (/fetch|network/i.test(msg)) return "sem conexão com o servidor.";
  return msg || "erro desconhecido.";
}

btnNomeGrupo.addEventListener("click", abrirNomeGrupo);
topoTitulo.addEventListener("click", () => { if (conversa === "grupo") abrirNomeGrupo(); });
grupoCancelar.addEventListener("click", fecharNomeGrupo);
grupoSalvar.addEventListener("click", salvarNomeGrupo);
grupoNomeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    salvarNomeGrupo();
  }
});
modalGrupo.addEventListener("click", (e) => {
  if (e.target === modalGrupo) fecharNomeGrupo();
});

btnPerfil.addEventListener("click", () => abrirPerfil(false));
btnSenha.addEventListener("click", () => abrirPerfil(true));
perfilCancelar.addEventListener("click", fecharPerfil);
modalPerfil.addEventListener("click", (e) => {
  if (e.target === modalPerfil) fecharPerfil();
});
perfilFotoBtn.addEventListener("click", () => perfilArquivo.click());
perfilNome.addEventListener("input", () => {
  if (!perfilFotoPreview) desenharAvatarPerfil();
});
perfilNome.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    perfilSalvar.click();
  }
});
perfilRemoverFoto.addEventListener("click", () => {
  perfilFotoBlob = null;
  perfilRemover = true;
  if (perfilFotoPreview) URL.revokeObjectURL(perfilFotoPreview);
  perfilFotoPreview = null;
  desenharAvatarPerfil();
});
perfilArquivo.addEventListener("change", async () => {
  const arquivo = perfilArquivo.files[0];
  perfilArquivo.value = "";
  if (!arquivo) return;
  perfilErro.hidden = true;
  try {
    perfilFotoBlob = await redimensionar(arquivo, { max: 256, quadrado: true, tipo: "image/jpeg", qualidade: 0.88 });
    perfilRemover = false;
    if (perfilFotoPreview) URL.revokeObjectURL(perfilFotoPreview);
    perfilFotoPreview = URL.createObjectURL(perfilFotoBlob);
    desenharAvatarPerfil();
  } catch (err) {
    erroPerfil(err.message || String(err));
  }
});

perfilSalvar.addEventListener("click", async () => {
  if (!usuario) return;
  perfilErro.hidden = true;
  const nome = perfilNome.value.trim().replace(/\s+/g, " ");
  if (!nome) return erroPerfil("Digite um nome.");
  if (nome.length > 24) return erroPerfil("O nome pode ter no máximo 24 caracteres.");

  const sAtual = perfilSenhaAtual.value;
  const sNova = perfilSenhaNova.value;
  const sConf = perfilSenhaConf.value;
  const trocarSenha = !perfilSenhaArea.hidden && Boolean(sAtual || sNova || sConf);
  const modoSenha = modalPerfil.classList.contains("modo-senha");
  if (modoSenha && !trocarSenha) return erroPerfil("Preencha a senha atual e a nova senha.");
  if (trocarSenha) {
    if (!sAtual) return erroPerfil("Digite a senha atual.");
    if (sNova.length < 6) return erroPerfil("A nova senha precisa ter pelo menos 6 caracteres.");
    if (sNova !== sConf) return erroPerfil("A confirmação não é igual à nova senha.");
    if (sNova === sAtual) return erroPerfil("A nova senha precisa ser diferente da atual.");
  }

  const atual = perfilPorId.get(usuario.id);
  const fotoAntiga = atual?.foto_path || null;
  let fotoNova = fotoAntiga;
  let caminhoEnviado = null;

  perfilSalvar.disabled = true;
  perfilSalvar.textContent = "Salvando…";
  try {
    if (trocarSenha) {
      // confirma que é a própria pessoa antes de mexer em qualquer coisa
      const { error: errAtual } = await db.auth.signInWithPassword({
        email: usuario.login + DOMINIO,
        password: sAtual,
      });
      if (errAtual) return erroPerfil("A senha atual está incorreta.");
    }

    if (perfilFotoBlob) {
      caminhoEnviado = `avatares/${usuario.id}/${Date.now()}.jpg`;
      const { error: upErr } = await db.storage.from(BUCKET).upload(caminhoEnviado, perfilFotoBlob, {
        contentType: "image/jpeg",
        upsert: false,
      });
      if (upErr) throw upErr;
      fotoNova = caminhoEnviado;
    } else if (perfilRemover) {
      fotoNova = null;
    }

    const { data, error } = await db
      .from("chat_perfis")
      .update({ nome, foto_path: fotoNova })
      .eq("id", usuario.id)
      .select()
      .single();

    if (error) {
      if (caminhoEnviado) await db.storage.from(BUCKET).remove([caminhoEnviado]);
      if (error.code === "23505") return erroPerfil("Esse nome já está em uso. Escolha outro.");
      if (error.code === "23514") return erroPerfil("Nome inválido (de 1 a 24 caracteres).");
      throw error;
    }

    if (fotoAntiga && fotoAntiga !== fotoNova) await db.storage.from(BUCKET).remove([fotoAntiga]);
    await preAssinar([data.foto_path]);
    aoMudarPerfil(data);
    perfilFotoBlob = null;
    perfilRemover = false;

    if (trocarSenha) {
      const { error: errSenha } = await db.auth.updateUser({ password: sNova });
      if (errSenha) {
        erroPerfil(`Nome e foto foram salvos, mas a senha não mudou: ${traduzirErroSenha(errSenha.message)}`);
        return;
      }
    }

    fecharPerfil();
    mostrarToast(modoSenha ? "Senha alterada!" : trocarSenha ? "Perfil e senha atualizados!" : "Perfil atualizado!");
  } catch (err) {
    console.error(err);
    erroPerfil(`Não foi possível salvar: ${err.message || err}`);
  } finally {
    perfilSalvar.disabled = false;
    perfilSalvar.textContent = "Salvar";
  }
});

/* ---------- Criar enquete ---------- */
function linhaOpcao(valor = "") {
  const linha = document.createElement("div");
  linha.className = "enq-linha";

  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = 80;
  input.autocomplete = "off";
  input.value = valor;
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const todos = [...enqOpcoes.querySelectorAll("input")];
    const i = todos.indexOf(input);
    if (i < todos.length - 1) todos[i + 1].focus();
    else adicionarOpcao();
  });

  const rem = document.createElement("button");
  rem.type = "button";
  rem.className = "btn-icone enq-rem";
  rem.textContent = "✕";
  rem.setAttribute("aria-label", "Remover opção");
  rem.addEventListener("click", () => {
    if (enqOpcoes.children.length <= 2) return;
    linha.remove();
    ajustarOpcoes();
  });

  linha.append(input, rem);
  return linha;
}

function ajustarOpcoes() {
  const linhas = [...enqOpcoes.children];
  linhas.forEach((l, i) => {
    l.querySelector("input").placeholder = `Opção ${i + 1}`;
    l.querySelector(".enq-rem").hidden = linhas.length <= 2;
  });
  enqAdd.hidden = linhas.length >= 10;
}

function adicionarOpcao(valor = "") {
  if (enqOpcoes.children.length >= 10) return;
  const l = linhaOpcao(valor);
  enqOpcoes.appendChild(l);
  ajustarOpcoes();
  l.querySelector("input").focus();
}

function abrirEnquete() {
  if (!usuario || conversa !== "grupo") return;
  fecharPainelFig();
  enqPergunta.value = "";
  enqOpcoes.replaceChildren(linhaOpcao(), linhaOpcao());
  ajustarOpcoes();
  enqMultipla.checked = false;
  enqPrazo.value = "";
  enqErro.hidden = true;
  modalEnquete.hidden = false;
  enqPergunta.focus();
}

function fecharEnquete() {
  modalEnquete.hidden = true;
}

btnEnquete.addEventListener("click", abrirEnquete);
enqAdd.addEventListener("click", () => adicionarOpcao());
enqCancelar.addEventListener("click", fecharEnquete);
modalEnquete.addEventListener("click", (e) => {
  if (e.target === modalEnquete) fecharEnquete();
});
enqPergunta.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    enqOpcoes.querySelector("input")?.focus();
  }
});

enqCriar.addEventListener("click", async () => {
  enqErro.hidden = true;
  const erro = (t) => {
    enqErro.textContent = t;
    enqErro.hidden = false;
  };
  const pergunta = enqPergunta.value.trim();
  const opcoes = [...enqOpcoes.querySelectorAll("input")].map((i) => i.value.trim()).filter(Boolean);
  if (!pergunta) return erro("Escreva a pergunta da enquete.");
  if (opcoes.length < 2) return erro("Coloque pelo menos 2 opções.");
  if (new Set(opcoes.map((o) => o.toLowerCase())).size !== opcoes.length) return erro("Há opções repetidas.");

  enqCriar.disabled = true;
  enqCriar.textContent = "Criando…";
  try {
    const { data, error } = await db.rpc("chat_criar_enquete", {
      p_pergunta: pergunta,
      p_opcoes: opcoes,
      p_multipla: enqMultipla.checked,
      p_horas: enqPrazo.value ? Number(enqPrazo.value) : null,
    });
    if (error) return erro(error.message);
    await carregarEnquetes([data.enquete_id]);
    if (conversa === "grupo") {
      adicionarMensagem(data);
      rolarParaFim(true);
    }
    fecharEnquete();
    mostrarToast("Enquete criada!");
  } catch (err) {
    console.error(err);
    erro(`Não foi possível criar a enquete: ${err.message || err}`);
  } finally {
    enqCriar.disabled = false;
    enqCriar.textContent = "Criar enquete";
  }
});

/* ---------- Truco (4 jogadores, 2 duplas) ---------- */
const NAIPE_SIMBOLO = { O: "♦", E: "♠", C: "♥", P: "♣" };
const NAIPE_VERMELHO = { O: 1, C: 1 };
const ORDEM_VALOR = ["4", "5", "6", "7", "Q", "J", "K", "A", "2", "3"];
const ORDEM_NAIPE = ["O", "E", "C", "P"];

let trucoCanal = null;
let trucoSalas = new Map(); // id -> row completa da sala
let trucoJogadores = new Map(); // sala_id -> [{sala_id,user_id,posicao,equipe}]
let trucoSalaAtual = null; // id da sala em que estou
let trucoMinhasCartas = [];
let trucoUltimaMaoCarregada = null;
let trucoCarregandoMao = false;

function cartaValor(c) { return c.slice(0, -1); }
function cartaNaipe(c) { return c.slice(-1); }
function cartaForca(c, manilha) {
  const v = cartaValor(c), n = cartaNaipe(c);
  if (v === manilha) return 100 + ORDEM_NAIPE.indexOf(n);
  return ORDEM_VALOR.indexOf(v);
}
function minhaPosicao(salaId) {
  const jogs = trucoJogadores.get(salaId) || [];
  return jogs.find((j) => j.user_id === usuario.id)?.posicao;
}
function jogadorNaPosicao(salaId, pos) {
  const jogs = trucoJogadores.get(salaId) || [];
  return jogs.find((j) => j.posicao === ((pos % 4) + 4) % 4);
}

function elementoCarta(c, { manilha = null, virada = false } = {}) {
  const el = document.createElement("div");
  el.className = "truco-carta" + (virada ? " virada" : "");
  if (!virada && c) {
    const n = cartaNaipe(c);
    el.classList.add(NAIPE_VERMELHO[n] ? "vermelha" : "preta");
    if (manilha && cartaValor(c) === manilha) el.classList.add("manilha");
    el.innerHTML = `<span class="truco-carta-valor">${cartaValor(c)}</span><span class="truco-carta-naipe">${NAIPE_SIMBOLO[n]}</span>`;
  }
  return el;
}

function limparTrucoTudo() {
  if (trucoCanal) { db.removeChannel(trucoCanal); trucoCanal = null; }
  trucoSalas = new Map();
  trucoJogadores = new Map();
  trucoSalaAtual = null;
  trucoMinhasCartas = [];
  trucoUltimaMaoCarregada = null;
  faixaTruco.hidden = true;
  trucoMesaEl.hidden = true;
  modalTrucoSalas.hidden = true;
}

async function carregarTruco() {
  const { data: salas } = await db.from("truco_salas").select().in("status", ["esperando", "jogando"]);
  (salas || []).forEach((s) => trucoSalas.set(s.id, s));
  const ids = (salas || []).map((s) => s.id);
  if (ids.length) {
    const { data: jogs } = await db.from("truco_jogadores").select().in("sala_id", ids);
    (jogs || []).forEach((j) => {
      if (!trucoJogadores.has(j.sala_id)) trucoJogadores.set(j.sala_id, []);
      trucoJogadores.get(j.sala_id).push(j);
    });
  }
  const minha = [...trucoJogadores.entries()].find(([, js]) => js.some((j) => j.user_id === usuario.id));
  if (minha) trucoSalaAtual = minha[0];
  atualizarFaixaTruco();
}

function assinarTrucoGlobal() {
  if (trucoCanal) db.removeChannel(trucoCanal);
  trucoCanal = db
    .channel("truco-geral")
    .on("postgres_changes", { event: "*", schema: "public", table: "truco_salas" }, (payload) => {
      if (payload.eventType === "DELETE") {
        trucoSalas.delete(payload.old.id);
        trucoJogadores.delete(payload.old.id);
        if (trucoSalaAtual === payload.old.id) { trucoSalaAtual = null; trucoMesaEl.hidden = true; }
      } else {
        trucoSalas.set(payload.new.id, payload.new);
      }
      renderizarTudoTruco();
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "truco_jogadores" }, (payload) => {
      const salaId = (payload.new || payload.old).sala_id;
      if (!trucoJogadores.has(salaId)) trucoJogadores.set(salaId, []);
      const lista = trucoJogadores.get(salaId);
      if (payload.eventType === "INSERT") {
        if (!lista.some((j) => j.user_id === payload.new.user_id)) lista.push(payload.new);
        if (payload.new.user_id === usuario.id) trucoSalaAtual = salaId;
      } else if (payload.eventType === "DELETE") {
        const i = lista.findIndex((j) => j.user_id === payload.old.user_id);
        if (i >= 0) lista.splice(i, 1);
        if (payload.old.user_id === usuario.id && trucoSalaAtual === salaId) {
          trucoSalaAtual = null;
          trucoMesaEl.hidden = true;
        }
      }
      renderizarTudoTruco();
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "truco_maos", filter: `user_id=eq.${usuario.id}` }, (payload) => {
      if (payload.new && payload.new.sala_id === trucoSalaAtual) {
        trucoMinhasCartas = payload.new.cartas || [];
        trucoUltimaMaoCarregada = trucoSalas.get(trucoSalaAtual)?.numero_mao ?? trucoUltimaMaoCarregada;
        renderizarTudoTruco();
      }
    })
    .subscribe();
}

function renderizarTudoTruco() {
  atualizarFaixaTruco();
  if (!modalTrucoSalas.hidden) renderizarListaSalasTruco();
  if (!trucoMesaEl.hidden) renderizarMesaTruco();
}

function atualizarFaixaTruco() {
  const dentroDaMesa = !trucoMesaEl.hidden;
  faixaTruco.hidden = !(trucoSalaAtual && !dentroDaMesa);
  if (trucoSalaAtual) {
    const sala = trucoSalas.get(trucoSalaAtual);
    faixaTrucoTexto.textContent = sala && sala.status === "jogando" ? "Você está numa partida de truco" : "Você está numa sala de truco esperando jogadores";
  }
}

/* --- lista de salas --- */
function abrirTrucoSalas() {
  renderizarListaSalasTruco();
  modalTrucoSalas.hidden = false;
}
function fecharTrucoSalas() { modalTrucoSalas.hidden = true; }

function renderizarListaSalasTruco() {
  trucoListaSalas.innerHTML = "";
  const abertas = [...trucoSalas.values()].filter((s) => s.status === "esperando" && s.id !== trucoSalaAtual);
  trucoCriarBtn.hidden = !!trucoSalaAtual;
  trucoSalasVazio.hidden = abertas.length > 0;
  abertas.forEach((s) => {
    const jogs = trucoJogadores.get(s.id) || [];
    const linha = document.createElement("div");
    linha.className = "truco-item-sala";
    const nomes = jogs.map((j) => nomeDe(j.user_id)).join(", ") || "—";
    linha.innerHTML = `<div><strong>Sala de ${nomeDe(s.criada_por)}</strong><span class="truco-item-sub">${jogs.length}/4 · ${nomes}</span></div>`;
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn-sec";
    botao.textContent = "Entrar";
    botao.disabled = !!trucoSalaAtual;
    botao.addEventListener("click", () => entrarSalaTruco(s.id));
    linha.appendChild(botao);
    trucoListaSalas.appendChild(linha);
  });
}

async function criarSalaTruco() {
  trucoCriarBtn.disabled = true;
  try {
    const { data, error } = await db.rpc("truco_criar_sala");
    if (error) throw error;
    trucoSalaAtual = data;
    if (!trucoSalas.has(data)) {
      const { data: sala } = await db.from("truco_salas").select().eq("id", data);
      if (sala && sala[0]) trucoSalas.set(data, sala[0]);
      const { data: jogs } = await db.from("truco_jogadores").select().eq("sala_id", data);
      trucoJogadores.set(data, jogs || []);
    }
    fecharTrucoSalas();
    abrirMesaTruco();
  } catch (err) {
    mostrarToast(err.message || "Não foi possível criar a sala.");
  } finally {
    trucoCriarBtn.disabled = false;
  }
}

async function entrarSalaTruco(salaId) {
  try {
    const { error } = await db.rpc("truco_entrar", { p_sala: salaId });
    if (error) throw error;
    trucoSalaAtual = salaId;
    fecharTrucoSalas();
    abrirMesaTruco();
  } catch (err) {
    mostrarToast(err.message || "Não foi possível entrar na sala.");
  }
}

/* --- mesa / tabuleiro --- */
function abrirMesaTruco() {
  if (!trucoSalaAtual) return;
  trucoFim.hidden = true;
  trucoMesaEl.hidden = false;
  renderizarMesaTruco();
}
function fecharMesaTruco() {
  trucoMesaEl.hidden = true;
  atualizarFaixaTruco();
}

async function sairDaSalaTruco() {
  const sala = trucoSalas.get(trucoSalaAtual);
  if (!sala) { fecharMesaTruco(); return; }
  if (sala.status === "jogando" && !confirm("Sair agora faz sua dupla perder a partida. Quer mesmo sair?")) return;
  try {
    await db.rpc("truco_abandonar", { p_sala: trucoSalaAtual });
  } catch (err) {
    mostrarToast(err.message || "Não foi possível sair.");
    return;
  }
  trucoSalaAtual = null;
  fecharMesaTruco();
}

async function comecarTruco() {
  trucoComecarBtn.disabled = true;
  try {
    const { error } = await db.rpc("truco_iniciar", { p_sala: trucoSalaAtual });
    if (error) throw error;
  } catch (err) {
    mostrarToast(err.message || "Não foi possível começar.");
  } finally {
    trucoComecarBtn.disabled = false;
  }
}

async function carregarMinhaMaoTruco(salaId, numeroMao) {
  if (trucoCarregandoMao) return;
  trucoCarregandoMao = true;
  try {
    const { data } = await db.from("truco_maos").select().eq("sala_id", salaId).eq("user_id", usuario.id);
    trucoMinhasCartas = (data && data[0] && data[0].cartas) || [];
    trucoUltimaMaoCarregada = numeroMao;
    renderizarMesaTruco();
  } finally {
    trucoCarregandoMao = false;
  }
}

function renderizarJogador(el, salaId, posicao, { destaqueVez = false } = {}) {
  const jog = jogadorNaPosicao(salaId, posicao);
  el.innerHTML = "";
  if (!jog) { el.textContent = "—"; return; }
  const sala = trucoSalas.get(salaId);
  const avatar = avatarDe(jog.user_id, "truco-av");
  const nome = document.createElement("span");
  nome.textContent = nomeDe(jog.user_id) + (jog.user_id === usuario.id ? " (você)" : "");
  const equipe = document.createElement("small");
  equipe.className = "truco-equipe-" + jog.equipe.toLowerCase();
  equipe.textContent = "Dupla " + jog.equipe;
  el.append(avatar, nome, equipe);
  el.classList.toggle("truco-vez", destaqueVez && sala && sala.vez === jog.user_id && sala.status === "jogando");
}

function renderizarMesaTruco() {
  const sala = trucoSalas.get(trucoSalaAtual);
  if (!sala) { fecharMesaTruco(); return; }

  trucoPlacarA.textContent = sala.placar_a;
  trucoPlacarB.textContent = sala.placar_b;
  const jogs = trucoJogadores.get(trucoSalaAtual) || [];

  if (sala.status === "esperando") {
    trucoEspera.hidden = false;
    trucoTabuleiro.hidden = true;
    trucoFim.hidden = true;
    trucoContagem.textContent = jogs.length;
    trucoEsperaNomes.innerHTML = "";
    jogs.sort((a, b) => a.posicao - b.posicao).forEach((j) => {
      const linha = document.createElement("div");
      linha.className = "truco-espera-item";
      linha.append(avatarDe(j.user_id, "truco-av"), Object.assign(document.createElement("span"), { textContent: nomeDe(j.user_id) }));
      trucoEsperaNomes.appendChild(linha);
    });
    trucoComecarBtn.hidden = jogs.length !== 4;
    return;
  }

  if (sala.status === "encerrada") {
    trucoTabuleiro.hidden = true;
    trucoEspera.hidden = true;
    trucoFim.hidden = false;
    const minhaEquipe = jogs.find((j) => j.user_id === usuario.id)?.equipe;
    const ganhei = sala.vencedor === minhaEquipe;
    trucoFimTexto.textContent = `Dupla ${sala.vencedor} venceu (${sala.placar_a} × ${sala.placar_b})` + (minhaEquipe ? ganhei ? " — vocês ganharam!" : " — não foi dessa vez." : "");
    return;
  }

  // jogando
  trucoEspera.hidden = true;
  trucoFim.hidden = true;
  trucoTabuleiro.hidden = false;

  const p = minhaPosicao(trucoSalaAtual);
  if (p == null) return;
  renderizarJogador(trucoJogEu, trucoSalaAtual, p, { destaqueVez: true });
  renderizarJogador(trucoJogDir, trucoSalaAtual, p + 1, { destaqueVez: true });
  renderizarJogador(trucoJogTopo, trucoSalaAtual, p + 2, { destaqueVez: true });
  renderizarJogador(trucoJogEsq, trucoSalaAtual, p + 3, { destaqueVez: true });

  trucoCartaVira.replaceChildren(elementoCarta(sala.vira));

  trucoMesaCartas.innerHTML = "";
  (sala.mesa || []).forEach((jogada) => {
    const bloco = document.createElement("div");
    bloco.className = "truco-mesa-jogada";
    bloco.appendChild(elementoCarta(jogada.carta, { manilha: sala.manilha_valor }));
    const rotulo = document.createElement("small");
    rotulo.textContent = nomeDe(jogada.user_id);
    bloco.appendChild(rotulo);
    trucoMesaCartas.appendChild(bloco);
  });

  if (trucoUltimaMaoCarregada !== sala.numero_mao) {
    carregarMinhaMaoTruco(trucoSalaAtual, sala.numero_mao);
  }

  const minhaVez = sala.vez === usuario.id && !sala.aguardando_resposta;
  trucoMinhasCartasEl.innerHTML = "";
  trucoMinhasCartas.forEach((c) => {
    const el = elementoCarta(c, { manilha: sala.manilha_valor });
    el.classList.add("jogavel");
    el.tabIndex = 0;
    if (!minhaVez) el.classList.add("desabilitada");
    else el.addEventListener("click", () => jogarCartaTruco(c));
    trucoMinhasCartasEl.appendChild(el);
  });

  trucoAcoes.innerHTML = "";
  const minhaEquipe = jogs.find((j) => j.user_id === usuario.id)?.equipe;
  const equipePedido = sala.pedido_por ? jogs.find((j) => j.user_id === sala.pedido_por)?.equipe : null;

  if (sala.aguardando_resposta) {
    if (equipePedido && equipePedido !== minhaEquipe) {
      trucoAviso.textContent = `${nomeDe(sala.pedido_por)} pediu ${rotuloValor(sala.valor_pedido)}!`;
      const aceitar = botaoAcao("Aceitar", () => responderTruco("aceitar"));
      const correr = botaoAcao("Correr", () => responderTruco("correr"));
      trucoAcoes.append(aceitar, correr);
      if (sala.valor_pedido < 12) trucoAcoes.appendChild(botaoAcao("Aumentar para " + rotuloValor(proximoValor(sala.valor_pedido)), () => responderTruco("aumentar")));
    } else {
      trucoAviso.textContent = `Pediu ${rotuloValor(sala.valor_pedido)}. Esperando resposta…`;
    }
  } else if (minhaVez) {
    trucoAviso.textContent = "Sua vez — jogue uma carta.";
    const prox = proximoValor(sala.valor_atual);
    if (prox) trucoAcoes.appendChild(botaoAcao("Pedir " + rotuloValor(prox), () => pedirTruco(prox)));
  } else {
    trucoAviso.textContent = `Vez de ${nomeDe(sala.vez)}.`;
  }
}

function botaoAcao(texto, aoClicar) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn-sec";
  b.textContent = texto;
  b.addEventListener("click", aoClicar);
  return b;
}
function rotuloValor(v) { return { 1: "truco", 3: "truco", 6: "seis", 9: "nove", 12: "doze" }[v] || v; }
function proximoValor(v) { return { 1: 3, 3: 6, 6: 9, 9: 12 }[v] || null; }

async function jogarCartaTruco(carta) {
  try {
    const { error } = await db.rpc("truco_jogar", { p_sala: trucoSalaAtual, p_carta: carta });
    if (error) throw error;
  } catch (err) {
    mostrarToast(err.message || "Jogada inválida.");
  }
}
async function pedirTruco(valor) {
  try {
    const { error } = await db.rpc("truco_pedir", { p_sala: trucoSalaAtual, p_valor: valor });
    if (error) throw error;
  } catch (err) {
    mostrarToast(err.message || "Não foi possível pedir.");
  }
}
async function responderTruco(acao) {
  try {
    const { error } = await db.rpc("truco_responder", { p_sala: trucoSalaAtual, p_acao: acao });
    if (error) throw error;
  } catch (err) {
    mostrarToast(err.message || "Não foi possível responder.");
  }
}

btnTruco.addEventListener("click", abrirTrucoSalas);
trucoSalasFechar.addEventListener("click", fecharTrucoSalas);
trucoCriarBtn.addEventListener("click", criarSalaTruco);
trucoSairBtn.addEventListener("click", sairDaSalaTruco);
trucoComecarBtn.addEventListener("click", comecarTruco);
trucoFimFechar.addEventListener("click", () => { trucoSalaAtual = null; fecharMesaTruco(); });
btnTrucoVoltar.addEventListener("click", abrirMesaTruco);
modalTrucoSalas.addEventListener("click", (e) => { if (e.target === modalTrucoSalas) fecharTrucoSalas(); });
trucoMesaEl.addEventListener("click", (e) => { if (e.target === trucoMesaEl && trucoSalas.get(trucoSalaAtual)?.status !== "jogando") fecharMesaTruco(); });

/* ---------- Atalhos e sessão ---------- */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!modalGrupo.hidden) fecharNomeGrupo();
  else if (!modalEnquete.hidden) fecharEnquete();
  else if (!modalTrucoSalas.hidden) fecharTrucoSalas();
  else if (!modalPerfil.hidden) fecharPerfil();
  else if (!painelFig.hidden) fecharPainelFig();
  else fecharLateral();
});

db.auth.onAuthStateChange((evento) => {
  if (evento === "SIGNED_OUT" && usuario) encerrarChat();
});

(async function init() {
  montarGradeUsuarios();
  USUARIOS.forEach((nome) => {
    const o = document.createElement("option");
    o.value = nome;
    listaUsuarios.appendChild(o);
  });
  checarServidor();
  // atualiza contagem de prazo e fecha enquetes vencidas
  setInterval(() => {
    if (!usuario) return;
    listaMsgs.querySelectorAll("[data-enquete]").forEach(desenharEnquete);
  }, 30000);
  try {
    const { data } = await db.auth.getSession();
    if (data?.session) await iniciarChat();
  } catch (err) {
    console.error(err);
  }
})();

