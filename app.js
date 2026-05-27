// ─── STATE ───────────────────────────────────────────────────────────────────
let currentPage = 'dashboard';
let editingModule = null;
let editingIdx = null;

const DB_KEY = 'cj_db_v1';

const db = {
  falta: [],
  protocolado: [],
  situacao: [],
  honorarios: [],
  agenda: [],
  clientes: [],
  documentos: []
};

function saveDB() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch(e) {}
}
function loadDB() {
  try {
    const d = localStorage.getItem(DB_KEY);
    if (d) Object.assign(db, JSON.parse(d));
  } catch(e) {}
}

// ─── DEMO DATA ────────────────────────────────────────────────────────────────
function seedDemo() {
  const today = new Date();
  const addDays = (n) => { const d = new Date(today); d.setDate(d.getDate()+n); return d.toISOString().split('T')[0]; };

  db.falta = [
    {num:'001',processo:'0001234-55.2024.8.26.0001',autora:'João da Silva',re:'Empresa ABC Ltda',tipo:'Trabalhista',comarca:'SP – 3ª Vara do Trabalho',advogado:'Dr. Carlos Mendes',prazo:addDays(5),prioridade:'Alta',valor:'45000',docs:'CTPS, Termo de Rescisão',obs:''},
    {num:'002',processo:'0002345-66.2024.8.26.0002',autora:'Maria Santos',re:'Construtora XYZ SA',tipo:'Cível',comarca:'Campinas – 1ª Vara Cível',advogado:'Dra. Ana Lima',prazo:addDays(2),prioridade:'Urgente',valor:'120000',docs:'Contrato de compra, Laudos',obs:'Cliente aguardando retorno urgente'},
    {num:'003',processo:'0003456-77.2024.8.26.0003',autora:'Roberto Costa',re:'Banco Nacional SA',tipo:'Tributário',comarca:'SP – 4ª Vara da Fazenda',advogado:'Dr. Carlos Mendes',prazo:addDays(15),prioridade:'Média',valor:'78000',docs:'DARF, Certidão CND',obs:''},
  ];
  db.protocolado = [
    {num:'001',processo:'0000123-44.2023.8.26.0001',parte:'Pedro Oliveira',tipo:'Trabalhista',comarca:'SP – 5ª Vara do Trabalho',advogado:'Dr. Carlos Mendes',dataProto:'2023-08-10',ultimaMov:'2024-11-20',proxAud:addDays(44),fase:'Instrução',situacao:'Ativo',valorCausa:'85000',obs:''},
    {num:'002',processo:'0000456-77.2023.8.26.0002',parte:'Empresa Beta SA',tipo:'Tributário',comarca:'SP – 1ª Vara da Fazenda',advogado:'Dra. Ana Lima',dataProto:'2023-09-05',ultimaMov:'2024-12-01',proxAud:'',fase:'Sentença',situacao:'Aguardando Julgamento',valorCausa:'310000',obs:''},
    {num:'003',processo:'0000789-88.2023.8.26.0003',parte:'Fernanda Rocha',tipo:'Família',comarca:'SP – 2ª Vara de Família',advogado:'Dr. Carlos Mendes',dataProto:'2024-01-15',ultimaMov:'2024-10-05',proxAud:addDays(12),fase:'Contestação',situacao:'Ativo',valorCausa:'0',obs:'Divórcio litigioso'},
  ];
  db.situacao = [
    {num:'001',processo:'0000789-88.2022.8.26.0001',parte:'Roberto Alves',tipo:'Cível',resultado:'Ganho',fase:'Trânsito em Julgado',advogado:'Dr. Carlos Mendes',valorDisputa:'60000',valorAcordado:'60000',risco:'Baixo',notas:'Sentença favorável integral'},
    {num:'002',processo:'0001122-33.2022.8.26.0002',parte:'Loja Delta ME',tipo:'Trabalhista',resultado:'Acordo',fase:'Execução',advogado:'Dra. Ana Lima',valorDisputa:'35000',valorAcordado:'22000',risco:'Médio',notas:'Acordo homologado em 11/2024'},
    {num:'003',processo:'0001566-44.2023.8.26.0003',parte:'Construtora Gama',tipo:'Cível',resultado:'Em Andamento',fase:'Instrução',advogado:'Dr. Carlos Mendes',valorDisputa:'200000',valorAcordado:'',risco:'Alto',notas:'Aguardar laudo pericial'},
    {num:'004',processo:'0001789-55.2023.8.26.0004',parte:'Supermercados Omega',tipo:'Tributário',resultado:'Perdido',fase:'Recurso',advogado:'Dra. Ana Lima',valorDisputa:'95000',valorAcordado:'',risco:'Crítico',notas:'Recurso especial em análise'},
  ];
  db.honorarios = [
    {num:'001',processo:'0000123-44.2023.8.26.0001',cliente:'Pedro Oliveira',advogado:'Dr. Carlos Mendes',tipo:'Fixo',valor:'8000',statusPag:'Pago',vencimento:'2024-01-10',dataPag:'2024-01-08',valorPago:'8000',obs:''},
    {num:'002',processo:'0000456-77.2023.8.26.0002',cliente:'Empresa Beta SA',advogado:'Dra. Ana Lima',tipo:'Retainer Mensal',valor:'15000',statusPag:'Em Aberto',vencimento:addDays(10),dataPag:'',valorPago:'0',obs:''},
    {num:'003',processo:'0002345-66.2024.8.26.0002',cliente:'Maria Santos',advogado:'Dra. Ana Lima',tipo:'Êxito',valor:'24000',statusPag:'Vencido',vencimento:addDays(-15),dataPag:'',valorPago:'0',obs:'Aguardando contato'},
    {num:'004',processo:'0001566-44.2023.8.26.0003',cliente:'Construtora Gama',advogado:'Dr. Carlos Mendes',tipo:'Misto',valor:'18000',statusPag:'Parcial',vencimento:addDays(-5),dataPag:'',valorPago:'9000',obs:'Pagamento em 2 parcelas'},
  ];
  db.agenda = [
    {num:'001',processo:'0000123-44.2023.8.26.0001',tipo:'Audiência',desc:'Audiência de instrução e julgamento',data:addDays(44),hora:'14:00',local:'JTVSP Sala 5',advogado:'Dr. Carlos Mendes',status:'Pendente',obs:''},
    {num:'002',processo:'0001234-55.2024.8.26.0001',tipo:'Prazo Fatal',desc:'Prazo para protocolo da petição inicial',data:addDays(5),hora:'',local:'TJSP',advogado:'Dr. Carlos Mendes',status:'Pendente',obs:''},
    {num:'003',processo:'0002345-66.2024.8.26.0002',tipo:'Prazo Fatal',desc:'Prazo fatal protocolo + documentos',data:addDays(2),hora:'',local:'TJSP Campinas',advogado:'Dra. Ana Lima',status:'Pendente',obs:'Cliente enviou docs incompletos'},
    {num:'004',processo:'0000789-88.2023.8.26.0003',tipo:'Audiência',desc:'Audiência de conciliação – divórcio',data:addDays(12),hora:'10:30',local:'TJSP Sala 3',advogado:'Dr. Carlos Mendes',status:'Pendente',obs:''},
  ];
  db.clientes = [
    {num:'001',nome:'Pedro Oliveira',cpfCnpj:'123.456.789-00',tipo:'Pessoa Física',tel:'(11) 99999-1111',email:'pedro@email.com',advogado:'Dr. Carlos Mendes',obs:''},
    {num:'002',nome:'Empresa Beta SA',cpfCnpj:'12.345.678/0001-90',tipo:'Pessoa Jurídica',tel:'(11) 3333-4444',email:'contato@beta.com.br',advogado:'Dra. Ana Lima',obs:''},
    {num:'003',nome:'Maria Santos',cpfCnpj:'987.654.321-00',tipo:'Pessoa Física',tel:'(19) 98888-2222',email:'maria.santos@email.com',advogado:'Dra. Ana Lima',obs:''},
    {num:'004',nome:'Construtora Gama Ltda',cpfCnpj:'98.765.432/0001-10',tipo:'Pessoa Jurídica',tel:'(11) 4444-5555',email:'juridico@gama.com.br',advogado:'Dr. Carlos Mendes',obs:''},
  ];
  db.documentos = [
    {num:'001',processo:'0000123-44.2023.8.26.0001',tipo:'Petição Inicial',desc:'Petição inicial trabalhista',emissao:'2023-08-01',enviadoPor:'Dr. Carlos Mendes',status:'Arquivado',obs:''},
    {num:'002',processo:'0000456-77.2023.8.26.0002',tipo:'Contestação',desc:'Contestação tributária',emissao:'2023-10-15',enviadoPor:'Dra. Ana Lima',status:'Protocolado',obs:''},
  ];
  saveDB();
}

// ─── NAVIGATION ──────────────────────────────────────────────────────────────
const PAGE_META = {
  dashboard:  { title: 'Dashboard',           desc: 'Visão geral do escritório' },
  falta:      { title: 'Falta Protocolar',     desc: 'Processos aguardando protocolo' },
  protocolado:{ title: 'Protocolado',          desc: 'Processos distribuídos e em andamento' },
  situacao:   { title: 'Situação',             desc: 'Acompanhamento e resultados' },
  honorarios: { title: 'Honorários',           desc: 'Controle de cobranças e pagamentos' },
  financeiro: { title: 'Relatório Financeiro', desc: 'Consolidado financeiro' },
  agenda:     { title: 'Prazos e Agenda',      desc: 'Prazos processuais e audiências' },
  clientes:   { title: 'Clientes',             desc: 'Cadastro de clientes e partes' },
  documentos: { title: 'Documentos',           desc: 'Gestão de peças e certidões' },
};

function goPage(el, pg) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('pg-' + pg).classList.add('active');
  const meta = PAGE_META[pg] || {};
  document.getElementById('page-title').textContent = meta.title || pg;
  document.getElementById('page-desc').textContent = meta.desc || '';
  currentPage = pg;
  renderPage(pg);
  updateBadges();
}

function renderPage(pg) {
  const fn = { dashboard: renderDash, falta: renderFalta, protocolado: renderProto, situacao: renderSit, honorarios: renderHon, financeiro: renderFin, agenda: renderAgenda, clientes: renderClientes, documentos: renderDocs };
  if (fn[pg]) fn[pg]();
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function daysTo(ds) {
  if (!ds) return null;
  const today = new Date(); today.setHours(0,0,0,0);
  const d = new Date(ds + 'T00:00:00'); d.setHours(0,0,0,0);
  return Math.round((d - today) / 86400000);
}

function daysBadge(d) {
  if (d === null) return '';
  if (d < 0) return `<span class="badge badge-red">${d}d</span>`;
  if (d === 0) return `<span class="badge badge-red">Hoje</span>`;
  if (d <= 3) return `<span class="badge badge-red">${d}d</span>`;
  if (d <= 7) return `<span class="badge badge-amber">${d}d</span>`;
  return `<span class="badge badge-green">${d}d</span>`;
}

function prioBadge(p) {
  const m = { Urgente:'badge-red', Alta:'badge-amber', Média:'badge-accent', Baixa:'badge-gray' };
  return `<span class="badge ${m[p]||'badge-gray'}">${p||'—'}</span>`;
}

function resultBadge(r) {
  const m = { Ganho:'badge-green', Perdido:'badge-red', Acordo:'badge-amber', 'Em Andamento':'badge-accent', Arquivado:'badge-gray', 'Ganho Parcial':'badge-green' };
  return `<span class="badge ${m[r]||'badge-gray'}">${r||'—'}</span>`;
}

function statusBadge(s) {
  const m = { Pago:'badge-green', Vencido:'badge-red', 'Em Aberto':'badge-amber', Parcial:'badge-purple', Cancelado:'badge-gray', Negociando:'badge-accent' };
  return `<span class="badge ${m[s]||'badge-gray'}">${s||'—'}</span>`;
}

function riscoBadge(r) {
  const m = { Baixo:'badge-green', Médio:'badge-amber', Alto:'badge-red', Crítico:'badge-red' };
  return `<span class="badge ${m[r]||'badge-gray'}">${r||'—'}</span>`;
}

function faseBadge(f) {
  const m = { 'Trânsito em Julgado':'badge-green', Execução:'badge-purple', Arquivado:'badge-gray', Sentença:'badge-amber', Recurso:'badge-amber', Ativo:'badge-green', 'Aguardando Julgamento':'badge-accent', 'Em Recurso':'badge-amber' };
  return `<span class="badge ${m[f]||'badge-accent'}">${f||'—'}</span>`;
}

function fmtMoney(v) {
  const n = parseFloat(v || 0);
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function actionBtns(mod, idx) {
  return `<span style="display:flex;gap:4px">
    <button class="action-btn" onclick="editRecord('${mod}',${idx})" title="Editar"><i class="ti ti-edit"></i></button>
    <button class="action-btn danger" onclick="deleteRecord('${mod}',${idx})" title="Excluir"><i class="ti ti-trash"></i></button>
  </span>`;
}

function emptyRow(cols, msg) {
  return `<tr><td colspan="${cols}" class="empty-state"><i class="ti ti-mood-empty"></i><p>${msg}</p></td></tr>`;
}

function updateBadges() {
  document.getElementById('nb-falta').textContent = db.falta.length;
  document.getElementById('nb-proto').textContent = db.protocolado.length;
  const urg = db.agenda.filter(a => { const d = daysTo(a.data); return d !== null && d <= 7 && a.status === 'Pendente'; }).length;
  document.getElementById('nb-agenda').textContent = urg;
  document.getElementById('sidebar-footer').textContent = 'Atualizado ' + new Date().toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'});
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function renderDash() {
  const urg = db.agenda.filter(a => { const d = daysTo(a.data); return d !== null && d <= 7 && a.status === 'Pendente'; }).length;
  const ganhos = db.situacao.filter(s => s.resultado === 'Ganho').length;
  const total = db.falta.length + db.protocolado.length;
  const honAberto = db.honorarios.filter(h => h.statusPag === 'Em Aberto' || h.statusPag === 'Vencido').reduce((s,h) => s + parseFloat(h.valor||0), 0);
  const vencido = db.honorarios.filter(h => h.statusPag === 'Vencido').length;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi accent"><div class="kpi-label"><i class="ti ti-files"></i> Total de Processos</div><div class="kpi-value">${total}</div><div class="kpi-sub">cadastrados</div></div>
    <div class="kpi" style="border-left:3px solid var(--amber)"><div class="kpi-label"><i class="ti ti-clipboard-list"></i> Falta Protocolar</div><div class="kpi-value" style="color:var(--amber)">${db.falta.length}</div><div class="kpi-sub">aguardando</div></div>
    <div class="kpi green"><div class="kpi-label"><i class="ti ti-circle-check"></i> Protocolados</div><div class="kpi-value">${db.protocolado.length}</div><div class="kpi-sub">em andamento</div></div>
    <div class="kpi red"><div class="kpi-label"><i class="ti ti-alert-triangle"></i> Prazos Urgentes</div><div class="kpi-value">${urg}</div><div class="kpi-sub">próximos 7 dias</div></div>
    <div class="kpi green"><div class="kpi-label"><i class="ti ti-trophy"></i> Processos Ganhos</div><div class="kpi-value">${ganhos}</div><div class="kpi-sub">resultados</div></div>
    <div class="kpi" style="border-left:3px solid var(--red)"><div class="kpi-label"><i class="ti ti-coin"></i> Hon. a Receber</div><div class="kpi-value" style="color:var(--red);font-size:18px">${fmtMoney(honAberto)}</div><div class="kpi-sub">${vencido} vencido(s)</div></div>
  `;

  const urgList = db.agenda.filter(a => { const d = daysTo(a.data); return d !== null && d <= 7 && a.status === 'Pendente'; }).sort((a,b) => new Date(a.data) - new Date(b.data));
  const tbU = document.getElementById('tb-urg');
  tbU.innerHTML = urgList.length
    ? urgList.map(a => { const d = daysTo(a.data); return `<tr class="${d<=0?'row-urgent':''}"><td class="mono">${a.processo}</td><td>${a.tipo}: ${a.desc}</td><td>${a.data||'—'}</td><td>${a.advogado}</td><td>${daysBadge(d)}</td></tr>`; }).join('')
    : emptyRow(5, 'Nenhum prazo urgente nos próximos 7 dias');

  const recentes = [...db.falta.map(p=>({...p,mod:'Falta Protocolar'})), ...db.protocolado.map(p=>({...p,mod:'Protocolado'}))].slice(-6).reverse();
  document.getElementById('tb-recentes').innerHTML = recentes.length
    ? recentes.map(p => `<tr><td class="mono">${p.processo}</td><td>${p.autora||p.parte||'—'}</td><td>${p.tipo}</td><td><span class="badge badge-gray">${p.mod}</span></td><td>${faseBadge(p.situacao||p.fase||'—')}</td></tr>`).join('')
    : emptyRow(5, 'Nenhum processo cadastrado ainda');
}

// ─── FALTA PROTOCOLAR ────────────────────────────────────────────────────────
function renderFalta() {
  const busca = (document.getElementById('f-falta-busca')||{value:''}).value.toLowerCase();
  const prio = (document.getElementById('f-falta-prio')||{value:''}).value;
  const tipo = (document.getElementById('f-falta-tipo')||{value:''}).value;
  const list = db.falta.filter(p =>
    (!busca || (p.processo+p.autora+p.re).toLowerCase().includes(busca)) &&
    (!prio || p.prioridade === prio) && (!tipo || p.tipo === tipo));
  document.getElementById('tb-falta').innerHTML = list.length
    ? list.map((p,i) => {
        const d = daysTo(p.prazo);
        return `<tr class="${d!==null&&d<=3?'row-urgent':''}">
          <td>${p.num}</td><td class="mono">${p.processo}</td><td>${p.autora}</td><td>${p.re}</td>
          <td>${p.tipo}</td><td>${p.advogado}</td><td>${p.prazo||'—'}</td>
          <td>${daysBadge(d)}</td><td>${prioBadge(p.prioridade)}</td>
          <td>${actionBtns('falta', db.falta.indexOf(p))}</td></tr>`;
      }).join('')
    : emptyRow(10, 'Nenhum processo encontrado');
}

// ─── PROTOCOLADO ─────────────────────────────────────────────────────────────
function renderProto() {
  const busca = (document.getElementById('f-proto-busca')||{value:''}).value.toLowerCase();
  const fase = (document.getElementById('f-proto-fase')||{value:''}).value;
  const sit = (document.getElementById('f-proto-sit')||{value:''}).value;
  const list = db.protocolado.filter(p =>
    (!busca || (p.processo+p.parte).toLowerCase().includes(busca)) &&
    (!fase || p.fase === fase) && (!sit || p.situacao === sit));
  document.getElementById('tb-proto').innerHTML = list.length
    ? list.map(p => `<tr>
        <td>${p.num}</td><td class="mono">${p.processo}</td><td>${p.parte}</td>
        <td>${p.tipo}</td><td>${p.comarca}</td><td>${p.advogado}</td>
        <td>${p.dataProto||'—'}</td><td>${p.proxAud||'—'}</td>
        <td>${faseBadge(p.fase)}</td><td>${faseBadge(p.situacao)}</td>
        <td>${actionBtns('protocolado', db.protocolado.indexOf(p))}</td></tr>`).join('')
    : emptyRow(11, 'Nenhum processo encontrado');
}

// ─── SITUAÇÃO ────────────────────────────────────────────────────────────────
function renderSit() {
  const busca = (document.getElementById('f-sit-busca')||{value:''}).value.toLowerCase();
  const res = (document.getElementById('f-sit-resultado')||{value:''}).value;
  const risco = (document.getElementById('f-sit-risco')||{value:''}).value;
  const list = db.situacao.filter(p =>
    (!busca || (p.processo+p.parte).toLowerCase().includes(busca)) &&
    (!res || p.resultado === res) && (!risco || p.risco === risco));
  document.getElementById('tb-sit').innerHTML = list.length
    ? list.map(p => `<tr>
        <td>${p.num}</td><td class="mono">${p.processo}</td><td>${p.parte}</td>
        <td>${p.tipo}</td><td>${resultBadge(p.resultado)}</td>
        <td>${p.fase}</td><td>${p.advogado}</td>
        <td style="font-family:'DM Mono',monospace;font-size:11px">${fmtMoney(p.valorDisputa)}</td>
        <td style="font-family:'DM Mono',monospace;font-size:11px">${p.valorAcordado ? fmtMoney(p.valorAcordado) : '—'}</td>
        <td>${riscoBadge(p.risco)}</td>
        <td>${actionBtns('situacao', db.situacao.indexOf(p))}</td></tr>`).join('')
    : emptyRow(11, 'Nenhum processo encontrado');
}

// ─── HONORÁRIOS ──────────────────────────────────────────────────────────────
function renderHon() {
  const busca = (document.getElementById('f-hon-busca')||{value:''}).value.toLowerCase();
  const st = (document.getElementById('f-hon-status')||{value:''}).value;
  const tipo = (document.getElementById('f-hon-tipo')||{value:''}).value;
  const list = db.honorarios.filter(h =>
    (!busca || (h.processo+h.cliente).toLowerCase().includes(busca)) &&
    (!st || h.statusPag === st) && (!tipo || h.tipo === tipo));
  document.getElementById('tb-hon').innerHTML = list.length
    ? list.map(h => {
        const saldo = parseFloat(h.valor||0) - parseFloat(h.valorPago||0);
        return `<tr>
          <td>${h.num}</td><td class="mono">${h.processo}</td><td>${h.cliente}</td>
          <td>${h.advogado}</td><td>${h.tipo}</td>
          <td class="mono">${fmtMoney(h.valor)}</td>
          <td class="mono" style="color:var(--green)">${fmtMoney(h.valorPago)}</td>
          <td class="mono" style="color:${saldo>0?'var(--red)':'var(--green)'};font-weight:600">${fmtMoney(saldo)}</td>
          <td>${h.vencimento||'—'}</td>
          <td>${statusBadge(h.statusPag)}</td>
          <td>${actionBtns('honorarios', db.honorarios.indexOf(h))}</td></tr>`;
      }).join('')
    : emptyRow(11, 'Nenhum honorário encontrado');
}

// ─── FINANCEIRO ──────────────────────────────────────────────────────────────
function renderFin() {
  const totalContr = db.honorarios.reduce((s,h) => s+parseFloat(h.valor||0), 0);
  const totalPago = db.honorarios.reduce((s,h) => s+parseFloat(h.valorPago||0), 0);
  const saldo = totalContr - totalPago;
  const vencido = db.honorarios.filter(h => h.statusPag==='Vencido').reduce((s,h) => s+parseFloat(h.valor||0), 0);
  const ganhos = db.situacao.filter(s => s.resultado==='Ganho').length;
  const perdidos = db.situacao.filter(s => s.resultado==='Perdido').length;
  const acordos = db.situacao.filter(s => s.resultado==='Acordo').length;
  const total = db.falta.length + db.protocolado.length + db.situacao.length;
  const taxa = ganhos + perdidos > 0 ? Math.round(ganhos / (ganhos+perdidos) * 100) : 0;

  document.getElementById('fin-content').innerHTML = `
    <div class="fin-block">
      <div class="fin-block-title"><i class="ti ti-coin"></i> Honorários</div>
      <div class="fin-row"><span>Total Contratado</span><span class="fin-val">${fmtMoney(totalContr)}</span></div>
      <div class="fin-row"><span>Total Recebido</span><span class="fin-val" style="color:var(--green)">${fmtMoney(totalPago)}</span></div>
      <div class="fin-row"><span>Saldo a Receber</span><span class="fin-val" style="color:var(--accent)">${fmtMoney(saldo)}</span></div>
      <div class="fin-row"><span style="color:var(--red)">Honorários Vencidos</span><span class="fin-val" style="color:var(--red)">${fmtMoney(vencido)}</span></div>
      <div class="fin-row" style="border-top:2px solid var(--border);padding-top:12px;margin-top:4px">
        <span>Inadimplência</span>
        <span class="fin-val">${totalContr > 0 ? Math.round((saldo/totalContr)*100) : 0}%</span>
      </div>
    </div>
    <div class="fin-block">
      <div class="fin-block-title"><i class="ti ti-chart-pie"></i> Processos</div>
      <div class="fin-row"><span>Total Cadastrados</span><span class="fin-val">${total}</span></div>
      <div class="fin-row"><span style="color:var(--green)">Ganhos</span><span class="fin-val" style="color:var(--green)">${ganhos}</span></div>
      <div class="fin-row"><span style="color:var(--red)">Perdidos</span><span class="fin-val" style="color:var(--red)">${perdidos}</span></div>
      <div class="fin-row"><span style="color:var(--amber)">Acordos</span><span class="fin-val" style="color:var(--amber)">${acordos}</span></div>
      <div class="fin-row"><span>Em Andamento</span><span class="fin-val">${db.situacao.filter(s=>s.resultado==='Em Andamento').length}</span></div>
      <div class="fin-row" style="border-top:2px solid var(--border);padding-top:12px;margin-top:4px">
        <span>Taxa de Êxito</span>
        <span class="fin-val" style="color:var(--green);font-size:18px;font-weight:700">${taxa}%</span>
      </div>
    </div>
    <div class="fin-block" style="grid-column:1/-1">
      <div class="fin-block-title"><i class="ti ti-list"></i> Status de Honorários por Tipo</div>
      ${['Pago','Em Aberto','Vencido','Parcial','Cancelado'].map(s => {
        const count = db.honorarios.filter(h => h.statusPag===s).length;
        const tot = db.honorarios.filter(h => h.statusPag===s).reduce((a,h) => a+parseFloat(h.valor||0),0);
        return `<div class="fin-row"><span>${statusBadge(s)}</span><span>${count} registro(s)</span><span class="fin-val">${fmtMoney(tot)}</span></div>`;
      }).join('')}
    </div>
  `;
}

// ─── AGENDA ──────────────────────────────────────────────────────────────────
function renderAgenda() {
  const busca = (document.getElementById('f-ag-busca')||{value:''}).value.toLowerCase();
  const tipo = (document.getElementById('f-ag-tipo')||{value:''}).value;
  const st = (document.getElementById('f-ag-status')||{value:''}).value;
  const list = db.agenda.filter(a =>
    (!busca || (a.processo+a.desc).toLowerCase().includes(busca)) &&
    (!tipo || a.tipo === tipo) && (!st || a.status === st))
    .sort((a,b) => new Date(a.data) - new Date(b.data));
  document.getElementById('tb-agenda').innerHTML = list.length
    ? list.map(a => {
        const d = daysTo(a.data);
        return `<tr class="${d!==null&&d<=3&&a.status==='Pendente'?'row-urgent':''}">
          <td>${a.num}</td><td class="mono">${a.processo}</td>
          <td><span class="badge badge-accent">${a.tipo}</span></td>
          <td>${a.desc}</td><td>${a.data||'—'}</td><td>${a.hora||'—'}</td>
          <td>${a.local||'—'}</td><td>${a.advogado}</td>
          <td>${daysBadge(d)}</td><td>${statusBadge(a.status)}</td>
          <td>${actionBtns('agenda', db.agenda.indexOf(a))}</td></tr>`;
      }).join('')
    : emptyRow(11, 'Nenhum evento encontrado');
}

// ─── CLIENTES ────────────────────────────────────────────────────────────────
function renderClientes() {
  const busca = (document.getElementById('f-cli-busca')||{value:''}).value.toLowerCase();
  const tipo = (document.getElementById('f-cli-tipo')||{value:''}).value;
  const list = db.clientes.filter(c =>
    (!busca || c.nome.toLowerCase().includes(busca)) && (!tipo || c.tipo === tipo));
  document.getElementById('tb-clientes').innerHTML = list.length
    ? list.map(c => `<tr>
        <td>${c.num}</td><td><strong>${c.nome}</strong></td>
        <td class="mono">${c.cpfCnpj||'—'}</td>
        <td><span class="badge badge-accent">${c.tipo}</span></td>
        <td>${c.tel||'—'}</td><td style="color:var(--accent)">${c.email||'—'}</td>
        <td>${c.advogado||'—'}</td>
        <td>${actionBtns('clientes', db.clientes.indexOf(c))}</td></tr>`).join('')
    : emptyRow(8, 'Nenhum cliente encontrado');
}

// ─── DOCUMENTOS ──────────────────────────────────────────────────────────────
function renderDocs() {
  const busca = (document.getElementById('f-doc-busca')||{value:''}).value.toLowerCase();
  const tipo = (document.getElementById('f-doc-tipo')||{value:''}).value;
  const list = db.documentos.filter(d =>
    (!busca || (d.processo+d.desc).toLowerCase().includes(busca)) && (!tipo || d.tipo === tipo));
  document.getElementById('tb-docs').innerHTML = list.length
    ? list.map(d => `<tr>
        <td>${d.num}</td><td class="mono">${d.processo}</td>
        <td><span class="badge badge-gray">${d.tipo}</span></td>
        <td>${d.desc}</td><td>${d.emissao||'—'}</td><td>${d.enviadoPor||'—'}</td>
        <td>${statusBadge(d.status)}</td>
        <td>${actionBtns('documentos', db.documentos.indexOf(d))}</td></tr>`).join('')
    : emptyRow(8, 'Nenhum documento encontrado');
}

// ─── MODAL / CRUD ─────────────────────────────────────────────────────────────
const FORMS = {
  falta: { title: 'Processo – Falta Protocolar', fields: [
    {k:'processo',l:'Nº do Processo',full:true},
    {k:'autora',l:'Parte Autora'},{k:'re',l:'Parte Ré'},
    {k:'tipo',l:'Tipo de Ação',type:'select',opts:['Trabalhista','Cível','Criminal','Tributário','Administrativo','Família','Previdenciário','Outro']},
    {k:'comarca',l:'Comarca / Vara'},{k:'advogado',l:'Advogado Responsável'},
    {k:'prazo',l:'Prazo Fatal',type:'date'},
    {k:'prioridade',l:'Prioridade',type:'select',opts:['Urgente','Alta','Média','Baixa']},
    {k:'valor',l:'Valor da Causa (R$)',type:'number'},{k:'docs',l:'Documentos Pendentes'},
    {k:'obs',l:'Observações',type:'textarea',full:true},
  ]},
  protocolado: { title: 'Processo Protocolado', fields: [
    {k:'processo',l:'Nº do Processo',full:true},{k:'parte',l:'Parte'},
    {k:'tipo',l:'Tipo',type:'select',opts:['Trabalhista','Cível','Criminal','Tributário','Administrativo','Família','Previdenciário']},
    {k:'comarca',l:'Comarca / Vara'},{k:'advogado',l:'Advogado'},
    {k:'dataProto',l:'Data do Protocolo',type:'date'},{k:'proxAud',l:'Próxima Audiência',type:'date'},
    {k:'fase',l:'Fase Processual',type:'select',opts:['Inicial','Citação','Contestação','Instrução','Sentença','Recurso','Trânsito em Julgado','Execução','Arquivado']},
    {k:'situacao',l:'Situação',type:'select',opts:['Ativo','Suspenso','Arquivado','Aguardando Julgamento','Em Recurso','Execução']},
    {k:'valorCausa',l:'Valor da Causa (R$)',type:'number'},
    {k:'obs',l:'Observações',type:'textarea',full:true},
  ]},
  situacao: { title: 'Situação do Processo', fields: [
    {k:'processo',l:'Nº do Processo',full:true},{k:'parte',l:'Parte'},
    {k:'tipo',l:'Tipo de Ação'},{k:'advogado',l:'Advogado'},
    {k:'resultado',l:'Resultado',type:'select',opts:['Em Andamento','Ganho','Perdido','Acordo','Arquivado','Ganho Parcial']},
    {k:'fase',l:'Fase Atual'},
    {k:'valorDisputa',l:'Valor em Disputa (R$)',type:'number'},{k:'valorAcordado',l:'Valor Acordado/Cond. (R$)',type:'number'},
    {k:'risco',l:'Nível de Risco',type:'select',opts:['Baixo','Médio','Alto','Crítico']},
    {k:'notas',l:'Notas Estratégicas',type:'textarea',full:true},
  ]},
  honorarios: { title: 'Honorários', fields: [
    {k:'processo',l:'Nº do Processo',full:true},{k:'cliente',l:'Cliente'},{k:'advogado',l:'Advogado'},
    {k:'tipo',l:'Tipo de Honorário',type:'select',opts:['Fixo','Êxito','Misto','Consultoria','Retainer Mensal','Ad Hoc']},
    {k:'valor',l:'Valor Contratado (R$)',type:'number'},{k:'valorPago',l:'Valor Pago (R$)',type:'number'},
    {k:'statusPag',l:'Status',type:'select',opts:['Em Aberto','Pago','Parcial','Vencido','Cancelado','Negociando']},
    {k:'vencimento',l:'Data de Vencimento',type:'date'},{k:'dataPag',l:'Data de Pagamento',type:'date'},
    {k:'obs',l:'Observações',type:'textarea',full:true},
  ]},
  agenda: { title: 'Prazo / Evento', fields: [
    {k:'processo',l:'Nº do Processo',full:true},
    {k:'tipo',l:'Tipo de Evento',type:'select',opts:['Audiência','Prazo Fatal','Prazo Recursal','Protocolo','Julgamento','Perícia','Depoimento','Reunião','Outro']},
    {k:'desc',l:'Descrição',full:true},
    {k:'data',l:'Data',type:'date'},{k:'hora',l:'Horário',type:'time'},
    {k:'local',l:'Local / Vara'},{k:'advogado',l:'Advogado'},
    {k:'status',l:'Status',type:'select',opts:['Pendente','Concluído','Cancelado','Adiado']},
    {k:'obs',l:'Observações',type:'textarea',full:true},
  ]},
  clientes: { title: 'Cliente / Parte', fields: [
    {k:'nome',l:'Nome / Razão Social',full:true},{k:'cpfCnpj',l:'CPF / CNPJ'},
    {k:'tipo',l:'Tipo',type:'select',opts:['Pessoa Física','Pessoa Jurídica','Ente Público','Terceiro']},
    {k:'tel',l:'Telefone'},{k:'email',l:'E-mail'},
    {k:'advogado',l:'Advogado Responsável'},
    {k:'obs',l:'Observações',type:'textarea',full:true},
  ]},
  documentos: { title: 'Documento', fields: [
    {k:'processo',l:'Nº do Processo',full:true},
    {k:'tipo',l:'Tipo',type:'select',opts:['Petição Inicial','Contestação','Recurso','Certidão','Contrato','Procuração','Laudo','Ofício','Sentença','Acórdão','Outro']},
    {k:'desc',l:'Descrição',full:true},
    {k:'emissao',l:'Data de Emissão',type:'date'},{k:'enviadoPor',l:'Enviado por'},
    {k:'status',l:'Status',type:'select',opts:['Pendente','Protocolado','Arquivado','Cancelado']},
    {k:'obs',l:'Observações',type:'textarea',full:true},
  ]},
};

function openModal(mod, data) {
  const m = mod || currentPage;
  if (!FORMS[m]) return;
  editingModule = m;
  const cfg = FORMS[m];
  document.getElementById('modal-title').textContent = (editingIdx !== null ? 'Editar ' : 'Novo ') + cfg.title;
  document.getElementById('modal-body').innerHTML = `<div class="form-grid">${
    cfg.fields.map(f => `<div class="fg ${f.full?'full':''}">
      <label>${f.l}</label>
      ${f.type==='select'
        ? `<select id="mf_${f.k}"><option value="">Selecione...</option>${f.opts.map(o=>`<option value="${o}"${data&&data[f.k]===o?' selected':''}>${o}</option>`).join('')}</select>`
        : f.type==='textarea'
        ? `<textarea id="mf_${f.k}">${data?data[f.k]||'':''}</textarea>`
        : `<input id="mf_${f.k}" type="${f.type||'text'}" value="${data?data[f.k]||'':''}">`
      }
    </div>`).join('')
  }</div>`;
  document.getElementById('overlay').classList.add('open');
}

function closeModal() {
  document.getElementById('overlay').classList.remove('open');
  editingIdx = null;
  editingModule = null;
}

function saveModal() {
  const m = editingModule;
  if (!FORMS[m]) return;
  const cfg = FORMS[m];
  const obj = {};
  cfg.fields.forEach(f => { const el = document.getElementById('mf_'+f.k); if(el) obj[f.k] = el.value; });
  if (editingIdx !== null) {
    obj.num = db[m][editingIdx].num;
    db[m][editingIdx] = obj;
    toast('Registro atualizado com sucesso');
  } else {
    obj.num = String(db[m].length + 1).padStart(3, '0');
    db[m].push(obj);
    toast('Registro adicionado com sucesso');
  }
  saveDB();
  closeModal();
  renderPage(currentPage);
  updateBadges();
}

function editRecord(mod, idx) {
  editingIdx = idx;
  editingModule = mod;
  openModal(mod, db[mod][idx]);
}

function deleteRecord(mod, idx) {
  if (!confirm('Confirma a exclusão deste registro?')) return;
  db[mod].splice(idx, 1);
  db[mod].forEach((r, i) => r.num = String(i+1).padStart(3,'0'));
  saveDB();
  renderPage(currentPage);
  updateBadges();
  toast('Registro excluído');
}

// ─── EXPORT / IMPORT ─────────────────────────────────────────────────────────
function exportJSON() {
  const data = { sistema: 'Controladoria Jurídica', exportadoEm: new Date().toLocaleString('pt-BR'), ...db };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `controladoria_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  toast('Dados exportados com sucesso');
}

function importJSON() { document.getElementById('import-file').click(); }

function doImport(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(ev.target.result);
      ['falta','protocolado','situacao','honorarios','agenda','clientes','documentos'].forEach(k => {
        if (parsed[k]) db[k] = parsed[k];
      });
      saveDB();
      renderPage(currentPage);
      updateBadges();
      toast('Dados importados com sucesso');
    } catch(err) { alert('Erro ao importar: arquivo inválido.'); }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// ─── TOAST ───────────────────────────────────────────────────────────────────
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ─── KEYBOARD ────────────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ─── INIT ────────────────────────────────────────────────────────────────────
loadDB();
if (!db.falta.length && !db.protocolado.length) seedDemo();
renderDash();
updateBadges();
