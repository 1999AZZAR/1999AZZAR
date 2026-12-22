import test from 'node:test';
import assert from 'node:assert/strict';
import {engineeringQuestions, createQuizSession, quizSessionSize} from '../src/lib/engineering-lab.ts';

test('all quiz questions contain four distinct bilingual options and valid answers',()=>{
  assert.equal(engineeringQuestions.length,32);
  const answers=new Set();
  for(const q of engineeringQuestions){
    assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4);
    answers.add(q.correct);
    for(const language of ['en','id']){
      assert.ok(q.question[language].length>5&&q.explanation[language].length>5);
      assert.equal(q.options.length,4);
      assert.equal(new Set(q.options.map(option=>option[language])).size,4);
      assert.ok(q.options.every(option=>option[language].trim().length>0));
    }
  }
  assert.equal(answers.size,4);
});

function seeded(seed) {let state=seed;return()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);}

test('quiz sessions sample exactly nine unique questions, shuffle options correctly, and avoid last session',()=>{
  assert.equal(quizSessionSize,9);
  const previous=createQuizSession([],seeded(1));
  const next=createQuizSession(previous,seeded(2));
  for(const session of [previous,next]){
    assert.equal(session.length,9);
    assert.equal(new Set(session.map(q=>q.question.en)).size,9);
    for(const q of session){
      const original=engineeringQuestions.find(original=>original.question.en===q.question.en);
      assert.ok(original);
      assert.equal(q.options[q.correct].en,original.options[original.correct].en);
    }
  }
  const old=new Set(previous.map(q=>q.question.en));
  assert.ok(next.every(q=>!old.has(q.question.en)));
  assert.notDeepEqual(createQuizSession([],seeded(2)),previous);
});
