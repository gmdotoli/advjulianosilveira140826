// Menu: inclui "Imóveis" em todas as páginas, entre Divórcio e Áreas
(function(){
  var nav=document.querySelector('header nav');
  if(!nav||nav.querySelector('a[href*="compra-e-venda-de-imoveis"]'))return;
  var areas=nav.querySelector('a[href*="areas-de-atuacao"]');
  if(!areas)return;
  var a=document.createElement('a');
  a.href=areas.getAttribute('href').replace('areas-de-atuacao','compra-e-venda-de-imoveis');
  a.textContent='Imóveis';
  if(location.pathname.indexOf('/compra-e-venda-de-imoveis')===0)a.setAttribute('aria-current','page');
  nav.insertBefore(a,areas);
  var css=document.createElement('style');
  css.textContent='@media(max-width:480px){header nav{flex-wrap:nowrap;gap:0 3.4vw}header nav a{font-size:min(15.5px,3.55vw)}}';
  document.head.appendChild(css);
})();
// Medição do Google Ads. A tag só é carregada depois que a pessoa aceita os cookies.
const GOOGLE_ADS_ID = "AW-18504080027";
const CONVERSAO_WHATSAPP = "";   // cole aqui o código send_to, no formato "AW-18504080027/XXXXXXXX"

const CHAVE = "cookies-medicao";
const base = document.querySelector('script[src$="assets/site.js"]').getAttribute("src").replace("assets/site.js", "");
function lerEscolha() { try { return localStorage.getItem(CHAVE); } catch { return null; } }
function gravarEscolha(v) { try { localStorage.setItem(CHAVE, v); } catch { /* sem armazenamento: vale só nesta página */ } }

let tagAtiva = false;
function ligarTag() {
  if (tagAtiva || !GOOGLE_ADS_ID) return;
  tagAtiva = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  gtag("config", GOOGLE_ADS_ID, { allow_ad_personalization_signals: false });
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + GOOGLE_ADS_ID;
  document.head.append(s);
}
document.addEventListener("click", e => {
  if (tagAtiva && CONVERSAO_WHATSAPP && e.target.closest('a[href*="wa.me"]'))
    gtag("event", "conversion", { send_to: CONVERSAO_WHATSAPP, transport_type: "beacon" });
});

function apagarCookiesDeMedicao() {
  const dominio = location.hostname.replace(/^www\./, "");
  document.cookie.split(";").map(c => c.split("=")[0].trim()).filter(n => n.startsWith("_gcl")).forEach(n => {
    document.cookie = n + "=; Max-Age=0; path=/";
    document.cookie = n + "=; Max-Age=0; path=/; domain=." + dominio;
  });
}
function mostrarAviso() {
  if (document.querySelector(".cookies")) return;
  const d = document.createElement("div");
  d.className = "cookies";
  d.setAttribute("role", "region");
  d.setAttribute("aria-label", "Aviso de cookies");
  d.innerHTML = '<p>Posso usar cookies do Google para saber quais anúncios geram contatos? O site funciona do mesmo jeito se você recusar. <a href="' + base + 'politica-de-privacidade/">Política de privacidade</a></p><div><button type="button" class="botao" data-v="nao">Recusar</button><button type="button" class="botao" data-v="sim">Aceitar</button></div>';
  d.addEventListener("click", e => {
    const v = e.target.dataset.v;
    if (!v) return;
    const estavaAtiva = tagAtiva;
    gravarEscolha(v);
    d.remove();
    if (v === "sim") ligarTag();
    else { apagarCookiesDeMedicao(); if (estavaAtiva) location.reload(); }
  });
  document.body.append(d);
}
const escolha = lerEscolha();
if (escolha === "sim") ligarTag();
else if (escolha !== "nao") mostrarAviso();
document.querySelectorAll(".rever-cookies").forEach(b => b.addEventListener("click", mostrarAviso));

// Verificação "cartório ou Justiça?". Nada é gravado nem enviado pelo site.
document.querySelectorAll("form.verifica").forEach(f => {
  const alvo = f.querySelector(".saida");
  function atualiza() {
    const v = Object.fromEntries(new FormData(f));
    const inv = v.tipo === "inventario";
    f.querySelector(".so-inventario").hidden = !inv;
    f.querySelector(".pergunta-menor").textContent = inv ? "Há herdeiro menor ou incapaz?" : "Há filhos menores ou incapazes?";
    f.querySelector(".pergunta-acordo").textContent = inv ? "Todos os herdeiros estão de acordo?" : "Os dois estão de acordo?";
    let t;
    const d = [];
    if (v.acordo === "nao") {
      t = "O caminho tende a ser a Justiça";
      d.push("Sem acordo, a escritura em cartório não é possível. Se o consenso surgir depois, o caso pode ser reavaliado.");
    } else {
      const cond = v.menor === "sim" || (inv && v.testamento === "sim");
      t = cond ? "Pode ser em cartório, com condições" : "Em princípio, pode ser em cartório";
      if (inv && v.menor === "sim") d.push("O menor ou incapaz precisa receber sua parte em fração ideal de cada bem, com parecer favorável do Ministério Público.");
      if (!inv && v.menor === "sim") d.push("Guarda, convivência e pensão precisam ter sido resolvidas antes na Justiça.");
      if (inv && v.testamento === "sim") d.push("É preciso autorização do juiz, em decisão definitiva, antes da escritura.");
      if (!cond) d.push("O próximo passo é conferir os documentos. A presença de advogado é obrigatória.");
    }
    const sn = x => x === "sim" ? "sim" : "não";
    const msg = "Olá, Dr. Juliano. Vim pelo site.\nAssunto: " + (inv ? "inventário" : "divórcio") +
      "\nTodos de acordo: " + sn(v.acordo) + "\n" + (inv ? "Herdeiro" : "Filho") + " menor ou incapaz: " + sn(v.menor) +
      (inv ? "\nTestamento: " + sn(v.testamento) : "") + "\nMinha cidade: ";
    alvo.querySelector("h3").textContent = t;
    alvo.querySelector(".texto").textContent = d.join(" ");
    alvo.querySelector("a").href = "https://wa.me/5517981045910?text=" + encodeURIComponent(msg);
  }
  f.addEventListener("change", atualiza);
  f.addEventListener("submit", e => e.preventDefault());
  atualiza();
});
