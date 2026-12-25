/** Check the parallel Hujiao English grade-3 book without release assets. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const plan = read('content/editions/hujiao/english-g3up-2026.json');
const stem = '义务教育教科书·英语（沪教版）三年级上册（2026秋版）';
const outline = read(`output/english/outlines/${stem}.json`);
const expected = [[1,'Unit 1 How do we feel?'],[2,"Unit 2 What's interesting about families?"],[3,'Unit 3 What do we look like?'],[4,'Unit 4 How do we have fun?'],[5,'Unit 5 What do we eat?'],[6,'Unit 6 What do we like about small animals?'],[7,'Unit 7 What do we know about weather?'],[8,'Unit 8 Why do we like birthdays?']];
assert.equal(plan.bookId, 'english-g3up-hujiao-2026');
assert.equal(outline.edition, 'hujiao-2026');
assert.equal(outline.publisherLabel, '沪教版');
assert.equal(outline.supersedes, undefined, 'PEP is a parallel series, never superseded');
assert.deepEqual(outline.units.map((u: any) => [u.unit_number, u.title]), expected);
assert.deepEqual(plan.units.map((u: any) => [u.number, u.title]), expected);
let lessons = 0, questions = 0;
for (const unit of outline.units) {
  const quiz = read(`output/english/quizzes/${stem}_unit${unit.unit_number}.json`);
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
assert.equal(lessons, 24);
assert.equal(questions, 192);
console.log(JSON.stringify({status: 'passed', book: plan.bookId, lessons, questions}));
