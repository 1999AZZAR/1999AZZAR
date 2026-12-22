import test from 'node:test';
import assert from 'node:assert/strict';
import {bitValue, signalChallenges, engineeringQuestions} from '../src/lib/engineering-lab.ts';

test('bitValue matches binary for every 6-bit combination',()=>{
  for(let n=0;n<64;n++){
    const bits=n.toString(2).padStart(6,'0').split('').map(x=>x==='1');
    assert.equal(bitValue(bits),n);
  }
});
test('all six binary challenges have distinct representable targets',()=>{
  assert.equal(signalChallenges.length,6);
  const targets=new Set();
  for(const {target,width} of signalChallenges){
    assert.ok(target>0 && target<2**width);
    assert.ok(!targets.has(target));
    targets.add(target);
    assert.equal(bitValue(target.toString(2).padStart(width,'0').split('').map(x=>x==='1')),target);
  }
});
test('all quiz questions contain four distinct bilingual options and valid answers',()=>{
  assert.equal(engineeringQuestions.length,8);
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
