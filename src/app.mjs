// SPDX-License-Identifier: GPL-3.0-only
import {SYSTEMS, UNITS, unit, format, mixed, parseLength, parseNumber, count, fromMM, ensureNonnegative, arithmetic, galley, fitGalley, justify, redistributeColumns} from './calculs.mjs';

const $ = id => document.getElementById(id);
const value = id => $(id).value;
const make = (tag, cls, txt) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (txt !== undefined) el.textContent = txt;
  return el;
};

for (const select of document.querySelectorAll('[data-units]')) {
  for (const group of SYSTEMS) {
    const optgroup = make('optgroup'); optgroup.label = group.label;
    for (const u of group.units) {
      const option = make('option', '', u.name + ' (' + u.symbol + ')'); option.value = u.id;
      optgroup.append(option);
    }
    select.append(optgroup);
  }
  select.value = select.dataset.default;
}
const as = (mm, id) => format(fromMM(mm, id)) + ' ' + unit(id).symbol;
function keyboard(input, id) {
  $(input).inputMode = unit(id).subdiv ? 'text' : 'decimal';
}
function failSafe(error, result, fn) {
  try {
    fn();
    $(error).hidden = true; $(result).hidden = false;
  } catch (e) {
    $(result).hidden = true;
    $(error).textContent = e instanceof Error ? e.message : 'Calcul impossible.';
    $(error).hidden = false;
  }
}
function resultPanel(id, name, big, secondary, details = []) {
  const r = $(id);
  r.replaceChildren(make('h2','',name), make('p','big-value',big));
  if (secondary) r.append(make('p','sub-value',secondary));
  for (const [label, val] of details) {
    const row = make('div','detail-row');
    row.append(make('span','',label), make('strong','',val)); r.append(row);
  }
}
function updateConvert() {
  const id = value('convert-unit');
  $('convert-hint').hidden = !unit(id).subdiv;
  keyboard('convert-value', id);
  failSafe('convert-error','convert-results', () => {
    const mm = parseLength(value('convert-value'), id);
    const out = $('convert-results'); out.replaceChildren();
    for (const group of SYSTEMS) {
      const card = make('article','result-card');
      card.append(make('h2','',group.label));
      const dl = make('dl');
      for (const u of group.units) {
        const row = make('div','result-row' + (u.id === id ? ' current' : ''));
        const dt = make('dt','',u.name);
        const dd = make('dd','',as(mm,u.id));
        if (u.subdiv) dd.append(make('span','mixed',mixed(mm,u.id)));
        row.append(dt,dd); dl.append(row);
      }
      card.append(dl); out.append(card);
    }
  });
}
function updateCalc() {
  const op = document.querySelector('input[name=op]:checked').value;
  const scalar = op === '*' || op === '/';
  $('calc-bu-label').hidden = scalar;
  $('calc-b-label').textContent = scalar ? (op === '*' ? 'Multiplicateur' : 'Diviseur') : 'Seconde mesure';
  const au = value('calc-au'), bu = value('calc-bu'), out = value('calc-out');
  keyboard('calc-a',au);
  if (scalar) $('calc-b').inputMode = 'decimal'; else keyboard('calc-b',bu);
  failSafe('calc-error','calc-result', () => {
    const a = parseLength(value('calc-a'), au);
    const b = scalar ? parseNumber(value('calc-b')) : parseLength(value('calc-b'), bu);
    const mm = arithmetic(a, op, b);
    resultPanel('calc-result','Résultat',as(mm,out),mixed(mm,out) || '',out === 'mm' ? [] : [['En millimètres',as(mm,'mm')]]);
  });
}
function updateCalcMode() {
  const columns = document.querySelector('input[name=calc-mode]:checked').value === 'columns';
  $('calc-measures').hidden = columns;
  $('calc-columns').hidden = !columns;
}
for (const radio of document.querySelectorAll('input[name=calc-mode]')) {
  radio.addEventListener('change', updateCalcMode);
}
updateCalcMode();
function updateColumns() {
  const u = value('col-unit');
  keyboard('col-height',u); keyboard('col-last',u);
  failSafe('col-error','col-result',() => {
    const before = count(value('col-before')), after = count(value('col-after'));
    $('col-last-label').hidden = before === 1;
    const full = parseLength(value('col-height'),u);
    const rawLast = value('col-last').trim();
    const last = before > 1 && rawLast !== '' ? parseLength(rawLast,u) : null;
    const r = redistributeColumns(before,after,full,last);
    resultPanel('col-result','Hauteur moyenne par colonne',as(r.height,u),
      format(after,0) + (after === 1 ? ' colonne' : ' colonnes') + ' à composer',
      [['Longueur totale du texte',as(r.total,u)],['Équivalent en millimètres',as(r.height,'mm')],['En cicéros et points',mixed(r.height,'cc')]]);
  });
}
function updateGalley() {
  const mode = document.querySelector('input[name=galley-mode]:checked').value;
  const byHeight = mode === 'height';
  $('galley-lines-label').hidden = !byHeight; $('galley-height-label').hidden = byHeight;
  const u = value('galley-unit'), out = value('galley-output');
  for(const id of ['galley-body','galley-blank','galley-height']) keyboard(id,u);
  failSafe('galley-error','galley-result',() => {
    const body = parseLength(value('galley-body'),u), blank = parseLength(value('galley-blank'),u);
    if (byHeight) {
      const lines = count(value('galley-lines'));
      const r = galley(body, blank, lines);
      resultPanel('galley-result','Hauteur de composition',as(r.height,out),mixed(r.height,out),
        [['En millimètres',as(r.height,'mm')],['Pas entre lignes',as(r.pitch,u)],['Total des blancs entre lignes',as(r.totalBlank,u)]]);
    } else {
      const r = fitGalley(body,blank,parseLength(value('galley-height'),u));
      resultPanel('galley-result','Lignes possibles',format(r.lines,0)+(r.lines === 1 ? ' ligne' : ' lignes'),r.lines ? '' : 'Aucune ligne entière ne tient dans cette hauteur.',
        [['Hauteur utilisée',as(r.used,out)],['Blanc restant',as(r.remaining,out)],['Blanc restant en mm',as(r.remaining,'mm')]]);
    }
  });
}
function updateJustify() {
  const u = value('justify-unit'), stepUnit = value('justify-point');
  keyboard('justify-target',u); keyboard('justify-occupied',u);
  const step = Number(value('justify-step')) * unit(stepUnit).mm;
  $('justify-system').textContent = 'Pas de répartition : ' + as(step,stepUnit) + ' (' + as(step,'mm') + ').';
  failSafe('justify-error','justify-result',() => {
    const target = parseLength(value('justify-target'),u), occupied = parseLength(value('justify-occupied'),u);
    const n = count(value('justify-gaps'));
    const r = justify(target,occupied,n,step);
    if (r.overflow !== undefined) {
      resultPanel('justify-result','Dépassement',as(r.overflow,u),'La ligne est trop longue : réduisez la longueur occupée.'); return;
    }
    const details = [['Blanc total à répartir',as(r.blank,u)],['Moyenne en millimètres',as(r.ideal,'mm')]];
    if (r.lowCount) details.push([r.lowCount + (r.lowCount === 1 ? ' espace' : ' espaces') + ' de',as(r.low,stepUnit)]);
    if (r.highCount) details.push([r.highCount + (r.highCount === 1 ? ' espace' : ' espaces') + ' de',as(r.high,stepUnit)]);
    details.push(['Blanc non réparti',as(r.remainder,stepUnit)]);
    resultPanel('justify-result','Blanc moyen par espace',as(r.ideal,stepUnit),r.remainder > 1e-8 ? 'Un blanc résiduel demande un ajustement supplémentaire.' : 'Répartition théorique selon le pas sélectionné.',details);
  });
}
for (const [id, fn] of [['convert-form',updateConvert],['calc-form',updateCalc],['columns-form',updateColumns],['galley-form',updateGalley],['justify-form',updateJustify]]) {
  const form = $(id);
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',fn);
  form.addEventListener('change',fn);
  fn();
}

function showTool() {
  const requested = location.hash.slice(1);
  const names = ['typometre','calculatrice','galee','composteur'];
  const selected = names.includes(requested) ? requested : names[0];
  for (const name of names) $(name).hidden = name !== selected;
  for (const a of document.querySelectorAll('[data-tool]')) {
    if (a.dataset.tool === selected) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.title = document.querySelector('#' + selected + ' h1').textContent + ' — Mon Saint Jean';
}
window.addEventListener('hashchange', showTool);
window.addEventListener('popstate', showTool);
for (const link of document.querySelectorAll('[data-tool], .brand')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const hash = link.hash;
    if (location.hash !== hash) history.pushState(null, '', hash);
    showTool();
    window.scrollTo(0,0);
  });
}
showTool();
let theme;
try {theme = localStorage.getItem('msj-theme');} catch {}
if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
$('theme').addEventListener('click',() => {
  const dark = document.documentElement.dataset.theme === 'dark' ||
    (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  const next = dark ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {localStorage.setItem('msj-theme', next);} catch {}
});
const onlineStatus = () => {
  $('network-status').textContent = navigator.onLine ? 'En ligne' : 'Hors connexion';
  $('network-status').classList.toggle('offline', !navigator.onLine);
};
window.addEventListener('online', onlineStatus);
window.addEventListener('offline', onlineStatus);
onlineStatus();
let installPrompt;
window.addEventListener('beforeinstallprompt', e=>{e.preventDefault(); installPrompt = e;});
window.addEventListener('appinstalled',()=>{$('install').hidden=true; installPrompt=undefined;});
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('install').hidden=true;
$('install').addEventListener('click',async ()=>{
  if (installPrompt) {
    try {await installPrompt.prompt(); await installPrompt.userChoice;} catch { $('install-dialog').showModal(); }
    installPrompt = undefined;
  } else $('install-dialog').showModal();
});
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Installation hors connexion indisponible :',e));
}
