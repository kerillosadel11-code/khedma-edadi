// اختبارات نظام التصميم الموحد والتعديلات الجديدة
const test = require('node:test'), assert = require('node:assert/strict');
const { load, read } = require('./helpers');

test('uiChips: الأسماء والقيم بتتعمل لها escape (مفيش حقن HTML من اسم فصل)', () => {
  const g = load('app.js', ['esc', 'uiChips']);
  const h = g.uiChips([['x"><img src=x>', '<b>فصل</b>', 3]], null, 'attChip');
  assert.ok(!h.includes('<img'), 'القيمة اتحقنت');
  assert.ok(!h.includes('<b>فصل'), 'الاسم اتحقن');
  assert.match(h, /data-a="attChip"/);
});

test('uiHead: شريط التقدّم محصور بين 0 و 100', () => {
  const g = load('app.js', ['uiHead']);
  assert.match(g.uiHead('x', { prog: 150 }), /width:100%/);
  assert.match(g.uiHead('x', { prog: -5 }), /width:0%/);
  assert.match(g.uiHead('x'), /<!--\/ah-->/);
});

test('attLocal: تسجيل حضور بيتحدّث على الجهاز من غير إعادة تحميل، و«clear» بيمسحه', () => {
  const S = { date: '2026-12-22', att: [{ servee_id: 'a', status: 'absent' }], ah: [{ servee_id: 'a', att_date: '2026-12-22', status: 'absent' }, { servee_id: 'a', att_date: '2026-12-15', status: 'present' }] };
  const g = load('app.js', ['attLocal'], { S });
  g.attLocal(false, 'a', 'present', null);
  assert.equal(JSON.stringify(S.att), JSON.stringify([{ servee_id: 'a', status: 'present', note: '' }]));
  assert.equal(S.ah.filter(x => x.att_date === '2026-12-22')[0].status, 'present');
  assert.equal(S.ah.length, 2, 'الأسبوع اللي فات اتمسح بالغلط');
  g.attLocal(false, 'a', 'clear', null);
  assert.equal(S.att.length, 0);
  g.attLocal(true, 'b', 'excused', 'مسافر');
  assert.equal(JSON.stringify(S.matt), JSON.stringify([{ servee_id: 'b', status: 'excused', note: 'مسافر' }]));
});

test('القداس بقى داخل طابور الأوفلاين', () => {
  const o = read('offline.js');
  assert.match(o, /NAMES=\[[^\]]*'kh_mass_mark'/);
  assert.match(o, /fn==='kh_mass_mark'\?'mass\|'/);
});

test('مفيش أسئلة مكتوبة (prompt) للترقية أو تغيير الدور، وسبب الاعتذار مش متكتب مسبقًا', () => {
  const a = read('app.js'), x = read('extras.js');
  assert.ok(!/اكتب الرقم/.test(a), 'لسه فيه prompt للترقية');
  assert.ok(!/اكتب: بنين أو بنات/.test(a), 'لسه فيه prompt لقسم الأمين');
  assert.ok(!/prompt\([^)]*,'مسافر'\)/.test(a + x), 'سبب الاعتذار لسه متكتب «مسافر» جاهز');
});
