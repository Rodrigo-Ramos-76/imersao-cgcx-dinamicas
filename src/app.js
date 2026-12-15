/* ===== Configuração ===== */
const LOGO_COR = "__LOGO_COR__";
const MARCA = "__MARCA__";
const MODO = "__MODO__"; // "participante" ou "facilitador" (definido no build)
const CFG = {
  url: "__SUPABASE_URL__",
  key: "__SUPABASE_KEY__",
  pollMs: 3000,
  participantes: "" // endereço da página dos participantes; vazio = mesma pasta (index.html)
};

const TEMAS = [
  "Comunicação e alinhamento",
  "Integração e trabalho em equipe",
  "Dados, inovação e IA",
  "Processos e organização",
  "Gestão, liderança e planejamento",
  "Foco no cidadão",
  "Desenvolvimento e visibilidade do time"
];
const COLS = [
  {id:"continuar", nome:"Continuar", cls:"c-continuar", cor:"var(--green)"},
  {id:"parar", nome:"Parar", cls:"c-parar", cor:"var(--red)"},
  {id:"comecar", nome:"Começar", cls:"c-comecar", cor:"var(--blue)"}
];
const VOTOS = [
  {id:"sim", nome:"Sim", cls:"v-sim", cor:"var(--green)"},
  {id:"em parte", nome:"Em parte", cls:"v-emparte", cor:"var(--orange)"},
  {id:"nao", nome:"Não", cls:"v-nao", cor:"var(--red)"}
];
/* Conteúdo fixo de cada tipo de dinâmica */
const TIPOS = {
  sorteio: {rotulo:"Só sorteio de grupos"},
  marcou: {rotulo:"O que mais te marcou (nuvem de palavras)", titulo:"O que mais te marcou hoje?", tempo:"5 min",
    resumo:"Um fechamento rápido do primeiro dia, em uma palavra.",
    passos:[["Responda","Em uma palavra: o que mais te marcou hoje?"],["Se quiser, explique","Escreva uma frase curta dizendo por quê."],["Acompanhe no telão","As palavras formam uma nuvem. Três ou quatro pessoas comentam a sua."]]},
  comunicacao: {rotulo:"Comunicação entre áreas (votação, causas e ações)", titulo:"Comunicação entre áreas", tempo:"20 min",
    resumo:"Temos dificuldade de comunicação e alinhamento em projetos que passam por mais de uma coordenadoria e/ou divisão.",
    passos:[["1 · Reconhecer · 3 min","Vote: o time reconhece essa dificuldade? Sim, em parte ou não. Um voto por aparelho."],["2 · Entender · 8 min","Em grupos mistos, levantem as causas. Envie uma causa por vez, com o número do seu grupo."],["3 · Agir · 9 min","Cada grupo propõe até 2 ações práticas e apresenta em 1 minuto. As ações destacadas alimentam o Começar da próxima dinâmica."]]},
  ccp: {rotulo:"Começar · Continuar · Parar (mural e priorização)", titulo:"O que a CGCX deve começar, continuar e parar para ser mais adaptável em 2027?", tempo:"65 min",
    resumo:"A mesma dinâmica de 2025, para comparar o que mudou.",
    passos:[["1 · Individual · 10 min","No celular, envie suas ideias nas três colunas: Continuar, Parar e Começar. Uma ideia por envio."],["2 · Em grupos · 20 min","Com o mural na tela, agrupem as ideias nos 7 temas e escolham as 3 mais importantes de cada coluna."],["3 · Plenária · 25 min","Cada grupo apresenta. O facilitador destaca os itens escolhidos."],["4 · Priorização · 10 min","Cada pessoa escolhe, no celular, os 3 itens que mais ajudam a CGCX em 2027."]]}
};
const INTERATIVA = t => t !== "sorteio";
const LOCK = '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
const UNLOCK = '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 7.6-1.8" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
const DADO = '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8" cy="8" r="1.7" fill="currentColor"/><circle cx="16" cy="16" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/></svg>';
const ENGRENAGEM = '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.5 7.5 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.4 7.4 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.4-1-2 3.4L6.6 11a7.5 7.5 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.4 7.4 0 0 0 1.7 1l.3 2.5h4l.4-2.5a7.4 7.4 0 0 0 1.7-1l2.4 1 2-3.4zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>';

/* ===== Utilidades ===== */
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toastEl = $("#toast");
let toastT;
function toast(msg){ toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(()=>toastEl.classList.remove("show"), 2800); }
function store(k, v){ try{ if(v===undefined) return JSON.parse(localStorage.getItem("cgcx-din-"+k)); localStorage.setItem("cgcx-din-"+k, JSON.stringify(v)); }catch(e){ return null; } }
function sessaoGet(k){ try{ return sessionStorage.getItem("cgcx-din-"+k); }catch(e){ return null; } }
function sessaoSet(k, v){ try{ v == null ? sessionStorage.removeItem("cgcx-din-"+k) : sessionStorage.setItem("cgcx-din-"+k, v); }catch(e){} }
function unstore(k){ try{ localStorage.removeItem("cgcx-din-"+k); }catch(e){} }
function uid(){ return crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now(); }
function votanteId(){ let id = store("votante"); if(!id){ id = uid(); store("votante", id); } return id; }
function norm(w){ return w.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\p{L}\p{N} -]/gu,"").replace(/\s+/g," "); }
function dataHora(iso){ try{ return new Date(iso).toLocaleString("pt-BR", {day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit"}); }catch(e){ return iso; } }
function baixar(nome, texto){
  const blob = new Blob(["﻿" + texto], {type:"text/csv;charset=utf-8"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove();
}
/* Modal de confirmação (substitui confirm/prompt do navegador) */
function pergunta({titulo, corpo="", ok="Confirmar", cancelar="Cancelar", perigo=false, exigir=null}){
  return new Promise(resolve => {
    const m = $("#modal"), antes = document.activeElement;
    m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true" aria-labelledby="mTit">
      <h2 id="mTit">${esc(titulo)}</h2><div class="mbody">${corpo}</div>
      ${exigir ? `<label for="mExigir">Para confirmar, digite <b>${esc(exigir)}</b></label><input type="text" id="mExigir" autocomplete="off">` : ""}
      <div class="mact"><button class="btn ghost" id="mNao">${esc(cancelar)}</button><button class="btn ${perigo?"perigo":""}" id="mSim" ${exigir?"disabled":""}>${esc(ok)}</button></div></div>`;
    m.classList.add("show");
    const fim = v => { m.classList.remove("show"); m.innerHTML = ""; document.removeEventListener("keydown", tecla, true); try{ antes && antes.focus(); }catch(e){} resolve(v); };
    const tecla = e => {
      if(e.key === "Escape"){ e.stopPropagation(); fim(false); }
      if(e.key === "Tab"){ const f = [...m.querySelectorAll("button:not([disabled]),input")]; const i = f.indexOf(document.activeElement); if(e.shiftKey && i<=0){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey && i===f.length-1){ e.preventDefault(); f[0].focus(); } }
    };
    document.addEventListener("keydown", tecla, true);
    $("#mNao").onclick = () => fim(false);
    $("#mSim").onclick = () => fim(true);
    m.onclick = e => { if(e.target === m) fim(false); };
    const inp = $("#mExigir");
    if(inp){ inp.oninput = () => { $("#mSim").disabled = inp.value.trim() !== exigir; }; inp.onkeydown = e => { if(e.key==="Enter" && !$("#mSim").disabled) fim(true); }; inp.focus(); }
    else $("#mSim").focus();
  });
}
/* Logo animado durante processamentos */
let carregandoN = 0;
async function processando(msg, fn){
  const el = $("#carregando"); carregandoN++;
  el.querySelector("p").textContent = msg || "Processando…"; el.classList.add("show"); el.setAttribute("aria-hidden","false");
  const t0 = Date.now();
  try{ return await fn(); }
  finally{
    const falta = 450 - (Date.now() - t0); if(falta > 0) await new Promise(r => setTimeout(r, falta));
    if(--carregandoN === 0){ el.classList.remove("show"); el.setAttribute("aria-hidden","true"); }
  }
}
const csvq = v => `"${String(v ?? "").replace(/"/g,'""')}"`;

/* ===== Camada de dados ===== */
const ONLINE = /^https:\/\//.test(CFG.url) && !CFG.key.startsWith("__");
const api = {
  async req(path, opt={}){
    const r = await fetch(CFG.url + "/rest/v1/" + path, {...opt, headers: {"apikey": CFG.key, "Content-Type":"application/json", ...(opt.headers||{})}});
    if(!r.ok){ let m = r.status + ""; try{ const j = await r.json(); m = j.message || m; }catch(e){} throw new Error(m); }
    const t = await r.text(); return t ? JSON.parse(t) : null;
  },
  eventos(){ return this.req("imersao_eventos?select=id,codigo,nome,datas,local,atual&order=codigo.desc"); },
  dinamicas(){ return this.req("imersao_dinamicas?select=id,evento_id,codigo,nome,tipo,quando,ordem,aberta,fase&order=ordem.asc,codigo.asc"); },
  respostas(din){ return this.req(`imersao_respostas?select=id,dinamica_id,etapa,tema,grupo,autor,texto,destaque,created_at&dinamica_id=eq.${din}&order=created_at.asc&limit=3000`); },
  votos(din){ return this.req(`imersao_votos?select=resposta_id,votante&dinamica_id=eq.${din}&limit=5000`); },
  enviar(rows){ return this.req("imersao_respostas", {method:"POST", headers:{"Prefer":"return=minimal"}, body: JSON.stringify(rows)}); },
  votar(rows){ return this.req("imersao_votos", {method:"POST", headers:{"Prefer":"return=minimal"}, body: JSON.stringify(rows)}); },
  async rpc(fn, body){ const r = await this.req("rpc/" + fn, {method:"POST", body: JSON.stringify(body)}); if(typeof r === "string" && r.startsWith("erro:")) throw new Error(r.slice(5)); return r; },
  admin(token, acao, id=null, valor=null, dados=null){ return this.rpc("imersao_admin", {p_token:token, p_acao:acao, p_id:id, p_valor:valor, p_dados:dados}); },
  entrar(email, senha){ return this.rpc("imersao_entrar", {p_email:email, p_senha:senha}); },
  cadastrar(nome, email, senha, codigo){ return this.rpc("imersao_cadastrar", {p_nome:nome, p_email:email, p_senha:senha, p_codigo:codigo}); },
  sair(token){ return this.rpc("imersao_sair", {p_token:token}); },
  excluir(token, id, codigo){ return this.rpc("imersao_excluir_dinamica", {p_token:token, p_id:id, p_codigo:codigo}); }
};
/* Modo local (sem servidor): tudo fica neste navegador, para testes */
const SEED_DINS = [
  ["Quebra-gelo · Uma mudança, um aprendizado","sorteio","Dia 1","Bruna e Marina","Duplas com alguém de outra divisão. Com número ímpar, forma-se um trio.","pairs",2,false],
  ["Desafio da torre","sorteio","Dia 1","Bruna e Marina","Grupos de 3 pessoas, de divisões diferentes. \"Nova regra\" troca uma pessoa de cada grupo.","groups",3,true],
  ["O que mais te marcou hoje?","marcou","Fim do Dia 1","Rodrigo","","groups",6,false],
  ["Comunicação entre áreas","comunicacao","Dia 2","Rodrigo, Bruna e Marina","Grupos mistos para levantar causas e propostas.","groups",6,false],
  ["Começar · Continuar · Parar 2026","ccp","Dia 2","Rodrigo, Bruna e Marina","Grupos de 5 a 6 para agrupar as ideias nos 7 temas.","groups",6,false]
];
const SEED_PESSOAS = [["Rodrigo Ramos","Coordenação",1],["Bruna","Coordenação",1],["Marina Hernandes","Coordenação",1],["Thábata","DRE",0],["Amanda","DRE",0],["Victor","DAD",0],["Sueli Galvão","DAD",0],["Larissa","DMQA",0],["Frank","DMQA",0],["Valentina Haag","DPDH",0],["Rodrigo Sene","DPDH",0],["Luciana","DPNA",0],["Gloria","DPNA",0],["Gabriel","DADE",0],["Felipe","DADE",0]];
const local = {
  get(k, def){ const v = store("local-" + k); return v == null ? def : v; },
  set(k, v){ store("local-" + k, v); },
  dins(){
    let d = this.get("dins", null);
    if(!d){ const ev = this.evs()[0]; d = SEED_DINS.map((x,i) => ({id:uid(), evento_id:ev.id, ano:2026, seq:i+1, codigo:"2026-0"+(i+1), nome:x[0], tipo:x[1], quando:x[2], conduzem:x[3], descricao:x[4], ordem:(i+1)*10, aberta:false, fase:"respostas", sorteio_modo:x[5], sorteio_tamanho:x[6], sorteio_troca:x[7], arquivada:false, criado_em:new Date().toISOString()})); this.set("dins", d); }
    return d;
  },
  evs(){
    let e = this.get("eventos", null);
    if(!e){ e = [{id:uid(), ano:2026, seq:1, codigo:"EV2026-01", nome:"Imersão CGCX 2026", datas:"17 e 18/12/2026", local:"Sest/Senat Campinas", atual:true, arquivado:false, criado_em:new Date().toISOString()}]; this.set("eventos", e); }
    return e;
  },
  async eventos(){ return this.evs().filter(e => !e.arquivado); },
  async dinamicas(){ return this.dins().filter(d => !d.arquivada).sort((a,b)=>a.ordem-b.ordem); },
  async respostas(din){ return this.get("respostas", []).filter(r => r.dinamica_id===din && !r.oculto); },
  async votos(din){ return this.get("votos", []).filter(v => v.dinamica_id===din); },
  async enviar(rows){
    const a = this.get("respostas", []), dins = this.dins();
    rows.forEach(r => { const d = dins.find(x=>x.id===r.dinamica_id); if(!d || !d.aberta) throw new Error("dinâmica fechada"); a.push({id:uid(), destaque:false, oculto:false, created_at:new Date().toISOString(), tema:null, grupo:null, ...r, dinamica:d.tipo}); });
    this.set("respostas", a);
  },
  async votar(rows){
    const v = this.get("votos", []), resp = this.get("respostas", []);
    rows.forEach(x => { x.dinamica_id = (resp.find(r=>r.id===x.resposta_id)||{}).dinamica_id; });
    if(v.filter(x => x.votante===rows[0]?.votante && x.dinamica_id===rows[0]?.dinamica_id).length + rows.length > 3) throw new Error("limite de 3 votos");
    this.set("votos", v.concat(rows));
  },
  async entrar(){ return "local"; }, async cadastrar(){ return "local"; }, async sair(){ return "ok"; },
  async excluir(token, id, codigo){
    const dins = this.dins(), d = dins.find(x => x.id===id);
    if(!d || d.codigo !== (codigo||"").trim()) throw new Error("O código digitado não confere");
    const ult = this.get("contador", {}); ult[d.ano] = Math.max(ult[d.ano]||0, ...dins.filter(x=>x.ano===d.ano).map(x=>x.seq)); this.set("contador", ult);
    this.set("dins", dins.filter(x => x.id!==id));
    this.set("respostas", this.get("respostas",[]).filter(x => x.dinamica_id!==id));
    this.set("votos", this.get("votos",[]).filter(x => x.dinamica_id!==id));
    this.set("sorteios", this.get("sorteios",[]).filter(x => x.dinamica_id!==id));
    return "ok";
  },
  async admin(token, acao, id, valor, dados){
    const dins = this.dins(), a = this.get("respostas", []);
    const salvaD = () => this.set("dins", dins), d = dins.find(x => x.id===id);
    switch(acao){
      case "quem": return "Facilitador (modo local)";
      case "destacar": { const r = a.find(x=>x.id===id); if(r) r.destaque = !r.destaque; this.set("respostas", a); return "ok"; }
      case "ocultar": { const r = a.find(x=>x.id===id); if(r) r.oculto = true; this.set("respostas", a); return "ok"; }
      case "abrir": case "fechar": if(d && d.tipo!=="sorteio"){ d.aberta = acao==="abrir"; salvaD(); } return "ok";
      case "fase": if(d){ d.fase = valor; salvaD(); } return "ok";
      case "limpar": this.set("respostas", a.filter(x=>x.dinamica_id!==id)); this.set("votos", this.get("votos",[]).filter(x=>x.dinamica_id!==id)); if(d){ d.fase="respostas"; salvaD(); } return "ok";
      case "ev_listar": return this.evs().map(e => ({...e, n_dinamicas: dins.filter(x=>x.evento_id===e.id).length})).sort((p,q)=>q.ano-p.ano||q.seq-p.seq);
      case "ev_salvar": {
        const evs = this.evs();
        if(!dados || (dados.nome||"").trim().length < 2) throw new Error("Informe o nome do evento");
        if(id){ const e = evs.find(x=>x.id===id); Object.assign(e, {nome:dados.nome.trim(), datas:dados.datas||null, local:dados.local||null}); this.set("eventos", evs); return e; }
        const ano = dados.ano || new Date().getFullYear(), cont = this.get("contador-ev", {}), seq = (cont[ano]||evs.filter(x=>x.ano===ano).length) + 1; cont[ano] = seq; this.set("contador-ev", cont);
        const e = {id:uid(), ano, seq, codigo:"EV"+ano+"-"+String(seq).padStart(2,"0"), nome:dados.nome.trim(), datas:dados.datas||null, local:dados.local||null, atual:false, arquivado:false, criado_em:new Date().toISOString()};
        evs.push(e); this.set("eventos", evs); return e;
      }
      case "ev_atual": { const evs = this.evs(); evs.forEach(e => e.atual = e.id===id); this.set("eventos", evs); return "ok"; }
      case "ev_arquivar": { const evs = this.evs(), e = evs.find(x=>x.id===id); if(e){ e.arquivado = valor==="sim"; if(e.arquivado){ e.atual = false; dins.forEach(x => { if(x.evento_id===id) x.aberta = false; }); salvaD(); } } this.set("eventos", evs); return "ok"; }
      case "ev_excluir": { const evs = this.evs(), e = evs.find(x=>x.id===id); if(!e || e.codigo !== (valor||"").trim()) throw new Error("O código digitado não confere"); if(dins.some(x=>x.evento_id===id)) throw new Error("Exclua ou mova as dinâmicas deste evento antes"); this.set("eventos", evs.filter(x=>x.id!==id)); return "ok"; }
      case "din_listar": { const s = this.get("sorteios", []); return dins.filter(x => !id || x.evento_id===id).map(x => ({...x, n_respostas:a.filter(r=>r.dinamica_id===x.id).length, n_sorteios:s.filter(y=>y.dinamica_id===x.id).length})).sort((p,q)=>p.ano-q.ano||p.ordem-q.ordem); }
      case "din_salvar": {
        if(!dados || (dados.nome||"").trim().length < 2) throw new Error("Informe o nome da dinâmica");
        dados.evento_id = dados.evento_id || (this.evs().find(e=>e.atual)||{}).id;
        if(!dados.evento_id) throw new Error("Escolha o evento da dinâmica");
        if(id){ const e = dins.find(x=>x.id===id); const temResp = a.some(r=>r.dinamica_id===id); Object.assign(e, {...dados, tipo: temResp ? e.tipo : dados.tipo, ano:e.ano, seq:e.seq, codigo:e.codigo}); salvaD(); return e; }
        const ano = dados.ano || (this.evs().find(e=>e.id===dados.evento_id)||{}).ano || new Date().getFullYear(), seq = Math.max(0, this.get("contador", {})[ano] || 0, ...dins.filter(x=>x.ano===ano).map(x=>x.seq)) + 1;
        const n = {id:uid(), ano, seq, codigo: ano + "-" + String(seq).padStart(2,"0"), aberta:false, fase:"respostas", arquivada:false, ordem: Math.max(0,...dins.filter(x=>x.evento_id===dados.evento_id).map(x=>x.ordem)) + 10, sorteio_modo:"groups", sorteio_tamanho:6, sorteio_troca:false, criado_em:new Date().toISOString(), ...dados};
        n.ano = ano; n.seq = seq; n.codigo = ano + "-" + String(seq).padStart(2,"0");
        dins.push(n); salvaD(); return n;
      }
      case "din_arquivar": if(d){ d.arquivada = valor==="sim"; d.aberta = false; salvaD(); } return "ok";
      case "pessoas_listar": { const todas = this.get("pessoas-ev", {}); if(!todas[id]){ todas[id] = this.evs()[0].id === id ? SEED_PESSOAS.map(([n,dv,f],i)=>({id:"p"+i, name:n, div:dv, here:true, fac:!!f})) : []; this.set("pessoas-ev", todas); } return todas[id]; }
      case "pessoas_salvar": { const todas = this.get("pessoas-ev", {}); todas[id] = dados; this.set("pessoas-ev", todas); return "ok"; }
      case "sorteio_confirmar": {
        const s = this.get("sorteios", []), num = s.filter(x=>x.dinamica_id===id).length + 1;
        s.forEach(x => { if(x.dinamica_id===id) x.vigente = false; });
        const cod = d.codigo + "-S" + num;
        s.push({id:uid(), codigo:cod, dinamica_id:id, dinamica:d.codigo + " · " + d.nome, numero:num, modo:dados.modo, tamanho:dados.tamanho, grupos:dados.grupos, total:dados.grupos.flat().length, nova_regra:!!dados.nova_regra, observacao:dados.observacao||null, vigente:true, confirmado_em:new Date().toISOString(), confirmado_por:"Facilitador (modo local)"});
        this.set("sorteios", s); return cod;
      }
      case "sorteios_listar": { const ids = new Set(dins.filter(x => !id || x.evento_id===id).map(x=>x.id)); return this.get("sorteios", []).filter(x => ids.has(x.dinamica_id)).map(x => ({...x, evento_id:(dins.find(y=>y.id===x.dinamica_id)||{}).evento_id})); }
    }
    throw new Error("ação inválida");
  }
};
const db = ONLINE ? api : local;

/* ===== Estado ===== */
const params = new URLSearchParams(location.search);
const S = {
  dins: [], cur: params.get("d") || "", primeira: true,
  passo: "reconhecer", coluna: "continuar", filtroTema: "",
  token: MODO==="facilitador" ? (store("token") || sessaoGet("token") || "") : "", nomeFac: "", authTab: "entrar",
  data: {respostas:[], votos:[]}, prevAberta: null,
  fv: {}, escolha: new Set(), editando: null,
  evs: [], ev: MODO==="facilitador" ? (store("evento-trab") || null) : null, editEv: null
};
if(params.get("passo") && ["reconhecer","entender","agir"].includes(params.get("passo"))) S.passo = params.get("passo");

const dinAtual = () => S.dins.find(d => d.id === S.cur);
const visiveis = () => S.dins.filter(d => !d.arquivada && INTERATIVA(d.tipo));
const eventoAtual = () => S.evs.find(e => e.atual && !e.arquivado);
const eventoTrab = () => S.evs.find(e => e.id === S.ev);
const ABAS_FIXAS = ["sorteio", "cadastro"];
function tituloDe(d){ return INTERATIVA(d.tipo) ? TIPOS[d.tipo].titulo : d.nome; }
function eyebrowDe(d){ return [d.codigo, d.quando].filter(Boolean).join(" · "); }
function setUrl(){
  const d = dinAtual(), u = new URL(location.href);
  if(d) u.searchParams.set("d", d.codigo); else if(ABAS_FIXAS.includes(S.cur)) u.searchParams.set("d", S.cur); else u.searchParams.delete("d");
  history.replaceState(null, "", u);
}
function participantUrl(d){
  const u = new URL(CFG.participantes || "./", location.href); u.search = ""; u.hash = "";
  if(d) u.searchParams.set("d", d.codigo); return u.toString();
}
/* resolve ?d= pelo código (2026-03), pelo id, ou pelo tipo antigo (marcou/comunicacao/ccp) */
function resolverCur(){
  if(MODO==="facilitador"){
    const rel = params.get("rel") && S.dins.find(d => d.codigo === params.get("rel") && !d.arquivada);
    if(rel && !S.relAplicado){ S.relAplicado = true; SO.din = rel.id; store("sorteio-din", rel.id); }
    if(ABAS_FIXAS.includes(S.cur)) return;
    const so = S.dins.find(d => !INTERATIVA(d.tipo) && !d.arquivada && (d.codigo===S.cur || d.id===S.cur));
    if(so){ SO.din = so.id; store("sorteio-din", so.id); S.cur = "sorteio"; return; }
  }
  const vis = visiveis();
  const achado = vis.find(d => d.id===S.cur) || vis.find(d => d.codigo===S.cur) || vis.find(d => d.tipo===S.cur);
  if(achado){ S.cur = achado.id; return; }
  const aberta = vis.find(d => INTERATIVA(d.tipo) && d.aberta);
  S.cur = (MODO==="participante" && aberta ? aberta : vis[0] || {}).id || (MODO==="facilitador" ? "sorteio" : "");
}

/* ===== Dados ao vivo ===== */
let pollT, lastErr = false;
async function refresh(){
  try{
    if(MODO==="facilitador"){
      if(!S.token || !S.nomeFac) return;
      S.evs = await db.admin(S.token, "ev_listar");
      if(!S.evs.some(e => e.id === S.ev && !e.arquivado)){ const e = eventoAtual() || S.evs.find(x => !x.arquivado); trocarEvento(e ? e.id : null, true); }
      S.dins = S.ev ? await db.admin(S.token, "din_listar", S.ev) : [];
    } else {
      const [evs, dins] = await Promise.all([db.eventos(), db.dinamicas()]);
      S.evs = evs; const at = eventoAtual();
      if(S.evAtualId && at && at.id !== S.evAtualId){ S.cur = ""; S.primeira = true; }
      S.evAtualId = at ? at.id : null;
      S.dins = at ? dins.filter(d => d.evento_id === at.id) : [];
    }
    atualizaMarca();
    if(S.primeira || (!S.dins.some(d => d.id===S.cur) && !ABAS_FIXAS.includes(S.cur))){ resolverCur(); setUrl(); }
    S.primeira = false;
    const d = dinAtual();
    if(d && INTERATIVA(d.tipo)){
      const [respostas, votos] = await Promise.all([db.respostas(d.id), d.tipo==="ccp" ? db.votos(d.id) : Promise.resolve([])]);
      if(S.cur === d.id) S.data = {respostas, votos};
    } else S.data = {respostas:[], votos:[]};
    S.carregado = true;
    setStatus(true);
    sinalizar();
    render(false);
  }catch(e){
    if(MODO==="facilitador" && /sessão/i.test(e.message)){ sairFac(); toast("Sua sessão expirou. Entre de novo."); return; }
    setStatus(false, e.message);
    if(!S.carregado) render(true);
  }
}
function trocarEvento(id, silencioso){
  if(S.ev === id) return;
  S.ev = id; store("evento-trab", id); SO.pessoas = null; SO.histAll = []; SO.din = null; S.editando = null;
  if(!ABAS_FIXAS.includes(S.cur)) S.cur = ""; S.primeira = true;
  if(!silencioso){ lastSig = ""; tabsSig = ""; }
}
function atualizaMarca(){
  const e = MODO==="facilitador" ? eventoTrab() : eventoAtual();
  $("#brandMain").textContent = e ? e.nome : "Dinâmicas CGCX";
  if(MODO !== "facilitador") return;
  const sel = $("#evSel"), at = eventoAtual(), opts = S.evs.filter(x => !x.arquivado);
  const html = opts.map(x => `<option value="${x.id}" ${x.id===S.ev?"selected":""}>${esc(x.codigo)} · ${esc(x.nome)}${x.atual?" (atual)":""}</option>`).join("");
  if(sel.dataset.sig !== html){ sel.innerHTML = html || `<option value="">Nenhum evento</option>`; sel.dataset.sig = html; }
  $("#evBox").hidden = !S.nomeFac;
  const aviso = $("#evAviso");
  aviso.hidden = !S.nomeFac || !e || (at && at.id === e.id);
  aviso.textContent = at ? `Participantes seguem ${at.codigo}` : "Nenhum evento definido como atual para os participantes";
}
function setStatus(ok){
  const dot = $("#dot"), t = $("#statusTxt");
  if(!ONLINE){ dot.className = "dot"; t.textContent = "modo local (só este navegador)"; return; }
  dot.className = "dot " + (ok ? "ok" : "err");
  t.textContent = ok ? "ao vivo" : "sem conexão";
  if(!ok && !lastErr && S.carregado) toast("Sem conexão com o servidor. Tentando de novo…");
  lastErr = !ok;
}
function startPoll(){ clearInterval(pollT); refresh(); pollT = setInterval(()=>{ if(!document.hidden) refresh(); }, CFG.pollMs); }
function irPara(id){ S.cur = id; S.escolha.clear(); S.data = {respostas:[], votos:[]}; setUrl(); render(true); startPoll(); window.scrollTo(0,0); }

/* ===== Abas ===== */
let tabsSig = "";
function renderTabs(){
  const tb = $(".tabs"), vis = visiveis();
  const itens = vis.map(d => {
    const ic = d.aberta ? "" : LOCK;
    return {id:d.id, html:`${ic ? ic + " " : ""}${esc(d.nome)}`, title: `${d.codigo} · ${INTERATIVA(d.tipo) ? (d.aberta ? "aberta" : "fechada") : "sorteio de grupos"}`};
  });
  if(MODO==="facilitador"){
    itens.push({id:"sorteio", html:`${DADO} Sorteio de grupos`, title:"Sorteio de grupos, relacionado a uma dinâmica"});
    itens.push({id:"cadastro", html:`${ENGRENAGEM} Cadastro`, title:"Cadastro de dinâmicas e sorteios gravados"});
  }
  const sig = JSON.stringify(itens) + S.cur;
  if(sig !== tabsSig){
    tabsSig = sig;
    tb.innerHTML = itens.map(i => `<button role="tab" data-id="${esc(i.id)}" class="${i.id===S.cur?"on":""}" aria-selected="${i.id===S.cur}" title="${esc(i.title)}">${i.html}</button>`).join("");
    tb.querySelectorAll("button").forEach(b => b.onclick = () => irPara(b.dataset.id));
  }
  const at = tb.querySelector("button.on");
  if(at && tb.scrollWidth > tb.clientWidth){ const l = at.offsetLeft - (tb.clientWidth - at.offsetWidth)/2; if(Math.abs(tb.scrollLeft - l) > 4) tb.scrollTo({left:l, behavior:"smooth"}); }
}

/* ===== Render ===== */
let lastSig = "";
function render(force){
  renderWho();
  const gate = MODO==="facilitador" ? !S.nomeFac : store("identidade") == null;
  $(".tabs").style.display = gate ? "none" : "";
  if(gate){
    if(!force && document.getElementById("gate")) return;
    lastSig = "";
    if(MODO==="facilitador" && !S.nomeFac){ $("#dot").className = "dot"; $("#statusTxt").textContent = ONLINE ? "aguardando login" : "modo local (só este navegador)"; }
    return MODO==="facilitador" ? renderLogin() : renderBoasVindas();
  }
  renderTabs();
  if(MODO === "participante"){
    const d = dinAtual();
    const sig = S.cur + "|" + (d ? d.aberta + "|" + d.fase : (S.carregado ? "x" : "?" + lastErr)) + "|" + !!store("abertura-"+S.cur) + "|" + (d && d.tipo==="ccp" ? S.data.respostas.filter(r=>r.destaque).map(r=>r.id).join(",") : "") + "|" + S.passo + "|" + S.coluna;
    if(!force && sig === lastSig) return;
    lastSig = sig;
    renderParticipante();
  } else {
    const d = dinAtual(), visao = d ? visaoDe(d) : S.cur;
    // telas com formulários só se redesenham quando o facilitador age (para não apagar o que está sendo digitado)
    const estavel = ABAS_FIXAS.includes(S.cur);
    const sig = S.cur + "|" + visao;
    if(estavel && !force && sig === lastSig){ adminBar(); return; }
    lastSig = sig;
    if(S.cur === "cadastro") renderCadastro();
    else if(S.cur === "sorteio") renderSorteio();
    else if(!S.ev && S.carregado) $("#app").innerHTML = `<div class="card"><div class="state-msg"><h2>Nenhum evento cadastrado</h2><p class="hint">Cadastre o primeiro evento na aba Cadastro.</p></div></div>`;
    else if(!d) $("#app").innerHTML = `<div class="card">${estadoCarga()}</div>`;
    else renderTelao(d, visao);
    adminBar();
  }
}
function estadoCarga(){
  return lastErr
    ? `<div class="state-msg"><h2>Sem conexão com o servidor</h2><p class="hint">Confira o Wi-Fi ou os dados móveis. O app tenta de novo a cada 3 segundos.</p><button class="btn" id="retry">Tentar agora</button></div>`
    : S.carregado ? (MODO==="participante" && !eventoAtual() ? `<div class="state-msg"><h2>Nenhum evento em andamento</h2><p class="hint">Aguarde: o facilitador vai abrir o evento.</p></div>` : `<div class="state-msg"><h2>Nenhuma dinâmica disponível</h2><p class="hint">Aguarde: o facilitador vai liberar a próxima dinâmica.</p></div>`) : `<div class="state-msg"><p class="hint">Carregando…</p></div>`;
}
document.addEventListener("click", e => { if(e.target && e.target.id === "retry") refresh(); });

/* ---------- Participante ---------- */
function quemTxt(){ const n = (store("identidade")||{}).nome; return n ? `Suas respostas aparecem como <b>${esc(n)}</b>.` : "Suas respostas são anônimas."; }
function campoErro(id, msg){
  const el = document.getElementById(id); if(!el) return toast(msg);
  el.setAttribute("aria-invalid","true"); el.focus();
  let e = document.getElementById(id + "-err");
  if(!e){ e = document.createElement("div"); e.id = id + "-err"; e.className = "ferr"; e.setAttribute("role","alert"); el.insertAdjacentElement("afterend", e); el.setAttribute("aria-describedby", e.id); }
  e.textContent = msg;
  el.addEventListener("input", () => { el.removeAttribute("aria-invalid"); e.remove(); }, {once:true});
}
function lembrar(t){ const k = "enviados-"+S.cur, a = store(k) || []; a.push(t); store(k, a.slice(-30)); }

function renderParticipante(){
  const app = $("#app"), d = dinAtual();
  if(!d){ app.innerHTML = `<div class="narrow"><div class="card">${estadoCarga()}</div></div>`; return; }
  const T = TIPOS[d.tipo];
  if(!d.aberta){
    const abertas = visiveis().filter(x => x.aberta);
    app.innerHTML = `<div class="narrow"><div class="card locked">
      <div class="bigLock">${LOCK}</div>
      <div class="eyebrow">${esc(eyebrowDe(d))}</div><h1>${esc(d.nome)}</h1>
      <p class="lead">Esta dinâmica ainda está fechada. Ela abre quando o facilitador liberar, e esta tela muda sozinha.</p>
      ${abertas.length ? `<p class="hint">Aberta agora:</p>` + abertas.map(x => `<button class="btn block" data-ir="${x.id}" style="margin-top:8px">${UNLOCK} ${esc(x.nome)}</button>`).join("") : ""}
    </div></div>`;
    app.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => irPara(b.dataset.ir));
    return;
  }
  if(!store("abertura-"+d.id)){ app.innerHTML = `<div class="narrow">${abertura(d, false)}</div>`; $("#comecar").onclick = () => { store("abertura-"+d.id, true); render(true); }; return; }
  let html = `<div class="narrow"><div class="card"><div class="eyebrow">${esc(eyebrowDe(d))}</div><h1>${esc(T.titulo)}</h1>`;
  if(d.tipo === "marcou"){
    html += `<p class="lead">${quemTxt()} Você pode enviar mais de uma vez.</p>
      <label for="palavra">Em uma palavra <span class="hint">(obrigatório)</span></label>
      <input type="text" id="palavra" maxlength="30" autocomplete="off" placeholder="Ex.: conexão">
      <label for="frase">Quer explicar? <span class="hint">(opcional)</span></label>
      <textarea id="frase" maxlength="280" placeholder="O que mais te marcou hoje e por quê"></textarea>
      <div style="margin-top:16px"><button class="btn block" id="enviar">Enviar</button></div>`;
  } else if(d.tipo === "comunicacao"){
    html += `<p class="lead">${esc(T.resumo)}</p>
      <div class="steps">${[["reconhecer","Reconhecer"],["entender","Entender"],["agir","Agir"]].map(([k,n],i) => `<button data-p="${k}" class="${S.passo===k?"on":""}" aria-pressed="${S.passo===k}"><span class="n">Etapa ${i+1}</span>${n}</button>`).join("")}</div>`;
    if(S.passo === "reconhecer"){
      const meu = store("voto-reconhecer-"+d.id);
      html += `<h2>O time reconhece essa dificuldade?</h2>
        <div class="seg vote3">${VOTOS.map(v => `<button data-voto="${v.id}" class="${v.cls} ${meu===v.id?"on":""}">${v.nome}</button>`).join("")}</div>
        <p class="hint" style="margin-top:12px">${meu ? "Seu voto foi registrado. Siga para a etapa 2 quando o facilitador pedir." : "Toque em uma opção. Um voto por aparelho; o resultado aparece no telão só em percentuais."}</p>`;
    } else {
      const ent = S.passo === "entender";
      html += `<h2>${ent ? "Por que ela acontece?" : "O que fazer para evoluir e minimizar o problema?"}</h2>
        <p class="hint">${ent ? "Uma causa por envio. Envie quantas quiser." : "Até 2 ações práticas por grupo. Uma ação por envio."}</p>
        <label for="grupo">Número do grupo <span class="hint">(opcional)</span></label>
        <input type="text" id="grupo" inputmode="numeric" maxlength="2" value="${esc(store("grupo")||"")}" placeholder="Ex.: 3">
        <label for="texto">${ent ? "Causa" : "Ação"}</label>
        <textarea id="texto" maxlength="280" placeholder="${ent ? "Ex.: projeto sem dono claro" : "Ex.: ritual quinzenal entre as divisões envolvidas"}"></textarea>
        <div style="margin-top:16px"><button class="btn block" id="enviar">Enviar</button></div>`;
    }
  } else {
    if(d.fase === "votacao"){
      const dest = S.data.respostas.filter(r => r.destaque);
      html += `<p class="lead"><span class="phase">Priorização</span> Escolha os <b>3 itens</b> que mais ajudam a CGCX em 2027.</p>`;
      if(store("votou-"+d.id)) html += `<div class="empty">Seus votos foram registrados. Obrigado!</div>`;
      else if(!dest.length) html += `<div class="empty">Aguarde: o facilitador está marcando os itens destacados.</div>`;
      else {
        COLS.forEach(c => {
          const it = dest.filter(r => r.etapa===c.id); if(!it.length) return;
          html += `<h2 style="margin-top:16px;color:${c.cor}">${c.nome}</h2>` + it.map(r => `
            <div class="voteitem ${S.escolha.has(r.id)?"on":""}" data-id="${r.id}" role="checkbox" aria-checked="${S.escolha.has(r.id)}" tabindex="0">
              <div class="box">${S.escolha.has(r.id)?"✓":""}</div><div>${esc(r.texto)}${r.tema?`<div class="hint">${esc(r.tema)}</div>`:""}</div></div>`).join("");
        });
        html += `<div style="position:sticky;bottom:12px;margin-top:16px"><button class="btn orange block" id="votar" ${S.escolha.size!==3?"disabled":""}>Confirmar ${S.escolha.size}/3 votos</button></div>`;
      }
    } else if(d.fase === "encerrada"){
      html += `<div class="empty">Dinâmica encerrada. Obrigado pela participação!</div>`;
    } else {
      html += `<p class="lead">${quemTxt()} Envie quantas quiser, uma ideia por envio.</p>
        <label>Coluna</label>
        <div class="seg">${COLS.map(c => `<button data-col="${c.id}" class="${c.cls} ${S.coluna===c.id?"on":""}">${c.nome}</button>`).join("")}</div>
        <label for="tema">Tema <span class="hint">(opcional: o grupo pode classificar depois)</span></label>
        <select id="tema"><option value="">Sem tema</option>${TEMAS.map(t => `<option>${esc(t)}</option>`).join("")}</select>
        <label for="texto">Sua ideia</label>
        <textarea id="texto" maxlength="280" placeholder="O que a CGCX deve ${COLS.find(c=>c.id===S.coluna).nome.toLowerCase()}?"></textarea>
        <div style="margin-top:16px"><button class="btn block" id="enviar">Enviar</button></div>`;
    }
  }
  const mine = store("enviados-"+d.id) || [];
  if(mine.length && !(d.tipo==="ccp" && d.fase!=="respostas")){
    html += `<div class="mine"><div class="hint">Você enviou ${mine.length} resposta(s) neste aparelho:</div><ul>${mine.slice(-5).reverse().map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`;
  }
  html += `<p style="margin-top:18px"><button class="linkbtn" id="verOrient">Ver as orientações da dinâmica</button></p></div></div>`;
  app.innerHTML = html;
  $("#verOrient").onclick = () => { unstore("abertura-"+d.id); render(true); };
  bindParticipante(d);
}

function bindParticipante(d){
  const app = $("#app"), autor = () => (store("identidade")||{}).nome || null;
  app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { S.passo = b.dataset.p; render(true); });
  app.querySelectorAll("[data-col]").forEach(b => b.onclick = () => {
    const txt = $("#texto")?.value || "", tema = $("#tema")?.value || "";
    S.coluna = b.dataset.col; render(true); $("#texto").value = txt; $("#tema").value = tema;
  });
  app.querySelectorAll("[data-voto]").forEach(b => b.onclick = async () => {
    if(store("voto-reconhecer-"+d.id)){ toast("Você já votou neste aparelho."); return; }
    try{ await db.enviar([{dinamica_id:d.id, etapa:"reconhecer", texto:b.dataset.voto, autor:autor()}]); store("voto-reconhecer-"+d.id, b.dataset.voto); toast("Voto registrado!"); render(true); }
    catch(e){ toast("Não foi possível enviar: " + e.message); }
  });
  app.querySelectorAll(".voteitem").forEach(el => {
    const tog = () => {
      const id = el.dataset.id;
      if(S.escolha.has(id)) S.escolha.delete(id);
      else if(S.escolha.size < 3) S.escolha.add(id);
      else { toast("Você já escolheu 3 itens. Desmarque um para trocar."); return; }
      render(true);
    };
    el.onclick = tog; el.onkeydown = e => { if(e.key===" "||e.key==="Enter"){ e.preventDefault(); tog(); } };
  });
  const votar = $("#votar");
  if(votar) votar.onclick = async () => {
    votar.disabled = true; const vid = votanteId();
    try{ await db.votar([...S.escolha].map(id => ({resposta_id:id, votante:vid}))); store("votou-"+d.id, true); S.escolha.clear(); toast("Votos registrados!"); render(true); }
    catch(e){ votar.disabled = false; toast(/limite|duplicate|unique/i.test(e.message) ? "Você já votou neste aparelho." : "Não foi possível votar: " + e.message); }
  };
  const enviar = $("#enviar");
  if(enviar) enviar.onclick = async () => {
    let rows = [], resumo = "";
    if(d.tipo === "marcou"){
      const p = $("#palavra").value.trim(), f = $("#frase").value.trim();
      if(!p){ campoErro("palavra", "Escreva uma palavra para enviar."); return; }
      if(p.split(/\s+/).length > 3){ campoErro("palavra", "Use uma palavra ou expressão curta (até 3 palavras)."); return; }
      rows.push({etapa:"palavra", texto:p}); if(f) rows.push({etapa:"frase", texto:f});
      resumo = p + (f ? " · " + f : "");
    } else if(d.tipo === "comunicacao"){
      const t = $("#texto").value.trim(), g = parseInt($("#grupo").value, 10);
      if(!t){ campoErro("texto", "Escreva sua resposta para enviar."); return; }
      if(g) store("grupo", String(g));
      rows.push({etapa:S.passo, texto:t, grupo:(g>=1 && g<=30) ? g : null});
      resumo = (S.passo==="entender"?"Causa: ":"Ação: ") + t;
    } else {
      const t = $("#texto").value.trim(), tema = $("#tema").value || null;
      if(!t){ campoErro("texto", "Escreva sua ideia para enviar."); return; }
      rows.push({etapa:S.coluna, tema, texto:t});
      resumo = COLS.find(c=>c.id===S.coluna).nome + ": " + t;
    }
    rows.forEach(r => { r.dinamica_id = d.id; r.autor = autor(); });
    enviar.disabled = true;
    try{
      await db.enviar(rows); lembrar(resumo); toast("Enviado! Obrigado.");
      const keepTema = $("#tema")?.value; render(true); if(keepTema !== undefined && $("#tema")) $("#tema").value = keepTema;
    }catch(e){ enviar.disabled = false; toast(/row-level|policy|fechada/i.test(e.message) ? "A dinâmica foi fechada pelo facilitador." : "Não foi possível enviar: " + e.message); }
  };
}

/* ---------- Abertura (orientações) ---------- */
function abertura(d, telao){
  const T = TIPOS[d.tipo], url = participantUrl(d);
  const passos = T.passos.map(([t, x], i) => `<li><span class="num">${i+1}</span><div><b>${esc(t)}</b><div>${esc(x)}</div></div></li>`).join("");
  if(!telao){
    return `<div class="card abertura"><div class="eyebrow">${esc(eyebrowDe(d))} · ${esc(T.tempo)}</div><h1>${esc(T.titulo)}</h1>
      <p class="lead">${esc(T.resumo)}</p><h2>Como funciona</h2><ol class="passos">${passos}</ol>
      <p class="hint">${quemTxt()} Envie quantas respostas quiser.</p>
      <button class="btn block" id="comecar" style="margin-top:8px">Começar</button></div>`;
  }
  return `<div class="abertura tel">
    <div class="ab-main"><div class="eyebrow">${esc(eyebrowDe(d))} · ${esc(T.tempo)}</div><h1>${esc(T.titulo)}</h1>
      <p class="lead big">${esc(T.resumo)}</p><ol class="passos big">${passos}</ol>
      <div class="adm row" style="margin-top:20px">${d.aberta ? `<button class="btn" data-goto="mural">Ir para o mural de respostas</button>` : `<button class="btn orange" data-goto="abrir">${UNLOCK} Abrir dinâmica para os participantes</button>`}</div></div>
    <div class="ab-side"><div class="state ${d.aberta?"ok":""}">${d.aberta ? UNLOCK + " Aberta" : LOCK + " Fechada"}</div>
      <div class="qr big">${qrSvg(url)}</div><b>Aponte a câmera do celular</b><div class="url">${esc(url)}</div>
      <button class="btn ghost small adm" id="copyLink" style="margin-top:8px">Copiar link</button></div>
  </div>`;
}
/* Aviso aos participantes quando uma dinâmica abre */
let avisoT;
function sinalizar(){
  const agora = Object.fromEntries(S.dins.map(d => [d.id, !!d.aberta])), prev = S.prevAberta; S.prevAberta = agora;
  if(MODO !== "participante" || !prev) return;
  S.dins.forEach(d => {
    if(!prev[d.id] && agora[d.id]){
      try{ navigator.vibrate && navigator.vibrate([180, 90, 180]); }catch(e){}
      const atual = dinAtual();
      if(!atual || !atual.aberta || S.cur === d.id){ if(S.cur !== d.id){ S.cur = d.id; S.escolha.clear(); setUrl(); startPoll(); } }
      mostrarAviso(d);
    } else if(prev[d.id] && !agora[d.id] && S.cur === d.id){ toast(`"${d.nome}" foi encerrada pelo facilitador.`); }
  });
}
function mostrarAviso(d){
  let el = $("#aviso");
  if(!el){ el = document.createElement("div"); el.id = "aviso"; el.setAttribute("role","status"); document.body.appendChild(el); }
  el.innerHTML = `<div>${UNLOCK} <b>Dinâmica aberta:</b> ${esc(d.nome)}</div>${S.cur === d.id ? `<button class="btn small" id="avisoOk">Ok</button>` : `<button class="btn small" id="avisoIr">Participar</button>`}`;
  el.className = "show";
  const fechar = () => { el.className = ""; };
  const ir = $("#avisoIr"); if(ir) ir.onclick = () => { fechar(); irPara(d.id); };
  const ok = $("#avisoOk"); if(ok) ok.onclick = fechar;
  clearTimeout(avisoT); avisoT = setTimeout(fechar, 12000);
}

/* ---------- Telão (facilitador) ---------- */
function qrSvg(text){ try{ const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({cellSize:4, margin:2, scalable:true}); }catch(e){ return ""; } }
function visaoDe(d){ return S.fv[d.id] || (d.aberta ? "mural" : "orient"); }
function headTelao(d, sub){
  const url = participantUrl(d), n = S.data.respostas.filter(r => !(d.tipo==="marcou" && r.etapa==="frase")).length;
  return `<div class="banner ${ONLINE?"":"show"}">Modo local: o app não está ligado ao servidor. As respostas ficam só neste navegador (para testar, abra a página dos participantes neste mesmo navegador).</div>
  <div class="tel-head">
    <div><div class="eyebrow">${esc(eyebrowDe(d))}</div><h1>${esc(tituloDe(d))}</h1><div class="counter">${sub || `<b>${n}</b> resposta(s)`}</div></div>
    <div class="qrbox"><div class="qr">${qrSvg(url)}</div><div><b>Responda aqui</b><div class="url">${esc(url)}</div>
      <div class="row" style="margin-top:8px"><button class="btn ghost small" id="copyLink">Copiar link</button></div></div></div>
  </div>`;
}
function autorChip(r){ return `<span class="hint">${r.autor ? esc(r.autor) : "Anônimo"}</span>`; }
function admTools(r){ return `<span class="adm"><button data-act="destacar" data-id="${r.id}" title="Destacar">${r.destaque?"★":"☆"}</button><button data-act="ocultar" data-id="${r.id}" title="Ocultar do mural">✕</button></span>`; }
function renderTelao(d, visao){
  const app = $("#app"), R = S.data.respostas;
  let html = `<div class="adminbar" id="adminbar"></div>`;
  if(visao === "orient"){ app.innerHTML = html + abertura(d, true); bindTelao(d); return; }
  if(d.tipo === "marcou"){
    const freq = {};
    R.filter(r => r.etapa==="palavra").forEach(r => { const k = norm(r.texto); if(!k) return; freq[k] = freq[k] || {t:r.texto.trim(), n:0}; freq[k].n++; });
    const words = Object.values(freq).sort((a,b)=>b.n-a.n).slice(0,80), max = words[0]?.n || 1;
    const cores = ["var(--navy)","var(--blue)","#0F8FBF","#B86E00","var(--green)"];
    html += headTelao(d, `<b>${R.filter(r=>r.etapa==="palavra").length}</b> palavra(s) enviada(s)`);
    const mix = words.map((w,i)=>({...w,i})).sort((a,b)=> (a.t.length*7 + a.i*13) % 11 - (b.t.length*7 + b.i*13) % 11);
    html += `<div class="grid2"><div class="card"><h2>Nuvem de palavras</h2><div class="cloud">${
      words.length ? mix.map(w => `<span style="font-size:${Math.round(22 + 58*Math.sqrt(w.n/max))}px;color:${cores[w.i%cores.length]}" title="${w.n}">${esc(w.t)}</span>`).join("") : `<div class="empty">As palavras aparecem aqui assim que chegarem.</div>`
    }</div></div><div class="card"><h2>Por quê</h2><div style="display:flex;flex-direction:column;gap:10px;max-height:62vh;overflow:auto">${
      R.filter(r=>r.etapa==="frase").slice().reverse().map(r => `<div class="note ${r.destaque?"star":""}">${esc(r.texto)}<div class="meta">${autorChip(r)}${admTools(r)}</div></div>`).join("") || `<div class="empty">As frases aparecem aqui.</div>`
    }</div></div></div>`;
  } else if(d.tipo === "comunicacao"){
    const votos = R.filter(r=>r.etapa==="reconhecer"), tot = votos.length || 1;
    html += headTelao(d, `<b>${votos.length}</b> voto(s) · <b>${R.filter(r=>r.etapa==="entender").length}</b> causa(s) · <b>${R.filter(r=>r.etapa==="agir").length}</b> ação(ões)`);
    html += `<div class="card" style="margin-bottom:16px"><h2>1 · O time reconhece essa dificuldade?</h2><div class="bars">${
      VOTOS.map(v => { const n = votos.filter(x=>x.texto===v.id).length, pct = votos.length ? Math.round(100*n/tot) : 0;
        return `<div class="bar"><div>${v.nome}</div><div class="track"><div class="fill" style="width:${pct}%;background:${v.cor}"></div></div><div>${pct}%</div></div>`; }).join("")
    }</div><p class="hint" style="margin-top:14px">${votos.length} voto(s). Dado de 2025: comunicação e alinhamento foi o tema mais citado no Começar · Continuar · Parar, com 17 dos 56 itens.</p></div>`;
    html += `<div class="cols" style="grid-template-columns:1fr 1fr">` + [["entender","2 · Por que acontece?","var(--blue)"],["agir","3 · O que fazer?","var(--green)"]].map(([e,t,c]) => {
      const it = R.filter(r=>r.etapa===e).slice().sort((a,b)=> (b.destaque-a.destaque) || ((a.grupo||99)-(b.grupo||99)));
      return `<div class="col" style="--c:${c}"><div class="ch">${t}<span>${it.length}</span></div><div class="cb">${
        it.map(r => `<div class="note ${r.destaque?"star":""}">${esc(r.texto)}<div class="meta">${r.grupo?`<span class="chip">Grupo ${r.grupo}</span>`:""}${autorChip(r)}${r.destaque?`<span class="chip o">★ destaque</span>`:""}${admTools(r)}</div></div>`).join("") || `<div class="empty">Aguardando respostas.</div>`
      }</div></div>`; }).join("") + `</div>`;
  } else {
    const cont = {}; S.data.votos.forEach(v => cont[v.resposta_id] = (cont[v.resposta_id]||0)+1);
    const votantes = new Set(S.data.votos.map(v=>v.votante)).size;
    const faseNome = {respostas:"Respostas e mural", votacao:"Priorização aberta", encerrada:"Encerrada"}[d.fase];
    html += headTelao(d, `<span class="phase">${faseNome}</span> &nbsp; <b>${R.length}</b> ideia(s)${d.fase!=="respostas"?` · <b>${votantes}</b> pessoa(s) votaram`:""}`);
    if(d.fase === "respostas"){
      const porTema = {}; R.forEach(r => { const k = r.tema || "Sem tema"; porTema[k] = (porTema[k]||0)+1; });
      html += `<div class="temas"><button data-tema="" class="${S.filtroTema===""?"on":""}">Todos os temas</button>${
        [...TEMAS, "Sem tema"].map(t => `<button data-tema="${esc(t)}" class="${S.filtroTema===t?"on":""}">${esc(t)} · ${porTema[t]||0}</button>`).join("")}</div>`;
      const vis = R.filter(r => !S.filtroTema || (r.tema || "Sem tema") === S.filtroTema);
      html += `<div class="cols">` + COLS.map(c => {
        const it = vis.filter(r=>r.etapa===c.id).slice().sort((a,b)=> (b.destaque-a.destaque) || String(a.tema||"~").localeCompare(String(b.tema||"~")));
        return `<div class="col" style="--c:${c.cor}"><div class="ch">${c.nome}<span>${it.length}</span></div><div class="cb">${
          it.map(r => `<div class="note ${r.destaque?"star":""}">${esc(r.texto)}<div class="meta">${r.tema?`<span class="chip">${esc(r.tema)}</span>`:""}${autorChip(r)}${r.destaque?`<span class="chip o">★ destaque</span>`:""}${admTools(r)}</div></div>`).join("") || `<div class="empty">Aguardando ideias.</div>`
        }</div></div>`; }).join("") + `</div>`;
    } else {
      const dest = R.filter(r=>r.destaque).map(r => ({...r, n: cont[r.id]||0})).sort((a,b)=>b.n-a.n), maxN = dest[0]?.n || 1;
      html += `<div class="cols">` + COLS.map(c => {
        const it = dest.filter(r=>r.etapa===c.id), tv = it.reduce((s,r)=>s+r.n,0);
        return `<div class="col" style="--c:${c.cor}"><div class="ch">${c.nome}<span>${tv} ${tv===1?"voto":"votos"}</span></div><div class="cb">${
          it.map((r,i) => `<div class="note ${i<3&&r.n?"star":""}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="chip ${i<3&&r.n?"o":""}" style="font-size:16px">${r.n}</span><div style="flex:1">${esc(r.texto)}</div></div>
            <div style="background:#E8EEF7;border-radius:6px;height:8px;margin-top:8px"><div style="height:100%;border-radius:6px;background:${c.cor};width:${Math.round(100*r.n/maxN)}%"></div></div>
            <div class="meta">${r.tema?`<span class="chip">${esc(r.tema)}</span>`:""}</div></div>`).join("") || `<div class="empty">Nenhum item destacado nesta coluna.</div>`
        }</div></div>`; }).join("") + `</div>`;
    }
  }
  app.innerHTML = html;
  bindTelao(d);
}
function bindTelao(d){
  const app = $("#app");
  app.querySelectorAll("[data-goto]").forEach(b => b.onclick = async () => {
    if(b.dataset.goto === "abrir"){ S.fv[d.id] = "orient"; await processando("Abrindo a dinâmica…", () => adm("abrir", d.id)); toast("Dinâmica aberta. Os participantes foram avisados."); }
    else { S.fv[d.id] = "mural"; render(true); }
  });
  const cl = $("#copyLink"); if(cl) cl.onclick = async () => { try{ await navigator.clipboard.writeText(participantUrl(d)); toast("Link copiado."); }catch(e){ toast(participantUrl(d)); } };
  app.querySelectorAll("[data-tema]").forEach(b => b.onclick = () => { S.filtroTema = b.dataset.tema; render(true); });
  app.querySelectorAll("[data-act]").forEach(b => b.onclick = async () => {
    if(b.dataset.act==="ocultar" && !await pergunta({titulo:"Ocultar esta resposta?", corpo:"<p>Ela sai do mural e do telão. Continua guardada no banco.</p>", ok:"Ocultar"})) return;
    adm(b.dataset.act, b.dataset.id);
  });
}

/* ---------- Barra do facilitador ---------- */
function adminBar(){
  const bar = $("#adminbar"), d = dinAtual(); if(!bar || !S.token || !d) return;
  const visao = visaoDe(d), vistas = [["orient","Orientações"],["mural","Respostas"]];
  let h = `<span class="codechip">${esc(d.codigo)}</span>`;
  h += `<button class="btn small ${d.aberta ? "ghost" : "orange"}" id="abrirFechar">${d.aberta ? LOCK + " Fechar dinâmica" : UNLOCK + " Abrir dinâmica"}</button><span class="phase ${d.aberta?"ok":""}">${d.aberta ? "Aberta" : "Fechada"}</span>`;
  h += `<span class="viewseg" role="group" aria-label="Tela">${vistas.map(([v,n]) => `<button class="btn small ${visao===v?"":"ghost"}" data-visao="${v}" aria-pressed="${visao===v}">${n}</button>`).join("")}</span>`;
  h += `<span class="spacer"></span>`;
  if(d.tipo === "ccp" && visao === "mural"){
    h += `<span class="hint">Fase</span><span class="grp" role="group" aria-label="Fase da dinâmica">` + [["respostas","1 · Respostas"],["votacao","2 · Priorização"],["encerrada","3 · Encerrada"]].map(([f,n]) =>
      `<button class="btn small ${d.fase===f?"":"ghost"}" data-fase="${f}" aria-pressed="${d.fase===f}">${n}</button>`).join("") + `</span>`;
  }
  h += `<button class="btn small ghost" id="csv">Exportar respostas (CSV)</button><button class="btn small ghost danger" id="limpar" title="Apaga de vez as respostas desta dinâmica">Apagar respostas</button>`;
  bar.innerHTML = h;
  bar.querySelectorAll("[data-visao]").forEach(b => b.onclick = () => { S.fv[d.id] = b.dataset.visao; render(true); });
  bar.querySelectorAll("[data-fase]").forEach(b => b.onclick = async () => {
    if(b.dataset.fase==="votacao" && !S.data.respostas.some(r=>r.destaque)){ toast("Destaque (☆) os itens escolhidos pelos grupos antes de abrir a priorização."); return; }
    await processando("Mudando a fase…", () => adm("fase", d.id, b.dataset.fase));
  });
  const af = $("#abrirFechar"); if(af) af.onclick = async () => {
    if(d.aberta && !await pergunta({titulo:`Fechar ${d.codigo}?`, corpo:`<p>"${esc(d.nome)}" deixa de aceitar respostas e os celulares voltam a mostrar o cadeado. As respostas já enviadas continuam guardadas.</p>`, ok:"Fechar dinâmica"})) return;
    if(!d.aberta) S.fv[d.id] = "orient";
    await processando(d.aberta ? "Fechando a dinâmica…" : "Abrindo a dinâmica…", () => adm(d.aberta ? "fechar" : "abrir", d.id));
    toast(d.aberta ? "Dinâmica fechada." : "Dinâmica aberta. Os participantes foram avisados.");
  };
  const cs = $("#csv"); if(cs) cs.onclick = () => processando("Gerando o CSV…", exportCsv);
  const lp = $("#limpar"); if(lp) lp.onclick = async () => {
    if(!await pergunta({titulo:`Apagar as respostas de ${d.codigo}?`, corpo:`<p>Isto apaga <b>de vez</b> todas as respostas${d.tipo==="ccp"?" e votos":""} de "${esc(d.nome)}". Não dá para desfazer. Exporte o CSV antes.</p>`, ok:"Apagar respostas", perigo:true, exigir:"APAGAR"})) return;
    await processando("Apagando respostas…", () => adm("limpar", d.id));
  };
}
async function adm(acao, id, valor, dados){
  try{ const r = await db.admin(S.token, acao, id || null, valor || null, dados || null); await refresh(); return r; }
  catch(e){
    if(/sessão/i.test(e.message)){ sairFac(); toast("Sua sessão expirou. Entre de novo."); return; }
    toast("Não foi possível: " + e.message); throw e;
  }
}

/* ---------- CSV de respostas (todas as dinâmicas) ---------- */
async function exportCsv(){
  try{
    const inter = S.dins.filter(d => INTERATIVA(d.tipo));
    const nomes = {palavra:"Palavra", frase:"Frase", reconhecer:"Reconhecer (voto)", entender:"Entender (causa)", agir:"Agir (ação)", continuar:"Continuar", parar:"Parar", comecar:"Começar"};
    const linhas = [["Código","Dinâmica","Etapa/Coluna","Tema","Grupo","Autor","Texto","Destaque","Votos na priorização","Enviado em"].map(csvq).join(";")];
    for(const d of inter){
      const [rs, vs] = await Promise.all([db.respostas(d.id), d.tipo==="ccp" ? db.votos(d.id) : Promise.resolve([])]);
      const cont = {}; vs.forEach(v => cont[v.resposta_id] = (cont[v.resposta_id]||0)+1);
      rs.forEach(r => linhas.push([d.codigo, d.nome, nomes[r.etapa]||r.etapa, r.tema, r.grupo, r.autor || "Anônimo", r.texto, r.destaque?"sim":"", d.tipo==="ccp" && r.destaque ? (cont[r.id]||0) : "", new Date(r.created_at).toLocaleString("pt-BR")].map(csvq).join(";")));
    }
    baixar("imersao-cgcx-respostas.csv", linhas.join("\r\n")); toast("CSV exportado.");
  }catch(e){ toast("Não foi possível exportar: " + e.message); }
}

/* ===================== SORTEIO DE GRUPOS ===================== */
const DIVS = ["Coordenação","DRE","DAD","DMQA","DPDH","DPNA","DADE","Outra"];
const GCORES = ["#2D61B4","#1EB5E8","#E8930C","#2E8B57","#8E44AD","#C0392B","#16A085","#D35400","#34495E","#B8860B","#1A4278","#7F8C8D"];
const FUN = [["🚀","Foguete"],["🦄","Unicórnio"],["🐙","Polvo"],["🌵","Cacto"],["🍕","Pizza"],["🦊","Raposa"],["🎸","Guitarra"],["🐢","Tartaruga"],["🌈","Arco-íris"],["🍉","Melancia"],["🦜","Papagaio"],["⚡","Raio"],["🐝","Abelha"],["🍩","Rosquinha"],["🦖","Dinossauro"],["🎈","Balão"]];
const WAIT = ["🥁","🎲","👀","🤔","✨","🍀","🎯","😬","🙈","🔮","🤞","⏳"];
const PARTY = ["🎉","🥳","✨","🎊","⭐","💙","🙌","🤩"];
const SO = {pessoas:null, hist:{}, histAll:[], fx: Object.assign({secs:5, sound:true}, store("sorteio-fx") || {}), drafts: store("sorteio-rascunhos") || {}, din: store("sorteio-din") || null};
const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const shuffle = a => { for(let i=a.length-1;i>0;i--){ const j = rnd(i+1); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const pessoa = id => (SO.pessoas||[]).find(p => p.id===id);
function modoDe(d){ return draftDe(d).modo; }
function draftDe(d){
  if(!SO.drafts[d.id]) SO.drafts[d.id] = {size:d.sorteio_tamanho||6, modo:d.sorteio_modo||"groups", withFac:false, avoid:true, groups:null, emo:null, moved:[], after:false, confirmado:null};
  if(!SO.drafts[d.id].modo) SO.drafts[d.id].modo = d.sorteio_modo || "groups";
  return SO.drafts[d.id];
}
function salvarRascunhos(){ store("sorteio-rascunhos", SO.drafts); store("sorteio-fx", SO.fx); }
let salvarPessoasT;
function salvarPessoas(){
  clearTimeout(salvarPessoasT);
  salvarPessoasT = setTimeout(async () => {
    try{ await db.admin(S.token, "pessoas_salvar", S.ev, null, SO.pessoas); $("#salvoPessoas") && ($("#salvoPessoas").textContent = "Lista salva no servidor"); }
    catch(e){ toast("Não foi possível salvar a lista: " + e.message); }
  }, 700);
  const s = $("#salvoPessoas"); if(s) s.textContent = "Salvando…";
}
async function carregarSorteio(d){
  try{
    if(!SO.pessoas) SO.pessoas = await db.admin(S.token, "pessoas_listar", S.ev);
    SO.histAll = await db.admin(S.token, "sorteios_listar", S.ev); SO.erroCarga = null;
  }catch(e){ SO.erroCarga = e.message; }
}
/* Pares que já trabalharam juntos nos sorteios vigentes das outras dinâmicas */
function paresAntes(d){
  const s = new Set(), add = g => { for(let i=0;i<g.length;i++) for(let j=i+1;j<g.length;j++) s.add([g[i],g[j]].sort().join("|")); };
  SO.histAll.filter(h => h.vigente && h.dinamica_id !== d.id).forEach(h => h.grupos.forEach(g => add(g.map(p => p.id))));
  Object.entries(SO.drafts).forEach(([k, dr]) => { if(k !== d.id && dr.groups && !dr.confirmado) dr.groups.forEach(add); });
  return s;
}
function custo(groups, prev, avoid){
  let c = 0;
  for(const g of groups) for(let i=0;i<g.length;i++) for(let j=i+1;j<g.length;j++){
    const a = pessoa(g[i]), b = pessoa(g[j]);
    if(a && b && a.div === b.div) c += 10;
    if(avoid && prev.has([g[i],g[j]].sort().join("|"))) c += 4;
  }
  return c;
}
function noSorteio(dr){ return (SO.pessoas||[]).filter(p => p.here && p.name.trim() && (dr.withFac || !p.fac)); }
function nGrupos(d, dr, n){ return modoDe(d)==="pairs" ? Math.max(1, Math.floor(n/2)) : Math.max(1, Math.round(n/Math.max(2, dr.size))); }
function sortear(d){
  const dr = draftDe(d), ppl = noSorteio(dr), n = ppl.length;
  if(n < 2){ toast("São precisas pelo menos 2 pessoas presentes."); return false; }
  const g = nGrupos(d, dr, n);
  const byDiv = {}; for(const p of ppl) (byDiv[p.div] = byDiv[p.div] || []).push(p.id);
  const order = shuffle(Object.values(byDiv).map(shuffle)).sort((a,b)=>b.length-a.length).flat();
  let groups = Array.from({length:g}, () => []); order.forEach((id,i) => groups[i%g].push(id));
  const prev = paresAntes(d);
  let cur = custo(groups, prev, dr.avoid), best = groups.map(x=>x.slice()), bestC = cur;
  for(let it=0; it<4000 && g>1; it++){
    const a = rnd(g); let b = rnd(g-1); if(b>=a) b++;
    const i = rnd(groups[a].length), j = rnd(groups[b].length);
    [groups[a][i], groups[b][j]] = [groups[b][j], groups[a][i]];
    const c = custo(groups, prev, dr.avoid);
    if(c <= cur){ cur = c; if(c < bestC){ bestC = c; best = groups.map(x=>x.slice()); } }
    else [groups[a][i], groups[b][j]] = [groups[b][j], groups[a][i]];
  }
  dr.groups = best.map(shuffle); dr.emo = shuffle(FUN.map((_,i)=>i)); dr.moved = []; dr.after = false; dr.confirmado = null;
  salvarRascunhos(); return true;
}
function novaRegra(d){
  const dr = draftDe(d), gs = dr.groups; if(!gs || gs.length < 2) return;
  const pick = gs.map(g => g.splice(rnd(g.length), 1)[0]);
  pick.forEach((id,i) => gs[(i+1)%gs.length].push(id));
  dr.moved = pick; dr.after = true; dr.confirmado = null; salvarRascunhos(); renderSorteio(d); toast("Uma pessoa de cada grupo mudou de grupo.");
}
const rotulo = (d,i) => (modoDe(d)==="pairs" ? "Dupla " : "Grupo ") + (i+1);
function gruposHTML(d, dr){
  return dr.groups.map((g,i) => {
    const divs = g.map(id => pessoa(id)?.div), dup = divs.filter((x,k) => divs.indexOf(x) !== k);
    const unid = modoDe(d)==="pairs" && g.length===3 ? "trio" : g.length + " pessoas";
    const f = FUN[(dr.emo && dr.emo[i]!=null ? dr.emo[i] : i) % FUN.length];
    return `<div class="g" style="--c:${GCORES[i%GCORES.length]}"><h3><b><span class="emo">${f[0]}</span> ${rotulo(d,i)}</b><span>${unid}</span></h3><div class="fun">Time ${f[1]}</div><ul>${g.map(id => { const p = pessoa(id); if(!p) return ""; const mv = dr.moved.includes(id); return `<li><span class="${mv?"moved":""}">${esc(p.name)}${mv?" ↻":""}</span><span class="tag">${esc(p.div)}</span></li>`; }).join("")}</ul>${dup.length?`<div class="warn">Mais de uma pessoa de ${esc([...new Set(dup)].join(", "))}</div>`:""}</div>`;
  }).join("");
}
function histHTML(d){
  const hs = SO.histAll.filter(h => h.dinamica_id === d.id).slice().reverse();
  if(!hs.length) return `<p class="hint">Nenhum resultado gravado ainda para ${esc(d.codigo)}.</p>`;
  return hs.map(h => `<details class="hist"><summary><span class="codechip">${esc(h.codigo)}</span>${h.vigente ? `<span class="phase ok">Vigente</span>` : `<span class="phase">Substituído</span>`}<span class="hint">${dataHora(h.confirmado_em)} · por ${esc(h.confirmado_por || "—")} · ${h.grupos.length} ${h.modo==="pairs"?"duplas":"grupos"}, ${h.total} pessoas${h.nova_regra?" · após nova regra":""}</span></summary>
    <div class="ggrid">${h.grupos.map((g,i) => `<div class="g" style="--c:${GCORES[i%GCORES.length]}"><h3><b>${h.modo==="pairs"?"Dupla":"Grupo"} ${i+1}</b><span>${g.length}</span></h3><ul>${g.map(p => `<li><span>${esc(p.nome)}</span><span class="tag">${esc(p.div||"")}</span></li>`).join("")}</ul></div>`).join("")}</div>
    <div class="sbar"><button class="btn small ghost" data-hist-tela="${h.id}">Mostrar no telão</button><button class="btn small ghost" data-hist-usar="${h.id}">Usar como sorteio atual</button></div></details>`).join("");
}
function dinSorteio(){
  const opts = S.dins.filter(d => !d.arquivada);
  let d = opts.find(x => x.id === SO.din);
  if(!d){ d = opts.find(x => !INTERATIVA(x.tipo)) || opts[0]; SO.din = d ? d.id : null; }
  return d;
}
function renderSorteio(){
  const app = $("#app");
  if(!SO.pessoas && SO.erroCarga){
    app.innerHTML = `<div class="card"><div class="state-msg"><h2>Não foi possível carregar o sorteio</h2><p class="hint">${esc(SO.erroCarga)}</p><button class="btn" id="retrySort">Tentar de novo</button></div></div>`;
    $("#retrySort").onclick = () => { SO.erroCarga = null; renderSorteio(); };
    return;
  }
  if(!SO.pessoas){
    app.innerHTML = `<div class="card"><div class="state-msg"><p class="hint">Carregando o sorteio…</p></div></div>`;
    processando("Carregando o sorteio…", () => carregarSorteio()).then(() => { if(S.cur==="sorteio"){ lastSig=""; render(true); } });
    return;
  }
  const d = dinSorteio();
  if(!d){ app.innerHTML = `<div class="card"><div class="state-msg"><h2>Nenhuma dinâmica cadastrada</h2><p class="hint">Cadastre uma dinâmica na aba Cadastro para relacionar o sorteio.</p></div></div>`; return; }
  const opts = S.dins.filter(x => !x.arquivada).slice().sort((p,q) => p.ano-q.ano || p.ordem-q.ordem);
  const dr = draftDe(d), n = noSorteio(dr).length, g = nGrupos(d, dr, n), pares = dr.modo === "pairs";
  const tam = n ? `${g} ${pares ? (g===1?"dupla":"duplas") : (g===1?"grupo":"grupos")} de ${Math.floor(n/g)}${n%g?" a "+(Math.floor(n/g)+1):""}` : "";
  const conf = dr.confirmado ? SO.histAll.find(h => h.codigo === dr.confirmado) : null;
  const here = (SO.pessoas||[]).filter(p => p.here && p.name.trim()), cdiv = {}; here.forEach(p => cdiv[p.div] = (cdiv[p.div]||0)+1);
  app.innerHTML = `
  <div class="sort">
    <section class="card" aria-live="polite">
      <div class="eyebrow">Sorteio de grupos</div>
      <div class="relac">
        <label for="selDin">Relacionar à dinâmica</label>
        <select id="selDin">${opts.map(x => `<option value="${x.id}" ${x.id===d.id?"selected":""}>${esc(x.codigo)} · ${esc(x.nome)}${INTERATIVA(x.tipo)?"":" (só sorteio)"}</option>`).join("")}</select>
        <p class="hint">${[d.quando, d.conduzem ? "Conduzem: " + d.conduzem : ""].filter(Boolean).map(esc).join(" · ")}${d.descricao ? "<br>" + esc(d.descricao) : ""}</p>
      </div>
      <div class="opts">
        <label>Formato <select id="modo"><option value="groups" ${!pares?"selected":""}>Grupos</option><option value="pairs" ${pares?"selected":""}>Duplas</option></select></label>
        ${pares ? `<span class="hint">Com número ímpar, forma-se um trio</span>` : `<label>Pessoas por grupo <input type="number" id="size" min="2" max="12" value="${dr.size}"></label>`}
        <label><input type="checkbox" id="withFac" ${dr.withFac?"checked":""}> Facilitadores participam</label>
        <label><input type="checkbox" id="avoid" ${dr.avoid?"checked":""}> Evitar repetir quem já ficou junto</label>
        <label>Suspense <select id="secs">${[3,5,8,10].map(x=>`<option value="${x}" ${SO.fx.secs==x?"selected":""}>${x} s</option>`).join("")}</select></label>
        <label><input type="checkbox" id="sound" ${SO.fx.sound?"checked":""}> Som</label>
      </div>
      <p class="hint" style="margin-top:12px"><b>${n}</b> ${n===1?"pessoa":"pessoas"} no sorteio${tam?" · "+tam:""}</p>
      <div class="sbar">
        <button class="btn" id="go">${dr.groups ? "Sortear de novo" : "Sortear"}</button>
        <button class="btn orange skull" id="show" title="${dr.groups?"Revelar com suspense":"Sortear com suspense"}" aria-label="${dr.groups?"Revelar com suspense":"Sortear com suspense"}">💀</button>
        ${d.sorteio_troca && dr.groups ? `<button class="btn ghost" id="rot">Nova regra: trocar 1 pessoa de cada grupo</button>` : ""}
        ${dr.groups ? `<button class="btn ghost" id="full">Tela cheia</button><button class="btn ghost" id="copy">Copiar</button><button class="btn ghost" id="limparSort" title="Limpa os grupos da tela. Resultados gravados continuam no registro.">Limpar</button>` : ""}
      </div>
      ${dr.groups ? (conf
        ? `<div class="confirmado">✓ Resultado gravado <span class="codechip">${esc(conf.codigo)}</span><span style="font-weight:400">${dataHora(conf.confirmado_em)} · por ${esc(conf.confirmado_por||"—")}</span></div>`
        : `<div class="confirmado pendente"><span>Resultado ainda não gravado. Só fica no registro depois de confirmar.</span><button class="btn small" id="gravar">Gravar resultado…</button></div>`) : ""}
      ${dr.after ? `<p class="hint"><span class="moved">↻</span> pessoas que trocaram de grupo na nova regra</p>` : ""}
      ${dr.groups ? `<div class="ggrid">${gruposHTML(d, dr)}</div>` : `<div class="empty" style="border:2px dashed var(--line);border-radius:14px">Escolha a dinâmica, confira os participantes ao lado e clique em <b>Sortear</b>.</div>`}
      <div class="section"><h2>Resultados gravados para ${esc(d.codigo)}</h2>${histHTML(d)}</div>
    </section>
    <aside class="card">
      <h2>Participantes</h2>
      <p class="hint">${SO.pessoas.length} na lista · ${here.length} presentes · ${here.filter(p=>p.fac).length} facilitadores</p>
      <div class="cnt">${DIVS.filter(x=>cdiv[x]).map(x=>`<span>${esc(x)} ${cdiv[x]}</span>`).join("")}</div>
      <p class="hint">Toque em <b>P</b> para marcar ausência e em <b>F</b> para marcar facilitador (fica fora do sorteio). A lista é do evento ${esc((eventoTrab()||{}).codigo||"")} e fica salva no servidor.</p>
      <ul class="people" id="people">${SO.pessoas.map(p => `<li data-id="${esc(p.id)}"><input type="text" value="${esc(p.name)}" aria-label="Nome" data-f="name" maxlength="60"><select data-f="div" aria-label="Divisão">${DIVS.map(x=>`<option ${x===p.div?"selected":""}>${esc(x)}</option>`).join("")}</select><span style="display:flex;gap:4px"><button class="ic ${p.here?"on":"off"}" data-f="here" title="Presente" aria-pressed="${p.here}">P</button><button class="ic ${p.fac?"on":""}" data-f="fac" title="Facilitador" aria-pressed="${p.fac}">F</button></span><button class="del" data-f="del" aria-label="Remover ${esc(p.name)}">✕</button></li>`).join("")}</ul>
      <div class="sbar"><button class="btn ghost small" id="addP">+ Pessoa</button><span class="hint" id="salvoPessoas" aria-live="polite"></span></div>
      <details><summary class="hint" style="cursor:pointer;font-weight:700">Colar lista</summary>
        <p class="hint">Uma pessoa por linha, no formato <b>Nome; Divisão</b>. Substitui a lista atual.</p>
        <textarea id="paste" placeholder="Ana Souza; DAD&#10;João Lima; DMQA"></textarea>
        <div class="sbar"><button class="btn small" id="doPaste">Usar esta lista</button></div>
      </details>
    </aside>
  </div>`;
  bindSorteio(d);
}
function textoGrupos(d, grupos){ return d.codigo + " · " + d.nome + "\n\n" + grupos.map((g,i) => rotulo(d,i) + ": " + g.map(x => x.nome + " (" + (x.div||"") + ")").join(", ")).join("\n"); }
function gruposDoRascunho(dr){ return dr.groups.map(g => g.map(id => { const p = pessoa(id) || {}; return {id, nome:p.name||"", div:p.div||""}; })); }
function bindSorteio(d){
  const dr = draftDe(d), app = $("#app"), redesenha = () => renderSorteio();
  $("#selDin").onchange = e => { SO.din = e.target.value; store("sorteio-din", SO.din); redesenha(); };
  $("#go").onclick = async () => {
    if(dr.groups && !dr.confirmado && !await pergunta({titulo:"Sortear de novo?", corpo:"<p>Os grupos atuais ainda não foram gravados e serão descartados.</p>", ok:"Sortear de novo"})) return;
    if(sortear(d)) redesenha();
  };
  $("#show").onclick = () => { if(!dr.groups && !sortear(d)) return; redesenha(); suspense(d); };
  const rot = $("#rot"); if(rot) rot.onclick = () => novaRegra(d);
  const cp = $("#copy"); if(cp) cp.onclick = () => navigator.clipboard.writeText(textoGrupos(d, gruposDoRascunho(dr))).then(()=>toast("Grupos copiados."), ()=>toast("Não foi possível copiar."));
  const fu = $("#full"); if(fu) fu.onclick = () => projetar(d, gruposHTML(d, dr));
  const gv = $("#gravar"); if(gv) gv.onclick = () => gravarResultado(d);
  const lp = $("#limparSort"); if(lp) lp.onclick = async () => {
    const gravado = dr.confirmado;
    if(!gravado && !await pergunta({titulo:"Limpar o sorteio?", corpo:"<p>Os grupos na tela ainda não foram gravados e serão descartados.</p>", ok:"Limpar"})) return;
    dr.groups = null; dr.emo = null; dr.moved = []; dr.after = false; dr.confirmado = null; salvarRascunhos(); redesenha();
    toast(gravado ? `Tela limpa. O resultado ${gravado} continua no registro.` : "Sorteio limpo.");
  };
  app.querySelectorAll("[data-hist-tela]").forEach(b => b.onclick = () => {
    const h = SO.histAll.find(x => x.id === b.dataset.histTela); if(!h) return;
    projetar(d, h.grupos.map((g,i) => `<div class="g" style="--c:${GCORES[i%GCORES.length]}"><h3><b>${h.modo==="pairs"?"Dupla":"Grupo"} ${i+1}</b><span>${g.length} pessoas</span></h3><ul>${g.map(p=>`<li><span>${esc(p.nome)}</span><span class="tag">${esc(p.div||"")}</span></li>`).join("")}</ul></div>`).join(""), h.codigo);
  });
  app.querySelectorAll("[data-hist-usar]").forEach(b => b.onclick = () => {
    const h = SO.histAll.find(x => x.id === b.dataset.histUsar); if(!h) return;
    dr.groups = h.grupos.map(g => g.map(p => p.id)); dr.modo = h.modo; dr.emo = null; dr.moved = []; dr.after = false; dr.confirmado = h.codigo; salvarRascunhos(); redesenha();
  });
  app.querySelector(".opts").addEventListener("change", e => {
    const t = e.target;
    if(t.id==="modo"){ dr.modo = t.value; if(dr.groups && !dr.confirmado){ dr.groups = null; dr.moved = []; } }
    if(t.id==="size") dr.size = Math.min(12, Math.max(2, +t.value || 6));
    if(t.id==="withFac") dr.withFac = t.checked;
    if(t.id==="avoid") dr.avoid = t.checked;
    if(t.id==="secs") SO.fx.secs = +t.value;
    if(t.id==="sound") SO.fx.sound = t.checked;
    salvarRascunhos(); redesenha();
  });
  const ppl = $("#people");
  ppl.addEventListener("input", e => { const li = e.target.closest("li"); if(!li || e.target.dataset.f!=="name") return; pessoa(li.dataset.id).name = e.target.value; salvarPessoas(); });
  ppl.addEventListener("focusout", e => { if(e.target.dataset.f==="name") redesenha(); });
  ppl.addEventListener("change", e => { const li = e.target.closest("li"); if(!li || e.target.dataset.f!=="div") return; pessoa(li.dataset.id).div = e.target.value; salvarPessoas(); redesenha(); });
  ppl.addEventListener("click", async e => {
    const b = e.target.closest("button"); if(!b) return; const li = b.closest("li"), p = pessoa(li.dataset.id), f = b.dataset.f;
    if(f==="here") p.here = !p.here;
    if(f==="fac") p.fac = !p.fac;
    if(f==="del"){ if(!await pergunta({titulo:"Remover da lista?", corpo:`<p>${esc(p.name || "Esta pessoa")} sai da lista de participantes de todos os sorteios. Os resultados já gravados não mudam.</p>`, ok:"Remover"})) return; SO.pessoas = SO.pessoas.filter(x => x !== p); }
    salvarPessoas(); redesenha();
  });
  $("#addP").onclick = () => {
    const p = {id:"p"+Date.now().toString(36), name:"", div:"DRE", here:true, fac:false};
    SO.pessoas.push(p); redesenha(); const inp = document.querySelector(`li[data-id="${p.id}"] input`); inp && inp.focus();
  };
  $("#doPaste").onclick = async () => {
    const lines = $("#paste").value.split("\n").map(l=>l.trim()).filter(Boolean);
    if(!lines.length){ toast("Cole pelo menos uma linha."); return; }
    if(!await pergunta({titulo:"Substituir a lista?", corpo:`<p>A lista atual de ${SO.pessoas.length} pessoas será trocada por ${lines.length} pessoas. Sorteios não gravados serão descartados.</p>`, ok:"Substituir"})) return;
    SO.pessoas = lines.map((l,i) => { const [n, dv] = l.split(/[;\t,]/).map(x => (x||"").trim()); return {id:"p"+Date.now().toString(36)+i, name:n.slice(0,60), div: DIVS.find(x => x.toLowerCase()===(dv||"").toLowerCase()) || "Outra", here:true, fac:false}; });
    Object.values(SO.drafts).forEach(x => { if(!x.confirmado){ x.groups = null; x.moved = []; } });
    salvarRascunhos(); salvarPessoas(); redesenha(); toast(lines.length + " pessoas na lista.");
  };
}
/* Gravação do resultado: só depois da tela de confirmação */
async function gravarResultado(d){
  const dr = draftDe(d), grupos = gruposDoRascunho(dr), pares = dr.modo === "pairs";
  const prox = d.codigo + "-S" + (SO.histAll.filter(h => h.dinamica_id === d.id).reduce((m,h) => Math.max(m, h.numero||0), 0) + 1);
  const vig = SO.histAll.find(h => h.dinamica_id === d.id && h.vigente);
  const corpo = `<p>Dinâmica <span class="codechip">${esc(d.codigo)}</span> <b>${esc(d.nome)}</b></p>
    <p>${grupos.length} ${pares?"duplas":"grupos"} · ${grupos.flat().length} pessoas${dr.after?" · após nova regra":""}. Será gravado como <span class="codechip">${esc(prox)}</span>.</p>
    ${vig ? `<p class="hint">O resultado ${esc(vig.codigo)} deixa de ser o vigente e continua guardado no histórico.</p>` : ""}
    <div class="mgrupos">${grupos.map((g,i) => `<div><b>${pares?"Dupla":"Grupo"} ${i+1}</b>: ${g.map(p => esc(p.nome)).join(", ")}</div>`).join("")}</div>`;
  if(!await pergunta({titulo:"Gravar o resultado do sorteio?", corpo, ok:"Gravar resultado", cancelar:"Voltar"})) return;
  try{
    const cod = await processando("Gravando o resultado…", async () => {
      const c = await db.admin(S.token, "sorteio_confirmar", d.id, null, {grupos, modo:dr.modo, tamanho: pares ? 2 : dr.size, nova_regra: dr.after});
      SO.histAll = await db.admin(S.token, "sorteios_listar", S.ev); return c;
    });
    dr.confirmado = cod; salvarRascunhos(); toast(`Resultado ${cod} gravado.`); renderSorteio();
  }catch(e){ if(!/sessão/i.test(e.message)) toast("Não foi possível gravar: " + e.message); else { sairFac(); toast("Sua sessão expirou. Entre de novo."); } }
}
/* ----- Tela cheia, suspense, som e confete ----- */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let timers = [], ac = null, raf = 0;
function abreProj(){ $("#proj").classList.add("show"); try{ $("#proj").requestFullscreen?.().catch(()=>{}); }catch(e){} }
function projetar(d, html, codigo){
  stopShow();
  $("#projIn").innerHTML = `<h2>${esc(d.nome)}</h2><div class="sub">${esc([codigo || draftDe(d).confirmado, d.quando].filter(Boolean).join(" · "))}</div><div class="ggrid">${html}</div><div class="plogo"><img src="${$(".logo").src}" alt="CGCX"></div>`;
  abreProj();
}
function stopShow(){ timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; cancelAnimationFrame(raf); const c = $("#fx"); c.getContext("2d").clearRect(0,0,c.width,c.height); $("#again").hidden = true; }
function fechaProj(){ stopShow(); document.querySelectorAll(".fl").forEach(e=>e.remove()); $("#proj").classList.remove("show"); try{ document.fullscreenElement && document.exitFullscreen(); }catch(e){} }
function audio(){ if(!SO.fx.sound) return null; try{ ac = ac || new (window.AudioContext||window.webkitAudioContext)(); ac.resume && ac.resume(); return ac; }catch(e){ return null; } }
function hit(ctx,t,vol){ const len=.07, b=ctx.createBuffer(1,ctx.sampleRate*len,ctx.sampleRate), dd=b.getChannelData(0); for(let i=0;i<dd.length;i++) dd[i]=(Math.random()*2-1)*(1-i/dd.length)**2; const s=ctx.createBufferSource(); s.buffer=b; const f=ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=1800; f.Q.value=.7; const g=ctx.createGain(); g.gain.value=vol; s.connect(f).connect(g).connect(ctx.destination); s.start(t); }
function drumroll(ctx,secs){ let t=ctx.currentTime+.05, end=t+secs; while(t<end){ const p=1-(end-t)/secs; hit(ctx,t,.25+.45*p); t+=.16-.12*p; } }
function tada(ctx){ const t=ctx.currentTime; [523.25,659.25,783.99,1046.5].forEach((fq,i)=>{ const o=ctx.createOscillator(), g=ctx.createGain(); o.type="triangle"; o.frequency.value=fq; g.gain.setValueAtTime(0,t+i*.06); g.gain.linearRampToValueAtTime(.18,t+i*.06+.03); g.gain.exponentialRampToValueAtTime(.001,t+1.4); o.connect(g).connect(ctx.destination); o.start(t+i*.06); o.stop(t+1.5); }); }
function pop(ctx){ const t=ctx.currentTime, o=ctx.createOscillator(), g=ctx.createGain(); o.type="sine"; o.frequency.setValueAtTime(420,t); o.frequency.exponentialRampToValueAtTime(900,t+.08); g.gain.setValueAtTime(.2,t); g.gain.exponentialRampToValueAtTime(.001,t+.15); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+.16); }
function confete(){
  if(reduce) return; const c=$("#fx"), x=c.getContext("2d"); c.width=innerWidth; c.height=innerHeight;
  const cols=["#1EB5E8","#E8930C","#ffffff","#2D61B4","#7fd8f6","#ffd27a"];
  const ps=Array.from({length:180},()=>({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*.45,vx:(Math.random()-.5)*16,vy:-Math.random()*16-6,s:6+Math.random()*8,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[rnd(cols.length)],e:Math.random()<.18?PARTY[rnd(PARTY.length)]:null}));
  const t0=performance.now();
  const step=now=>{ x.clearRect(0,0,c.width,c.height); for(const p of ps){ p.vy+=.45; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; x.save(); x.translate(p.x,p.y); x.rotate(p.r); if(p.e){ x.font=(p.s*3.2)+"px serif"; x.fillText(p.e,-p.s,p.s); } else { x.fillStyle=p.c; x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); } x.restore(); } if(now-t0<3500) raf=requestAnimationFrame(step); else x.clearRect(0,0,c.width,c.height); };
  raf=requestAnimationFrame(step);
}
function flutua(set){ const s=document.createElement("span"); s.className="fl"; s.textContent=set[rnd(set.length)]; s.style.left=(4+rnd(88))+"vw"; s.style.animationDuration=(3+Math.random()*2.5)+"s"; $("#proj").appendChild(s); setTimeout(()=>s.remove(),6000); }
let showDin = null;
function suspense(d){
  stopShow(); showDin = d;
  const dr = draftDe(d), ctx = audio(), secs = SO.fx.secs;
  const nomes = dr.groups.flat().map(id => pessoa(id)?.name).filter(Boolean);
  $("#projIn").innerHTML = `<div class="sus"><p class="lead2">${esc(d.nome)}</p><div class="ring"><img src="${MARCA}" alt=""><div class="num" id="num">${secs}</div></div><div class="face" id="face">🥁</div><div class="roll" id="roll"></div><p class="hint2">Sorteando ${dr.groups.length} ${modoDe(d)==="pairs"?"duplas":"grupos"}…</p></div>`;
  abreProj();
  if(ctx) drumroll(ctx, secs);
  const roll = () => { const r = $("#roll"); if(r) r.innerHTML = shuffle(nomes.slice()).slice(0,3).map(n=>`<span>${esc(n)}</span>`).join(""); };
  roll(); timers.push(setInterval(roll, reduce?600:110));
  timers.push(setInterval(() => { const f = $("#face"); if(f) f.textContent = WAIT[rnd(WAIT.length)]; }, reduce?900:450));
  if(!reduce) timers.push(setInterval(() => flutua(WAIT), 260));
  let left = secs;
  timers.push(setInterval(() => { left--; const n = $("#num"); if(n && left>0){ n.textContent = left; n.style.animation="none"; void n.offsetWidth; n.style.animation=""; } }, 1000));
  timers.push(setTimeout(() => { stopShow(); revela(d, ctx); }, secs*1000));
}
function revela(d, ctx){
  const dr = draftDe(d);
  $("#projIn").innerHTML = `<h2>${esc(d.nome)}</h2><div class="sub">${esc([d.codigo, d.quando].filter(Boolean).join(" · "))}</div><div class="ggrid">${gruposHTML(d, dr)}</div><div class="plogo"><img src="${$(".logo").src}" alt="CGCX"></div>`;
  const cards = [...$("#projIn").querySelectorAll(".g")];
  if(reduce){ if(ctx) tada(ctx); $("#again").hidden = false; return; }
  cards.forEach(c => c.classList.add("hid"));
  const gap = Math.max(350, Math.min(900, 6000/cards.length));
  cards.forEach((c,i) => timers.push(setTimeout(() => { c.classList.remove("hid"); c.scrollIntoView({block:"nearest", behavior:"smooth"}); if(ctx) pop(ctx); }, 300+i*gap)));
  timers.push(setTimeout(() => { if(ctx) tada(ctx); confete(); for(let k=0;k<14;k++) timers.push(setTimeout(() => flutua(PARTY), k*120)); $("#again").hidden = false; }, 300+cards.length*gap+200));
}
$("#closeProj").onclick = fechaProj;
$("#again").onclick = () => { if(showDin) suspense(showDin); };
document.addEventListener("keydown", e => { if(e.key==="Escape" && $("#proj").classList.contains("show")) fechaProj(); });

/* ===================== CADASTRO DE DINÂMICAS ===================== */
async function renderCadastro(){
  const app = $("#app");
  app.innerHTML = `<div class="card"><div class="state-msg"><p class="hint">Carregando o cadastro…</p></div></div>`;
  try{ SO.histAll = S.ev ? await processando("Carregando o cadastro…", () => db.admin(S.token, "sorteios_listar", S.ev)) : []; }catch(e){}
  if(S.cur !== "cadastro") return;
  const todas = S.dins.slice().sort((a,b) => a.ano-b.ano || a.ordem-b.ordem || a.seq-b.seq);
  const ed = S.editando ? (S.editando === "nova" ? {evento_id:S.ev} : todas.find(x => x.id === S.editando) || {}) : null;
  const evT = eventoTrab(), evE = S.editEv ? (S.editEv === "novo" ? {} : S.evs.find(x => x.id === S.editEv) || {}) : null;
  app.innerHTML = `
  <div class="card">
    <div class="row"><div><div class="eyebrow">Cadastro · nível 1</div><h1>Eventos</h1></div><span class="spacer"></span><button class="btn" id="novoEv">+ Novo evento</button></div>
    <p class="hint">O evento fica no topo: dinâmicas, respostas, lista de pessoas e sorteios ficam abaixo dele. O evento marcado como <b>atual</b> é o que os participantes veem no link e no QR code. O código <b>EVAAAA-XX</b> é gerado no cadastro.</p>
    ${evE ? formEv(evE) : ""}
    <div class="scroll"><table class="tbl"><thead><tr><th>Código</th><th>Evento</th><th>Datas</th><th>Local</th><th>Dinâmicas</th><th>Situação</th><th></th></tr></thead><tbody>
    ${S.evs.map(e => `<tr class="${e.arquivado?"arq":""} ${e.id===S.ev?"sel":""}"><td><span class="codechip">${esc(e.codigo)}</span></td><td><b>${esc(e.nome)}</b>${e.id===S.ev?`<div class="hint">Você está trabalhando neste evento</div>`:""}</td><td>${esc(e.datas||"")}</td><td>${esc(e.local||"")}</td><td>${e.n_dinamicas||0}</td>
      <td>${e.arquivado ? `<span class="phase">Arquivado</span>` : e.atual ? `<span class="phase ok">Atual (participantes)</span>` : `<span class="phase">—</span>`}</td>
      <td style="white-space:nowrap">${!e.arquivado && e.id!==S.ev ? `<button class="btn small ghost" data-ev-trab="${e.id}">Trabalhar neste</button> ` : ""}${!e.arquivado && !e.atual ? `<button class="btn small ghost" data-ev-atual="${e.id}">Definir como atual</button> ` : ""}<button class="btn small ghost" data-ev-editar="${e.id}">Editar</button> <button class="btn small ghost" data-ev-arq="${e.id}" data-valor="${e.arquivado?"nao":"sim"}">${e.arquivado?"Restaurar":"Arquivar"}</button> <button class="btn small ghost danger" data-ev-excluir="${e.id}">Excluir</button></td></tr>`).join("") || `<tr><td colspan="7" class="empty">Nenhum evento cadastrado.</td></tr>`}
    </tbody></table></div>
  </div>
  ${evT ? `<div class="card section">
    <div class="row"><div><div class="eyebrow">Cadastro · nível 2 · ${esc(evT.codigo)}</div><h1>Dinâmicas de ${esc(evT.nome)}</h1></div><span class="spacer"></span><button class="btn" id="nova">+ Nova dinâmica</button></div>
    <p class="hint">Cada dinâmica recebe um código <b>AAAA-XX</b> (ano e número sequencial) na hora do cadastro. O código não muda e aparece no link dos participantes, no telão, nos sorteios e nos arquivos exportados.</p>
    ${ed ? formDin(ed) : ""}
    <div class="scroll"><table class="tbl"><thead><tr><th>Código</th><th>Dinâmica</th><th>Tipo</th><th>Quando</th><th>Situação</th><th>Respostas</th><th>Sorteios</th><th></th></tr></thead><tbody>
    ${todas.map(d => `<tr class="${d.arquivada?"arq":""}"><td><span class="codechip">${esc(d.codigo)}</span></td><td><b>${esc(d.nome)}</b>${d.conduzem?`<div class="hint">Conduzem: ${esc(d.conduzem)}</div>`:""}</td><td>${esc(INTERATIVA(d.tipo) ? TIPOS[d.tipo].rotulo.split(" (")[0] : "Sorteio de grupos")}</td><td>${esc(d.quando||"")}</td>
      <td>${d.arquivada ? `<span class="phase">Arquivada</span>` : INTERATIVA(d.tipo) ? (d.aberta ? `<span class="phase ok">Aberta</span>` : `<span class="phase">Fechada</span>`) : `<span class="phase">Ativa</span>`}</td>
      <td>${INTERATIVA(d.tipo) ? (d.n_respostas||0) : "—"}</td><td>${d.n_sorteios||0}</td>
      <td style="white-space:nowrap"><button class="btn small ghost" data-editar="${d.id}">Editar</button> <button class="btn small ghost" data-arquivar="${d.id}" data-valor="${d.arquivada?"nao":"sim"}">${d.arquivada?"Restaurar":"Arquivar"}</button> <button class="btn small ghost danger" data-excluir="${d.id}">Excluir</button></td></tr>`).join("")}
    </tbody></table></div>
  </div>
  <div class="card section">
    <div class="row"><div><div class="eyebrow">Registro · ${esc(evT.codigo)}</div><h2 style="margin:4px 0 0">Resultados de sorteio gravados</h2></div><span class="spacer"></span><button class="btn ghost small" id="csvSort" ${SO.histAll.length?"":"disabled"}>Exportar sorteios (CSV)</button></div>
    <p class="hint">Cada resultado gravado recebe o código <b>AAAA-XX-Sn</b> da dinâmica relacionada. O último de cada dinâmica fica como vigente; os anteriores continuam guardados.</p>
    ${SO.histAll.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Sorteio</th><th>Dinâmica</th><th>Formação</th><th>Confirmado em</th><th>Por</th><th>Situação</th></tr></thead><tbody>
      ${SO.histAll.slice().reverse().map(h => `<tr><td><span class="codechip">${esc(h.codigo)}</span></td><td>${esc(h.dinamica)}</td><td>${h.grupos.length} ${h.modo==="pairs"?"duplas":"grupos"} · ${h.total} pessoas${h.nova_regra?" · nova regra":""}</td><td>${dataHora(h.confirmado_em)}</td><td>${esc(h.confirmado_por||"—")}</td><td>${h.vigente?`<span class="phase ok">Vigente</span>`:`<span class="phase">Substituído</span>`}</td></tr>`).join("")}
    </tbody></table></div>` : `<div class="empty">Nenhum resultado gravado ainda. Os sorteios são feitos na aba "Sorteio de grupos".</div>`}
  </div>
  <div class="card section"><div class="eyebrow">Respostas · ${esc(evT.codigo)}</div><h2 style="margin:4px 0 8px">Exportar respostas de todas as dinâmicas do evento</h2><button class="btn ghost small" id="csvAll">Exportar respostas (CSV)</button></div>` : ""}`;
  bindEventos();
  if(!evT) return;
  $("#nova").onclick = () => { S.editando = "nova"; render(true); };
  app.querySelectorAll("[data-editar]").forEach(b => b.onclick = () => { S.editando = b.dataset.editar; render(true); window.scrollTo(0,0); });
  app.querySelectorAll("[data-arquivar]").forEach(b => b.onclick = async () => {
    const d = todas.find(x => x.id === b.dataset.arquivar), arq = b.dataset.valor === "sim";
    if(arq && !await pergunta({titulo:`Arquivar ${d.codigo}?`, corpo:`<p>"${esc(d.nome)}" some das abas e do link dos participantes. As respostas e os sorteios continuam guardados, e dá para restaurar depois.</p>`, ok:"Arquivar"})) return;
    await processando(arq ? "Arquivando…" : "Restaurando…", () => adm("din_arquivar", d.id, b.dataset.valor)); render(true); toast(arq ? "Dinâmica arquivada." : "Dinâmica restaurada.");
  });
  app.querySelectorAll("[data-excluir]").forEach(b => b.onclick = async () => {
    const d = todas.find(x => x.id === b.dataset.excluir);
    const nr = d.n_respostas || 0, ns = d.n_sorteios || 0;
    const corpo = `<p>Isto exclui <b>de vez</b> a dinâmica <span class="codechip">${esc(d.codigo)}</span> "${esc(d.nome)}"${nr||ns ? `, junto com <b>${nr} resposta(s)</b> e <b>${ns} resultado(s) de sorteio</b>` : ""}. Não dá para desfazer.</p>
      <p class="hint">O código ${esc(d.codigo)} não será usado de novo. Se quiser só tirar das abas, use Arquivar.${nr ? " Exporte as respostas antes." : ""}</p>`;
    if(!await pergunta({titulo:`Excluir ${d.codigo}?`, corpo, ok:"Excluir dinâmica", perigo:true, exigir:d.codigo})) return;
    try{
      await processando("Excluindo a dinâmica…", () => db.excluir(S.token, d.id, d.codigo));
      delete SO.drafts[d.id]; if(SO.din === d.id) SO.din = null; salvarRascunhos();
      await refresh(); render(true); toast(`Dinâmica ${d.codigo} excluída.`);
    }catch(e){ toast("Não foi possível excluir: " + e.message); }
  });
  $("#csvAll").onclick = () => processando("Gerando o CSV…", exportCsv);
  $("#csvSort").onclick = () => {
    const linhas = [["Sorteio","Dinâmica","Situação","Confirmado em","Por","Grupo","Nome","Divisão"].map(csvq).join(";")];
    SO.histAll.forEach(h => h.grupos.forEach((g,i) => g.forEach(p => linhas.push([h.codigo, h.dinamica, h.vigente?"Vigente":"Substituído", new Date(h.confirmado_em).toLocaleString("pt-BR"), h.confirmado_por, (h.modo==="pairs"?"Dupla ":"Grupo ")+(i+1), p.nome, p.div].map(csvq).join(";")))));
    baixar("imersao-cgcx-sorteios.csv", linhas.join("\r\n")); toast("CSV exportado.");
  };
  if(ed) bindForm(ed);
}
function formEv(e){
  const novo = !e.id;
  return `<form class="card" id="evForm" style="background:#F7F9FC;margin:14px 0">
    <h2>${novo ? "Novo evento" : `Editar <span class="codechip">${esc(e.codigo)}</span>`}</h2>
    <div class="formgrid">
      <div class="full"><label for="fEvNome">Nome</label><input type="text" id="fEvNome" maxlength="80" value="${esc(e.nome||"")}" placeholder="Ex.: Imersão CGCX 2027" required></div>
      ${novo ? `<div><label for="fEvAno">Ano</label><input type="text" id="fEvAno" inputmode="numeric" maxlength="4" value="${new Date().getFullYear()}"></div>` : ""}
      <div><label for="fEvDatas">Datas</label><input type="text" id="fEvDatas" maxlength="60" value="${esc(e.datas||"")}" placeholder="Ex.: 17 e 18/12/2026"></div>
      <div class="${novo?"":"full"}"><label for="fEvLocal">Local</label><input type="text" id="fEvLocal" maxlength="80" value="${esc(e.local||"")}" placeholder="Ex.: Sest/Senat Campinas"></div>
    </div>
    <div class="err" id="evErr" role="alert"></div>
    <div class="row"><button class="btn" type="submit">${novo ? "Cadastrar evento" : "Salvar alterações"}</button><button class="btn ghost" type="button" id="cancelaEv">Cancelar</button></div>
  </form>`;
}
function bindEventos(){
  const app = $("#app"), achar = id => S.evs.find(x => x.id === id);
  $("#novoEv").onclick = () => { S.editEv = "novo"; render(true); };
  app.querySelectorAll("[data-ev-editar]").forEach(b => b.onclick = () => { S.editEv = b.dataset.evEditar; render(true); window.scrollTo(0,0); });
  app.querySelectorAll("[data-ev-trab]").forEach(b => b.onclick = async () => { trocarEvento(b.dataset.evTrab); await processando("Abrindo o evento…", refresh); render(true); toast(`Trabalhando em ${achar(S.ev).codigo}.`); });
  app.querySelectorAll("[data-ev-atual]").forEach(b => b.onclick = async () => {
    const e = achar(b.dataset.evAtual), at = eventoAtual();
    if(!await pergunta({titulo:`Definir ${e.codigo} como atual?`, corpo:`<p>Os participantes passam a ver as dinâmicas de <b>${esc(e.nome)}</b> no link e no QR code${at ? `, no lugar de ${esc(at.codigo)} · ${esc(at.nome)}` : ""}.</p>`, ok:"Definir como atual"})) return;
    await processando("Trocando o evento atual…", () => adm("ev_atual", e.id)); render(true); toast(`${e.codigo} agora é o evento atual dos participantes.`);
  });
  app.querySelectorAll("[data-ev-arq]").forEach(b => b.onclick = async () => {
    const e = achar(b.dataset.evArq), arq = b.dataset.valor === "sim";
    if(arq && !await pergunta({titulo:`Arquivar ${e.codigo}?`, corpo:`<p>"${esc(e.nome)}" sai das listas${e.atual?" e deixa de ser o evento atual dos participantes":""}. As dinâmicas dele são fechadas. Nada é apagado, e dá para restaurar.</p>`, ok:"Arquivar"})) return;
    await processando(arq ? "Arquivando…" : "Restaurando…", () => adm("ev_arquivar", e.id, b.dataset.valor)); render(true);
  });
  app.querySelectorAll("[data-ev-excluir]").forEach(b => b.onclick = async () => {
    const e = achar(b.dataset.evExcluir);
    if(e.n_dinamicas){ await pergunta({titulo:`${e.codigo} tem dinâmicas`, corpo:`<p>Este evento tem ${e.n_dinamicas} dinâmica(s). Exclua ou mova as dinâmicas para outro evento antes de excluir o evento. Se quiser só tirar das listas, use Arquivar.</p>`, ok:"Entendi", cancelar:"Fechar"}); return; }
    if(!await pergunta({titulo:`Excluir ${e.codigo}?`, corpo:`<p>Isto exclui <b>de vez</b> o evento "${esc(e.nome)}" e a lista de pessoas do sorteio dele. Não dá para desfazer.</p>`, ok:"Excluir evento", perigo:true, exigir:e.codigo})) return;
    try{ await processando("Excluindo o evento…", () => db.admin(S.token, "ev_excluir", e.id, e.codigo)); if(S.ev === e.id) trocarEvento(null); await refresh(); render(true); toast(`Evento ${e.codigo} excluído.`); }
    catch(x){ toast("Não foi possível excluir: " + x.message); }
  });
  const f = $("#evForm"); if(!f) return;
  $("#cancelaEv").onclick = () => { S.editEv = null; render(true); };
  f.onsubmit = async ev => {
    ev.preventDefault();
    const e = S.editEv === "novo" ? {} : achar(S.editEv);
    const dados = {nome:$("#fEvNome").value.trim(), datas:$("#fEvDatas").value, local:$("#fEvLocal").value};
    if($("#fEvAno")) dados.ano = parseInt($("#fEvAno").value, 10) || new Date().getFullYear();
    if(dados.nome.length < 2){ campoErro("fEvNome", "Informe o nome do evento."); return; }
    try{
      const r = await processando(e.id ? "Salvando…" : "Cadastrando o evento…", () => db.admin(S.token, "ev_salvar", e.id || null, null, dados));
      S.editEv = null; if(!e.id) trocarEvento(r.id); await refresh(); render(true);
      toast(e.id ? `Evento ${r.codigo} atualizado.` : `Evento cadastrado com o código ${r.codigo}. Você está trabalhando nele.`);
    }catch(x){ $("#evErr").textContent = x.message; }
  };
}
function formDin(d){
  const nova = !d.id, travaTipo = !nova && (d.n_respostas||0) > 0;
  return `<form class="card" id="dinForm" style="background:#F7F9FC;margin:14px 0">
    <h2>${nova ? "Nova dinâmica" : `Editar <span class="codechip">${esc(d.codigo)}</span>`}</h2>
    ${nova ? `<p class="hint">O código será gerado ao salvar (próximo número do ano do evento).</p>` : ""}
    <div class="formgrid">
      <div class="full"><label for="fNomeD">Nome</label><input type="text" id="fNomeD" maxlength="80" value="${esc(d.nome||"")}" required></div>
      <div class="full"><label for="fEvento">Evento</label><select id="fEvento">${S.evs.filter(e => !e.arquivado || e.id===d.evento_id).map(e => `<option value="${e.id}" ${e.id===(d.evento_id||S.ev)?"selected":""}>${esc(e.codigo)} · ${esc(e.nome)}</option>`).join("")}</select></div>
      <div><label for="fTipo">Tipo</label><select id="fTipo" ${travaTipo?"disabled":""}>${Object.entries(TIPOS).map(([k,t]) => `<option value="${k}" ${d.tipo===k?"selected":""}>${esc(t.rotulo)}</option>`).join("")}</select>${travaTipo?`<div class="hint">O tipo não muda porque a dinâmica já tem respostas.</div>`:""}</div>
      <div><label for="fQuando">Quando</label><input type="text" id="fQuando" maxlength="60" value="${esc(d.quando||"")}" placeholder="Ex.: Dia 2 · 10h"></div>
      <div><label for="fConduzem">Conduzem</label><input type="text" id="fConduzem" maxlength="120" value="${esc(d.conduzem||"")}" placeholder="Ex.: Bruna e Marina"></div>
      <div><label for="fOrdem">Ordem na agenda <span class="hint">(menor aparece antes)</span></label><input type="text" id="fOrdem" inputmode="numeric" value="${esc(d.ordem ?? "")}"></div>
      <div class="full"><label for="fDesc">Orientação do sorteio <span class="hint">(aparece na tela do sorteio)</span></label><textarea id="fDesc" maxlength="400" style="min-height:70px">${esc(d.descricao||"")}</textarea></div>
      <div><label for="fModo">Formato padrão do sorteio</label><select id="fModo"><option value="groups" ${d.sorteio_modo!=="pairs"?"selected":""}>Grupos</option><option value="pairs" ${d.sorteio_modo==="pairs"?"selected":""}>Duplas</option></select></div>
      <div><label for="fTam">Pessoas por grupo</label><input type="text" id="fTam" inputmode="numeric" value="${esc(d.sorteio_tamanho||6)}"></div>
      <div class="full"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fTroca" ${d.sorteio_troca?"checked":""} style="width:20px;height:20px"> Permitir "Nova regra" (trocar 1 pessoa de cada grupo)</label></div>
    </div>
    <div class="err" id="dinErr" role="alert"></div>
    <div class="row"><button class="btn" type="submit">${nova ? "Cadastrar e gerar código" : "Salvar alterações"}</button><button class="btn ghost" type="button" id="cancelaD">Cancelar</button></div>
  </form>`;
}
function bindForm(d){
  $("#cancelaD").onclick = () => { S.editando = null; render(true); };
  $("#dinForm").onsubmit = async e => {
    e.preventDefault();
    const dados = {nome:$("#fNomeD").value.trim(), evento_id:$("#fEvento").value, tipo:$("#fTipo").value, quando:$("#fQuando").value, conduzem:$("#fConduzem").value, descricao:$("#fDesc").value,
      ordem: parseInt($("#fOrdem").value,10) || null, sorteio_modo:$("#fModo").value, sorteio_tamanho: Math.min(12, Math.max(2, parseInt($("#fTam").value,10) || 6)), sorteio_troca:$("#fTroca").checked};
    if(dados.nome.length < 2){ campoErro("fNomeD", "Informe o nome da dinâmica."); return; }
    if(dados.ordem === null) delete dados.ordem;
    try{
      const r = await processando(d.id ? "Salvando…" : "Cadastrando e gerando o código…", () => db.admin(S.token, "din_salvar", d.id || null, null, dados));
      S.editando = null; await refresh(); render(true);
      toast(d.id ? `Dinâmica ${r.codigo} atualizada.` : `Dinâmica cadastrada com o código ${r.codigo}.`);
    }catch(x){ $("#dinErr").textContent = x.message; }
  };
}

/* ---------- Identidade (participante) e acesso (facilitador) ---------- */
function renderWho(){
  const w = $("#who");
  if(MODO==="facilitador"){
    w.innerHTML = S.nomeFac ? `<span>Olá, <b>${esc(S.nomeFac)}</b></span><button class="btn small" id="apres" title="Esconde os controles para projetar">${document.body.classList.contains("apresentacao")?"Mostrar controles":"Modo apresentação"}</button><button class="btn small" id="sairFac">Sair</button>` : "";
    const a = $("#apres"); if(a) a.onclick = () => { document.body.classList.toggle("apresentacao"); renderWho(); };
    const b = $("#sairFac"); if(b) b.onclick = async () => { try{ await db.sair(S.token); }catch(e){} sairFac(); };
  } else {
    const id = store("identidade");
    w.innerHTML = id ? `<span>${id.nome ? "Você: <b>" + esc(id.nome) + "</b>" : "Participando anônimo"}</span><button class="btn small" id="trocar">Trocar</button>` : "";
    const t = $("#trocar"); if(t) t.onclick = () => { unstore("identidade"); render(true); };
  }
}
function renderBoasVindas(){
  $("#app").innerHTML = `<div class="narrow" id="gate"><div class="card welcome">
    <img src="${LOGO_COR}" alt="CGCX · Experiência do Cidadão">
    <div class="eyebrow">${esc((eventoAtual()||{}).nome || "Dinâmicas CGCX")}</div>
    <h1>Como você quer participar?</h1>
    <p class="lead">Suas respostas aparecem no telão. Escolha se elas levam um nome ou apelido.</p>
    <div style="text-align:left"><label for="apelido">Nome ou apelido</label>
    <input type="text" id="apelido" maxlength="40" autocomplete="nickname" placeholder="Ex.: Rô, Ana (DAD)"></div>
    <div style="margin-top:14px"><button class="btn block" id="comNome">Entrar com esse nome</button></div>
    <div class="or">ou</div>
    <button class="btn ghost block" id="anonimo">Participar anônimo</button>
  </div></div>`;
  $("#comNome").onclick = () => {
    const n = $("#apelido").value.trim().replace(/\s+/g," ");
    if(n.length < 2){ campoErro("apelido", "Escreva um nome ou apelido com 2 letras ou mais, ou participe anônimo."); return; }
    store("identidade", {nome:n.slice(0,40)}); render(true);
  };
  $("#apelido").onkeydown = e => { if(e.key==="Enter") $("#comNome").click(); };
  $("#anonimo").onclick = () => { store("identidade", {nome:null}); render(true); };
}
function renderLogin(){
  const cad = S.authTab === "cadastrar";
  $("#app").innerHTML = `<div class="narrow" id="gate"><div class="card">
    <div class="welcome"><img src="${LOGO_COR}" alt="CGCX · Experiência do Cidadão"></div>
    <div class="eyebrow">Área do facilitador</div>
    <h1>${cad ? "Cadastro de facilitador" : "Entrar"}</h1>
    <div class="authTabs"><button data-t="entrar" class="${cad?"":"on"}">Entrar</button><button data-t="cadastrar" class="${cad?"on":""}">Cadastrar</button></div>
    <form id="authForm" autocomplete="on">
      ${cad ? `<label for="fNome">Nome</label><input type="text" id="fNome" maxlength="60" autocomplete="name" required>` : ""}
      <label for="fEmail">E-mail</label><input type="text" id="fEmail" inputmode="email" autocomplete="username" value="${esc(store("email-lembrado")||"")}" required>
      <label for="fSenha">Senha ${cad ? '<span class="hint">(mínimo 8 caracteres)</span>' : ""}</label><input type="password" id="fSenha" autocomplete="${cad?"new-password":"current-password"}" required>
      ${cad ? `<label for="fCodigo">Código de cadastro <span class="hint">(fornecido pela coordenação)</span></label><input type="text" id="fCodigo" inputmode="numeric" autocomplete="off" required>` : ""}
      <label class="lembrar"><input type="checkbox" id="fLembrar" ${store("lembrar") === false ? "" : "checked"}> Lembrar usuário neste aparelho</label>
      <p class="hint" style="margin:2px 0 0">Guarda o e-mail e mantém você conectado por até 3 dias. Desmarque em computadores compartilhados.</p>
      <div class="err" id="authErr" role="alert"></div>
      <button class="btn block" id="authBtn" type="submit">${cad ? "Cadastrar e entrar" : "Entrar"}</button>
    </form>
    <p class="hint" style="margin-top:14px">Os participantes não precisam de cadastro: eles respondem pelo link ou QR code.</p>
  </div></div>`;
  document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { S.authTab = b.dataset.t; render(true); });
  $("#authForm").onsubmit = async e => {
    e.preventDefault();
    const btn = $("#authBtn"), err = $("#authErr"); err.textContent = ""; btn.disabled = true;
    try{
      const email = $("#fEmail").value.trim(), senha = $("#fSenha").value;
      await processando(cad ? "Criando seu acesso…" : "Entrando…", async () => {
        const token = cad ? await db.cadastrar($("#fNome").value.trim(), email, senha, $("#fCodigo").value.trim()) : await db.entrar(email, senha);
        const lembrar = $("#fLembrar").checked;
        S.token = token; store("lembrar", lembrar);
        if(lembrar){ store("token", token); store("email-lembrado", email); sessaoSet("token", null); }
        else { sessaoSet("token", token); unstore("token"); unstore("email-lembrado"); }
        await carregarFac();
      });
    }catch(x){ err.textContent = x.message; btn.disabled = false; }
  };
}
async function carregarFac(){
  if(MODO!=="facilitador" || !S.token) return;
  try{ S.nomeFac = await db.admin(S.token, "quem"); document.body.classList.add("admin"); }
  catch(e){ if(/sessão/i.test(e.message)) sairFac(); else toast("Sem conexão: " + e.message); return; }
  S.primeira = true; startPoll();
}
function sairFac(){
  S.token = ""; S.nomeFac = ""; unstore("token"); sessaoSet("token", null); SO.pessoas = null;
  document.body.classList.remove("admin","apresentacao"); fechaProj(); render(true);
}

if(MODO==="facilitador"){
  $("#evSel").onchange = async e => { trocarEvento(e.target.value); await processando("Abrindo o evento…", refresh); render(true); };
}
/* ===== Início ===== */
document.title = MODO==="facilitador" ? "Facilitador · Dinâmicas · Imersão CGCX 2026" : "Dinâmicas · Imersão CGCX 2026";
$("#brandSub").textContent = MODO==="facilitador" ? "Área do facilitador" : "Dinâmicas ao vivo";
render(true);
if(MODO==="facilitador") carregarFac(); else startPoll();
