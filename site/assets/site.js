// Medição do Google Ads: preencha os dois campos para ativar. Vazios = nada é carregado.
const GOOGLE_ADS_ID = "";        // exemplo: "AW-123456789"
const CONVERSAO_WHATSAPP = "";   // exemplo: "AW-123456789/AbCdEfGh"

if (GOOGLE_ADS_ID) {
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + GOOGLE_ADS_ID;
  document.head.append(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  gtag("config", GOOGLE_ADS_ID);
  document.addEventListener("click", e => {
    if (CONVERSAO_WHATSAPP && e.target.closest('a[href*="wa.me"]'))
      gtag("event", "conversion", { send_to: CONVERSAO_WHATSAPP });
  });
}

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
