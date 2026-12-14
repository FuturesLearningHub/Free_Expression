const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Footer, PageNumber, AlignmentType, BorderStyle, LevelFormat, HeadingLevel } = require('docx');
const REPO = '/Users/estesm4/Documents/GitHub/Free_Expression/';
global.window = {}; require(REPO + 'narration-scripts.js'); const N = window.FE_NARR;
const src = fs.readFileSync(REPO + 'app.js', 'utf8');
function grab(name){ const s = src.indexOf('var ' + name + ' = '); if(s < 0) throw name; const open = src[s + name.length + 7];
  let d = 0, i = s + name.length + 7; for(; i < src.length; i++){ const c = src[i]; if(c === '{' || c === '[') d++; else if(c === '}' || c === ']'){ d--; if(d === 0) break; } }
  return eval('(' + src.slice(s + name.length + 7, i + 1) + ')'); }
const DRILLS = grab('DRILLS'), TABSETS = grab('TABSETS'), SCEN = grab('SCENARIOS'), MYTHS = grab('MYTHS'), QUIZ = grab('QUIZ'), CONSIDER = grab('CONSIDER');
const F = 'Arial', GOLD = '7A6A3A', GREEN = '2E7D32', RED = 'B23B2E', GREY = '595959';
const run = (t, o = {}) => new TextRun({ text: t, font: F, size: o.size || 21, bold: o.bold, italics: o.it, color: o.color });
const para = (runs, o = {}) => new Paragraph({ spacing: { before: o.before || 0, after: o.after == null ? 100 : o.after, line: 276 }, indent: o.indent ? { left: o.indent } : undefined, keepNext: o.keepNext, numbering: o.num ? { reference: o.num, level: 0 } : undefined, children: Array.isArray(runs) ? runs : [run(runs)] });
const label = t => para([run(t.toUpperCase(), { size: 16, bold: true, color: GOLD })], { before: 160, after: 60, keepNext: true });
const L = String.fromCharCode(65);
const letter = i => String.fromCharCode(65 + i);
const body = [];
function question(n, stem, opts, a, right, wrong){
  body.push(para([run('Q' + n + '. ', { bold: true }), run(stem, { bold: true })], { before: 120, after: 60, keepNext: true }));
  opts.forEach((o, i) => body.push(para([run(letter(i) + '.  ' + o), ...(i === a ? [run('   (correct)', { bold: true, color: GREEN })] : [])], { indent: 360, after: 40, keepNext: true })));
  body.push(para([run('If right: ', { bold: true, color: GREEN }), run(right)], { indent: 360, before: 60, after: 40, keepNext: true }));
  body.push(para([run('If wrong: ', { bold: true, color: RED }), run(wrong)], { indent: 360, after: 120 }));
}
const drillQ = (it, n) => question(n, it.s, it.opts, it.a, 'Right. ' + it.x, 'Incorrect. The answer is ' + it.opts[it.a] + '. ' + it.x);
const colonQ = (stem, it, n) => question(n, stem, it.opts, it.a, (it.xr ? 'Correct. ' + it.xr : 'Right. ' + it.x), (it.xw ? 'Incorrect. ' + it.xw : 'Incorrect. The answer is: ' + it.opts[it.a] + '. ' + it.x));

const PAGES = [
  ['home','Cover','Free Expression'], ['objectives','Before you begin','What you will learn'],
  ['why','Lesson 1','Why free expression matters at Vanderbilt'], ['principles','Lesson 2','Three essential practices'],
  ['role','Lesson 3','Our responsibility as staff'], ['myths','Lesson 4','Five common misconceptions'],
  ['tpm','Lesson 5','Time, place, and manner'], ['context','Lesson 6','Relevant policies'],
  ['staffrole','Lesson 7','The role of staff'],
  ['practice','Lesson 8','Your next move'], ['learn','Resources','A culture to sustain'] ];
let words = 0, qs = 0;
PAGES.forEach(([k, lesson, title], pi) => {
  body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: pi > 0 && ['why','staffrole'].includes(k), children: [run((pi + 1) + '.  ' + title, { size: 28, bold: true })] }));
  body.push(para([run(lesson, { size: 17, color: GREY })], { after: 60 }));
  label('Voiceover'); body.push(label('Voiceover'));
  const t = N[k + '/1']; words += t.split(/\s+/).length; body.push(para(t));
  const act = [];
  if(k === 'why'){ act.push(() => DRILLS.why.items.forEach((it, i) => drillQ(it, ++qs && i + 1))); }
  if(k === 'principles'){ let tq = 0; act.push(() => TABSETS.principles.tabs.forEach((tb, i) => { body.push(para([run('Tab: ' + tb.name, { bold: true, color: GOLD })], { before: 100, after: 40, keepNext: true })); if(!tb.q){ body.push(para([run('No question on this tab. On screen: ', { it: true, color: GREY }), run(tb.lead + (tb.take ? ' ' + (tb.takeH || '') + ': ' + tb.take : '') + (tb.more ? ' ' + tb.more : ''))])); return; } qs++; colonQ(tb.q, tb, ++tq); })); }
  if(k === 'role'){ act.push(() => DRILLS.role.items.forEach((it, i) => { qs++; drillQ(it, i + 1); })); }
  if(k === 'myths'){ act.push(() => {
    body.push(para([run('Learners choose Agree or Disagree; either choice flips the card and shows the same text. There is no right or wrong feedback.', { it: true, color: GREY })]));
    MYTHS.forEach((m, i) => { body.push(para([run('Misconception ' + (i + 1) + ': ', { bold: true }), run(m.m)], { before: 100, after: 40, keepNext: true })); body.push(para([run('Card back: ', { bold: true, color: GOLD }), run(m.r)], { indent: 360, after: 100 })); });
  }); }
  if(k === 'tpm'){ act.push(() => body.push(para([run('No questions on this page. The Time, Place, and Manner tabs are optional to open; the lesson counts as done when the learner reaches it.', { it: true, color: GREY })]))); }
  if(k === 'context'){ act.push(() => body.push(para([run('No questions on this page. All four related policies are shown with their links; the lesson counts as done when the learner reaches it.', { it: true, color: GREY })]))); }
  if(k === 'staffrole'){ act.push(() => ['ev1','ev2','ev3'].forEach((id, i) => { const sc = SCEN[id]; qs++;
    body.push(para([run(sc.h.replace(' · ', ': '), { bold: true, color: GOLD })], { before: 120, after: 40, keepNext: true }));
    body.push(para([run(sc.s, { bold: true })], { after: 60, keepNext: true }));
    sc.opts.forEach((o, oi) => {
      body.push(para([run(letter(oi) + '.  ' + o.t), ...(o.best ? [run('   (correct)', { bold: true, color: GREEN })] : [])], { indent: 360, after: 30, keepNext: true }));
      body.push(para(o.best ? [run('Feedback (Vanderbilt\u2019s approach): ', { bold: true, color: GREEN }), run(o.out)] : [run('Feedback (Incorrect): ', { bold: true, color: RED }), run(o.out + ' Try another answer.')], { indent: 720, after: 80, keepNext: oi < sc.opts.length - 1 }));
    });
  })); }
  if(k === 'staffrole'){ act.push(() => {
    body.push(para([run('Final check', { bold: true, color: GOLD, size: 24 })], { before: 200, after: 40, keepNext: true }));
    body.push(para([run('Four questions, one at a time, after the scenarios. Three of four to pass.', { it: true, color: GREY })]));
    QUIZ.forEach((it, i) => { qs++; colonQ(it.q, it, i + 1); });
    body.push(para([run('Score messages', { bold: true, color: GOLD })], { before: 120, after: 40, keepNext: true }));
    [['4 of 4', 'Perfect score. Turn the page and put it into practice.'], ['3 of 4', 'Well done. Reread the explanation under the one you missed, then turn the page.'], ['2 or fewer', 'Almost there. Three of four finishes the check. Each question names the lesson to revisit; then retake it.']]
      .forEach(([s, m]) => body.push(para([run(s + ': ', { bold: true }), run(m)], { indent: 360, after: 40 })));
  }); }
  if(k === 'practice'){ act.push(() => {
    body.push(para([run('Reflection prompts. Learners pick one and write their move; there is no right or wrong feedback.', { it: true, color: GREY })]));
    CONSIDER.forEach(c => body.push(para(c, { num: 'b', after: 40 })));
  }); }
  if(act.length){ body.push(label(['why','principles','role','staffrole'].includes(k) ? 'Questions and feedback' : 'On screen')); act.forEach(f => f()); }
});
const doc = new Document({
  styles: { default: { document: { run: { font: F, size: 21 } } },
    paragraphStyles: [{ id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: F, size: 28, bold: true }, paragraph: { spacing: { before: 360, after: 40 }, keepNext: true, outlineLevel: 0 } }] },
  numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '\u2022', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ font: F, size: 16, color: '808080', children: ['Free Expression at Vanderbilt \u00b7 VO transcript \u00b7 Page ', PageNumber.CURRENT] })] })] }) },
    children: [
      para([run('Free Expression at Vanderbilt', { size: 36, bold: true })], { after: 60 }),
      para([run('Voiceover transcript, with on-screen questions and feedback', { size: 26, color: GOLD })], { after: 60 }),
      new Paragraph({ spacing: { after: 120 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CFAE70', space: 4 } }, children: [run(`ElevenLabs voice hpp4J3VqNfWAUOO0d1Us \u00b7 12 clips, one per page \u00b7 about ${Math.round(words / 10) * 10} words of voiceover \u00b7 as of November 30, 2026`, { size: 18, color: GREY })] }),
      para([run('Questions are shown on screen, not read in the voiceover. Feedback is quoted exactly as the learner sees it. On Lesson 2, the Civil Discourse feedback also adds \u201cNow open Open Forums.\u201d (or the other way round) while the other question is still unanswered.', { size: 18, it: true, color: GREY })], { after: 120 }),
      ...body ] }]
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('questions', qs); });