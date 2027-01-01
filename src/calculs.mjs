// SPDX-License-Identifier: GPL-3.0-only
// Toute longueur est convertie en mm avant une opération entre unités.
// Les conventions physiques sont documentées dans docs/mesures.md.
export const DIDOT = 1000 / 2660;
export const AMERICAN = 0.013837 * 25.4;
export const DTP = 25.4 / 72;
export const SYSTEMS = [
  { id: 'metrique', label: 'Métrique', units: [
    { id: 'mm', name: 'Millimètre', symbol: 'mm', mm: 1 },
    { id: 'cm', name: 'Centimètre', symbol: 'cm', mm: 10 }
  ]},
  { id: 'didot', label: 'Didot', units: [
    { id: 'dd', name: 'Point Didot', symbol: 'dd', mm: DIDOT },
    { id: 'cc', name: 'Cicéro', symbol: 'cc', mm: 12 * DIDOT, subdiv: 'dd' }
  ]},
  { id: 'american', label: 'Pica historique', units: [
    { id: 'uspt', name: 'Point anglo-américain', symbol: 'pt hist.', mm: AMERICAN },
    { id: 'uspc', name: 'Pica historique', symbol: 'pc hist.', mm: 12 * AMERICAN, subdiv: 'uspt' }
  ]},
  { id: 'dtp', label: 'PAO / PostScript', units: [
    { id: 'pt', name: 'Point DTP', symbol: 'pt DTP', mm: DTP },
    { id: 'pc', name: 'Pica DTP', symbol: 'pc DTP', mm: 12 * DTP, subdiv: 'pt' }
  ]},
  { id: 'imperial', label: 'Impérial', units: [
    { id: 'in', name: 'Pouce', symbol: '″', mm: 25.4 }
  ]}
];
export const UNITS = Object.fromEntries(SYSTEMS.flatMap(g => g.units.map(u => [u.id, u])));
export const numberFormat = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 6, useGrouping: true});
export const format = (n, digits = 4) => new Intl.NumberFormat('fr-FR', {maximumFractionDigits:digits, useGrouping:true}).format(Math.abs(n) < 1e-10 ? 0 : n);
export function parseNumber(raw) {
  const clean = String(raw).trim().replace(/\s/g, '').replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(clean)) throw new Error('Saisissez un nombre valide (ex. 12,5).');
  const n = Number(clean);
  if (!Number.isFinite(n) || Math.abs(n) > 1e9) throw new Error('Valeur trop grande.');
  return n;
}
export function unit(id) {
  if (!UNITS[id]) throw new Error('Unité inconnue.');
  return UNITS[id];
}
export function parseLength(raw, id) {
  const u = unit(id);
  const input = String(raw).trim();
  if (input.includes(':')) {
    if (!u.subdiv) throw new Error('La notation 15:7 est réservée aux cicéros et picas.');
    const match = input.match(/^([+-]?\d+)\s*:\s*(\d+(?:[.,]\d+)?)$/);
    if (!match) throw new Error('Saisissez par exemple 15:7 (15 unités et 7 points).');
    const whole = parseNumber(match[1]), remainder = parseNumber(match[2]);
    if (remainder >= 12) throw new Error('Les points restants doivent être inférieurs à 12.');
    return (match[1].startsWith('-') ? -1 : 1) * (Math.abs(whole) + remainder / 12) * u.mm;
  }
  return parseNumber(input) * u.mm;
}
export const fromMM = (mm, id) => mm / unit(id).mm;
export function mixed(mm, id, digits = 3) {
  const u = unit(id);
  if (!u.subdiv) return '';
  const factor = 10 ** digits;
  const total = Math.round(Math.abs(mm / unit(u.subdiv).mm) * factor) / factor;
  const whole = Math.floor(total / 12);
  const remain = Math.round((total - whole * 12) * factor) / factor;
  return (mm < 0 && total > 0 ? '−' : '') + format(whole, 0) + ' ' + u.symbol + ' + ' + format(remain, digits) + ' ' + unit(u.subdiv).symbol;
}
export function ensureNonnegative(mm, label) {
  if (!Number.isFinite(mm) || mm < 0) throw new Error(label + ' doit être positif ou nul.');
  return mm;
}
export function count(raw, min = 1) {
  const n = parseNumber(raw);
  if (!Number.isInteger(n) || n < min || n > 1000000) throw new Error('Saisissez un nombre entier entre ' + min + ' et 1 000 000.');
  return n;
}
export function arithmetic(a, op, b) {
  let result;
  if (op === '+') result = a + b;
  else if (op === '-') result = a - b;
  else if (op === '*') result = a * b;
  else if (op === '/') {
    if (b === 0) throw new Error('La division par zéro est impossible.');
    result = a / b;
  } else throw new Error('Opération inconnue.');
  if (!Number.isFinite(result) || Math.abs(result) > 1e12) throw new Error('Résultat trop grand.');
  return result;
}
export function galley(body, blank, lines) {
  ensureNonnegative(body, 'Le corps');
  ensureNonnegative(blank, 'Le blanc entre les lignes');
  if (body === 0) throw new Error('Le corps doit être supérieur à zéro.');
  if (!Number.isInteger(lines) || lines < 1 || lines > 1000000) throw new Error('Nombre de lignes invalide.');
  return {height: body * lines + blank * (lines - 1), pitch:body + blank, totalBlank:blank * (lines - 1)};
}
export function fitGalley(body, blank, height) {
  ensureNonnegative(height, 'La hauteur disponible');
  galley(body, blank, 1);
  const tol = Math.max(1, height) * 1e-12;
  const n = Math.max(0, Math.floor((height + blank + tol) / (body + blank)));
  if (n > 1000000) throw new Error('Nombre de lignes trop grand.');
  const used = n ? galley(body, blank, n).height : 0;
  return {lines:n, used, remaining:Math.max(0, height - used)};
}
export function justify(target, occupied, gaps, increment) {
  ensureNonnegative(target, 'La justification');
  ensureNonnegative(occupied, 'La longueur occupée');
  if (!Number.isInteger(gaps) || gaps < 1 || gaps > 1000000) throw new Error('Nombre d’espaces invalide.');
  if (!Number.isFinite(increment) || increment <= 0) throw new Error('Le pas doit être positif.');
  const blank = target - occupied;
  if (blank < -1e-9) return {overflow:-blank};
  const available = Math.max(0, blank);
  let steps = Math.floor(available / increment + 1e-9);
  if (!Number.isSafeInteger(steps)) throw new Error('Le pas de répartition est trop petit.');
  // Répartir exactement les multiples du pas, sans dépasser la mesure.
  const low = Math.floor(steps / gaps);
  const highCount = steps % gaps;
  return {blank:available, ideal:available / gaps, low:low * increment, high:(low + 1) * increment,
    lowCount:gaps - highCount, highCount, remainder:Math.max(0, available - steps * increment)};
}

// Répartit une longueur linéaire cumulée à justification et composition constantes.
// Les colonnes de départ sont de même hauteur, hormis éventuellement la dernière.
export function redistributeColumns(before, after, height, last = null) {
  for (const n of [before, after]) {
    if (!Number.isInteger(n) || n < 1 || n > 1000000) throw new Error('Le nombre de colonnes doit être un entier positif.');
  }
  ensureNonnegative(height, 'La hauteur de colonne');
  if (last !== null) {
    ensureNonnegative(last, 'La hauteur de la dernière colonne');
    if (last > height) throw new Error('La dernière colonne ne peut pas dépasser une colonne pleine.');
  }
  const total = (before - 1) * height + (last ?? height);
  if (!Number.isFinite(total) || total > 1e12) throw new Error('Longueur cumulée trop grande.');
  return {total, height:total / after};
}
