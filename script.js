/* =========================================================
   Chat do Grupo — Supabase (Auth + Postgres + Realtime + Storage)
   ========================================================= */

const SUPABASE_URL = "https://dwpysyeihmzdbqdokklz.supabase.co";
const SUPABASE_KEY = "sb_publishable_vAR5k4aH3y-MzP8IQHOHtw_d2z2Godb";
const BUCKET = "chat-arquivos";
const DOMINIO = "@chat-testec.app";
const LIMITE_ARQUIVO = 50 * 1024 * 1024; // 50 MB

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* ---------- Elementos ---------- */
const $ = (id) => document.getElementById(id);
const telaLogin = $("tela-login");
const telaChat = $("tela-chat");
const formLogin = $("form-login");
const loginUsuario = $("login-usuario");
const loginSenha = $("login-senha");
const loginErro = $("login-erro");
const btnEntrar = $("btn-entrar");
const topoNome = $("topo-nome");
const topoMembros = $("topo-membros");
const btnSair = $("btn-sair");
const listaMsgs = $("mensagens");
const msgVazio = $("msg-vazio");
const formMsg = $("form-msg");
const inputTexto = $("input-texto");
const inputArquivo = $("input-arquivo");
const btnAnexar = $("btn-anexar");
const btnEnviar = $("btn-enviar");
const previaArquivo = $("previa-arquivo");
const previaNome = $("previa-nome");
const btnRemoverArquivo = $("btn-remover-arquivo");
const toast = $("toast");

/* ---------- Estado ---------- */
let usuario = null;          // { id, nome }
let arquivoPendente = null;  // File
let canal = null;            // canal realtime
const idsRenderizados = new Set();
const urlsAssinadas = new Map(); // path -> { url, expira }
let ultimoDia = "";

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
  const base = partes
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
  return "📎";
}

function rolarParaFim(suave = false) {
  listaMsgs.scrollTo({ top: listaMsgs.scrollHeight, behavior: suave ? "smooth" : "auto" });
}

function pertoDoFim() {
  return listaMsgs.scrollHeight - listaMsgs.scrollTop - listaMsgs.clientHeight < 120;
}

async function urlDoArquivo(path) {
  const cache = urlsAssinadas.get(path);
  if (cache && cache.expira > Date.now() + 60_000) return cache.url;
  const { data, error } = await db.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error || !data) return null;
  urlsAssinadas.set(path, { url: data.signedUrl, expira: Date.now() + 3600 * 1000 });
  return data.signedUrl;
}

/* ---------- Login ---------- */
formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginErro.hidden = true;
  btnEntrar.disabled = true;
  btnEntrar.textContent = "Entrando…";

  const email = normalizar(loginUsuario.value) + DOMINIO;
  const { error } = await db.auth.signInWithPassword({ email, password: loginSenha.value });

  btnEntrar.disabled = false;
  btnEntrar.textContent = "Entrar";

  if (error) {
    loginErro.textContent = "Usuário ou senha incorretos.";
    loginErro.hidden = false;
    return;
  }
  loginSenha.value = "";
  await iniciarChat();
});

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
  arquivoPendente = null;
  idsRenderizados.clear();
  urlsAssinadas.clear();
  ultimoDia = "";
  listaMsgs.querySelectorAll(".msg, .dia").forEach((el) => el.remove());
  msgVazio.hidden = false;
  atualizarPrevia();
  telaChat.hidden = true;
  telaLogin.hidden = false;
  loginUsuario.focus();
}

/* ---------- Início do chat ---------- */
async function iniciarChat() {
  const { data: sessao } = await db.auth.getSession();
  const user = sessao?.session?.user;
  if (!user) return encerrarChat();

  const { data: perfis, error } = await db.from("chat_perfis").select("id, nome").order("nome");
  if (error) {
    mostrarToast("Erro ao carregar o grupo.");
    return;
  }
  const eu = perfis.find((p) => p.id === user.id);
  if (!eu) {
    mostrarToast("Este usuário não faz parte do grupo.");
    await db.auth.signOut();
    return encerrarChat();
  }

  usuario = { id: user.id, nome: eu.nome };
  topoNome.textContent = eu.nome;
  topoMembros.textContent = perfis.map((p) => p.nome).join(", ");

  telaLogin.hidden = true;
  telaChat.hidden = false;

  await carregarMensagens();
  assinarRealtime();
  inputTexto.focus();
}

async function carregarMensagens() {
  const { data, error } = await db
    .from("chat_mensagens")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    mostrarToast("Erro ao carregar mensagens.");
    return;
  }
  listaMsgs.querySelectorAll(".msg, .dia").forEach((el) => el.remove());
  idsRenderizados.clear();
  ultimoDia = "";
  data.reverse().forEach((m) => renderizarMensagem(m));
  rolarParaFim();
}

function assinarRealtime() {
  if (canal) db.removeChannel(canal);
  canal = db
    .channel("chat-grupo")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_mensagens" }, (payload) => {
      const manter = pertoDoFim() || payload.new.user_id === usuario?.id;
      renderizarMensagem(payload.new);
      if (manter) rolarParaFim(true);
    })
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "chat_mensagens" }, (payload) => {
      const el = listaMsgs.querySelector(`[data-id="${payload.old.id}"]`);
      if (el) el.remove();
      idsRenderizados.delete(payload.old.id);
    })
    .subscribe();
}

/* ---------- Renderização ---------- */
function renderizarMensagem(m) {
  if (idsRenderizados.has(m.id)) return;
  idsRenderizados.add(m.id);
  msgVazio.hidden = true;

  const data = new Date(m.created_at);
  const chaveDia = data.toDateString();
  if (chaveDia !== ultimoDia) {
    ultimoDia = chaveDia;
    const sep = document.createElement("div");
    sep.className = "dia";
    sep.textContent = data.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" });
    listaMsgs.appendChild(sep);
  }

  const minha = m.user_id === usuario?.id;
  const el = document.createElement("div");
  el.className = "msg" + (minha ? " minha" : "");
  el.dataset.id = m.id;

  if (!minha) {
    const autor = document.createElement("div");
    autor.className = "autor";
    autor.textContent = m.autor;
    el.appendChild(autor);
  }

  if (m.arquivo_path) {
    const bloco = document.createElement("div");
    el.appendChild(bloco);
    montarAnexo(bloco, m);
  }

  if (m.conteudo) {
    const texto = document.createElement("div");
    texto.className = "texto";
    texto.textContent = m.conteudo;
    el.appendChild(texto);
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
  el.appendChild(meta);

  listaMsgs.appendChild(el);
}

async function montarAnexo(bloco, m) {
  const tipo = m.arquivo_tipo || "";
  const url = await urlDoArquivo(m.arquivo_path);
  const rolar = pertoDoFim();

  if (!url) {
    bloco.textContent = "⚠️ Arquivo indisponível";
    return;
  }

  if (tipo.startsWith("image/")) {
    const img = document.createElement("img");
    img.className = "anexo-img";
    img.alt = m.arquivo_nome || "imagem";
    img.src = url;
    img.addEventListener("load", () => rolar && rolarParaFim());
    img.addEventListener("click", () => abrirImagem(url));
    bloco.appendChild(img);
  } else if (tipo.startsWith("video/")) {
    const v = document.createElement("video");
    v.className = "anexo-video";
    v.controls = true;
    v.preload = "metadata";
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
  }
}

function abrirImagem(url) {
  const fundo = document.createElement("div");
  fundo.className = "visualizador";
  const img = document.createElement("img");
  img.src = url;
  fundo.appendChild(img);
  fundo.addEventListener("click", () => fundo.remove());
  document.addEventListener(
    "keydown",
    function fechar(e) {
      if (e.key === "Escape") {
        fundo.remove();
        document.removeEventListener("keydown", fechar);
      }
    }
  );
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

/* ---------- Envio ---------- */
function atualizarPrevia() {
  if (arquivoPendente) {
    previaNome.textContent = `📎 ${arquivoPendente.name} (${formatarTamanho(arquivoPendente.size)})`;
    previaArquivo.hidden = false;
  } else {
    previaArquivo.hidden = true;
    previaNome.textContent = "";
  }
}

function definirArquivo(arquivo) {
  if (!arquivo) return;
  if (arquivo.size > LIMITE_ARQUIVO) {
    mostrarToast("Arquivo maior que 50 MB.");
    return;
  }
  arquivoPendente = arquivo;
  atualizarPrevia();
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

// Colar imagem (Ctrl+V) e arrastar arquivo
inputTexto.addEventListener("paste", (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.kind === "file");
  if (item) {
    e.preventDefault();
    definirArquivo(item.getAsFile());
  }
});
["dragenter", "dragover"].forEach((ev) =>
  formMsg.addEventListener(ev, (e) => {
    e.preventDefault();
    formMsg.classList.add("arrastando");
  })
);
["dragleave", "drop"].forEach((ev) =>
  formMsg.addEventListener(ev, (e) => {
    e.preventDefault();
    formMsg.classList.remove("arrastando");
  })
);
formMsg.addEventListener("drop", (e) => definirArquivo(e.dataTransfer?.files?.[0]));

// Enter envia, Shift+Enter quebra linha; textarea cresce
inputTexto.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    formMsg.requestSubmit();
  }
});
inputTexto.addEventListener("input", () => {
  inputTexto.style.height = "auto";
  inputTexto.style.height = Math.min(inputTexto.scrollHeight, 140) + "px";
});

formMsg.addEventListener("submit", async (e) => {
  e.preventDefault();
  const texto = inputTexto.value.trim();
  if (!texto && !arquivoPendente) return;
  if (!usuario) return;

  btnEnviar.disabled = true;
  const registro = { conteudo: texto || null };

  try {
    if (arquivoPendente) {
      const caminho = `${usuario.id}/${Date.now()}_${nomeSeguro(arquivoPendente.name)}`;
      const { error: upErr } = await db.storage
        .from(BUCKET)
        .upload(caminho, arquivoPendente, {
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

    // Mostra na hora (o realtime depois é ignorado pelo controle de ids)
    renderizarMensagem(data);
    rolarParaFim(true);
  } catch (err) {
    console.error(err);
    mostrarToast("Não foi possível enviar a mensagem.");
  } finally {
    btnEnviar.disabled = false;
    inputTexto.focus();
  }
});

/* ---------- Sessão persistente ---------- */
db.auth.onAuthStateChange((evento) => {
  if (evento === "SIGNED_OUT" && usuario) encerrarChat();
});

(async function init() {
  const { data } = await db.auth.getSession();
  if (data?.session) {
    await iniciarChat();
  } else {
    loginUsuario.focus();
  }
})();
