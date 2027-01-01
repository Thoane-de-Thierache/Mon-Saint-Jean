// SPDX-License-Identifier: GPL-3.0-only
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DIDOT, AMERICAN, DTP, parseNumber, parseLength, fromMM, mixed, arithmetic, galley, fitGalley, justify, count} from '../src/calculs.mjs';
function approx(a,b,tol=1e-9) { assert.ok(Math.abs(a-b) <= tol, `${a} != ${b}`); }
test('conversions Didot et cicéro',()=>{approx(parseLength('12','dd'),parseLength('1','cc'));approx(DIDOT,1000/2660);});
test('distinction Pica historique et DTP',()=>{approx(AMERICAN,.3514598);approx(DTP,25.4/72);assert.notEqual(AMERICAN,DTP);approx(parseLength('6','pc'),25.4);});
test('conversion métrique et pouce',()=>{approx(parseLength('2,54','cm'),25.4);approx(fromMM(25.4,'in'),1);});
test('décimales et notation composée',()=>{approx(parseNumber('1,5'),1.5);approx(parseLength('15:7','cc'),187*DIDOT);approx(parseLength('-0:7','cc'),-7*DIDOT);assert.match(mixed(parseLength('15:7','cc'),'cc'),/15 cc \+ 7 dd/);});
test('retenue de la notation composée',()=>{assert.match(mixed(11.99999*DIDOT,'cc'),/1 cc \+ 0 dd/);assert.throws(()=>parseLength('15:12','cc'));});
test('valeurs invalides',()=>{for(const n of ['', 'NaN', '1e100', '3,2,1']) assert.throws(()=>parseNumber(n));assert.throws(()=>count('2,5'));});
test('calculatrice multi-unités',()=>{approx(arithmetic(parseLength('10','cc'),'+',parseLength('6','dd')),126*DIDOT);approx(arithmetic(25.4,'/',2),12.7);assert.throws(()=>arithmetic(1,'/',0));});
test('galée : 20 lignes corps 12, blanc 2',()=>{approx(galley(12,2,20).height,278);approx(galley(12,2,1).height,12);assert.throws(()=>galley(0,2,10));});
test('galée : calcul inverse et aucun blanc hors bloc',()=>{const r=fitGalley(12,2,280);assert.equal(r.lines,20);approx(r.remaining,2);assert.equal(fitGalley(12,2,11).lines,0);assert.equal(fitGalley(12*DIDOT,2*DIDOT,278*DIDOT).lines,20);});
test('composteur : répartition entière',()=>{const r=justify(120,94,6,1);approx(r.ideal,26/6);assert.equal(r.lowCount,4);assert.equal(r.highCount,2);approx(r.low,4);approx(r.high,5);approx(r.remainder,0);});
test('composteur : pas fractionnaire et reste',()=>{const r=justify(20,18.1,3,.5);assert.equal(r.lowCount,3);assert.equal(r.highCount,0);approx(r.low,.5);approx(r.remainder,.4);});
test('composteur : dépassement et pas invalides',()=>{approx(justify(120,125,6,1).overflow,5);assert.throws(()=>justify(120,94,0,1));assert.throws(()=>justify(120,94,6,0));});
