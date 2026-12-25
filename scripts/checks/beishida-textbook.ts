/** Check the parallel Beishida math grade-3 book without release assets. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const plan = read('content/editions/beishida/math-g3up-2026.json');
const stem = '义务教育教科书·数学（北师大版）三年级上册（2026秋版）';
const outline = read(`output/math/outlines/${stem}.json`);
const expected = [[1,'混合运算'],[2,'测量（二）'],[101,'记录我们的校园'],[3,'大数加与减（二）'],[4,'我们生活的空间（一）'],[5,'认识图形'],[102,'搭配中的学问'],[6,'乘除法的应用（二）'],[7,'认识小数'],[8,'调查与记录'],[103,'探索年月日的秘密']];
assert.equal(plan.bookId, 'g3up-beishida-2026');
assert.equal(outline.edition, 'beishida-2026');
assert.equal(outline.publisherLabel, '北师大版');
assert.equal(outline.supersedes, undefined, 'Renjiao is a parallel series, never superseded');
assert.deepEqual(outline.units.map((u: any) => [u.unit_number, u.title]), expected);
assert.deepEqual(plan.units.map((u: any) => [u.number, u.title]), expected);
let lessons = 0, questions = 0;
for (const unit of outline.units) {
  const quiz = read(`output/math/quizzes/${stem}_unit${unit.unit_number}.json`);
  assert.equal(quiz.unit, unit.title);
  assert.deepEqual(quiz.knowledge_summary.map((k: any) => k.point),
    unit.knowledge_points.map((k: any) => k.name));
  const seen = new Set<string>();
  for (const q of [...quiz.unit_test.questions, ...quiz.exam.questions]) {
    assert.ok(!seen.has(q.question), q.question); seen.add(q.question);
    assert.equal(q.type, 'choice');
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.equal(q.options.filter((o: string) => o === q.answer).length, 1);
    assert.ok(q.explanation);
    questions++;
  }
  for (const k of quiz.knowledge_summary) {
    assert.equal(quiz.unit_test.questions.filter((q: any) => q.knowledge_point === k.point).length, 6);
    lessons++;
  }
  assert.equal(quiz.exam.questions.length, 6);
}
assert.equal(lessons, 41);
assert.equal(questions, 312);
console.log(JSON.stringify({status: 'passed', book: plan.bookId, lessons, questions}));
