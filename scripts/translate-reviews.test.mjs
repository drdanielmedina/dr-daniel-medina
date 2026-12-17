import test from 'node:test';
import assert from 'node:assert/strict';
import {translateReviews} from './translate-reviews.mjs';

test('preserves manual translations and reuses identical comments across runs',async()=>{
  const reviews=['Excelente','Hola','Hello','Hola','Bonjour'].map(text=>({text}));
  const manual={Excelente:'Excellent'};
  let calls=0;
  const mock=async(path,{q,target})=>{
    calls++;
    if(path)return {detections:[[{language:({Hola:'es',Hello:'en',Bonjour:'fr'})[q]}]]};
    return {translations:[{translatedText:target==='es'?'Hola':'Hello'}]};
  };
  await translateReviews(reviews,[],manual,mock);
  assert.equal(calls,7);
  assert.deepEqual(reviews.map(r=>r.translation),[undefined,{source:'es',en:'Hello'},
    {source:'en',es:'Hola'},{source:'es',en:'Hello'},{source:'fr',es:'Hola',en:'Hello'}]);
  await translateReviews(reviews.map(({text})=>({text})),reviews,manual,mock);
  assert.equal(calls,7);
});
test('rejects failed translations before publishing',async()=>{
  await assert.rejects(translateReviews([{text:'Hola'}],[],{},async path=>
    path?{detections:[[{language:'es'}]]}:{translations:[]}),/Empty translation/);
});
