import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generatePlan, explainRisks } from '../dist/services/ai.js';

test('Claude structured planning, attachments, errors and risk suggestions', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.ANTHROPIC_API_KEY;
  const originalModel = process.env.ANTHROPIC_MODEL;
  process.env.ANTHROPIC_API_KEY = 'mock-provider-key';
  process.env.ANTHROPIC_MODEL = 'claude-opus-5-5';
  const tasks = [{id:'t1',title:'Design',description:'Draft the interface',priority:'MEDIUM',estimatedHours:2,dueDate:null,dependencyIds:[]}];
  let requests = [];
  const respond = value => new Response(JSON.stringify({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(value)}]}),{status:200});
  try {
    globalThis.fetch = async (url,options) => {
      assert.equal(url,'https://api.anthropic.com/v1/messages');
      assert.equal(options.headers['anthropic-version'],'2026-10-21');
      const body=JSON.parse(options.body);
      assert.equal(body.model,'claude-opus-5-5');
      assert.equal(body.output_config.format.type,'json_schema');
      requests.push(body);
      return respond({tasks});
    };
    assert.deepEqual((await generatePlan('Design an app',null)).tasks,tasks);
    await generatePlan('Use attached specification',null,{mimetype:'application/pdf',buffer:Buffer.from('%PDF-1.7')});
    assert.equal(requests.at(-1).messages[0].content[1].type,'document');
    await generatePlan('Use attached image',null,{mimetype:'image/png',buffer:Buffer.from('image')});
    assert.equal(requests.at(-1).messages[0].content[1].type,'image');
    let attempts=0;
    globalThis.fetch=async()=>respond({tasks:++attempts===1?[{...tasks[0],dependencyIds:['missing']}]:tasks});
    assert.deepEqual((await generatePlan('Retry',null)).tasks,tasks);
    assert.equal(attempts,2);
    globalThis.fetch=async()=>new Response(JSON.stringify({error:{type:'authentication_error'}}),{status:401});
    await assert.rejects(generatePlan('Example',null),error=>error.status===503&&/authentication/.test(error.message));
    const risks=[{id:'r1',severity:'HIGH',title:'Overdue',detail:'One task is late',suggestion:'Review dates'}];
    globalThis.fetch=async()=>respond({suggestions:[{id:'r1',suggestion:'Move the task earlier'}]});
    assert.equal((await explainRisks(risks)).source,'rules + Claude');
    assert.equal((await explainRisks(risks)).risks[0].suggestion,'Move the task earlier');
    globalThis.fetch=async()=>new Response('{}',{status:429});
    assert.deepEqual((await explainRisks(risks)).risks,risks);
  } finally {
    globalThis.fetch=originalFetch;
    if(originalKey===undefined)delete process.env.ANTHROPIC_API_KEY;else process.env.ANTHROPIC_API_KEY=originalKey;
    if(originalModel===undefined)delete process.env.ANTHROPIC_MODEL;else process.env.ANTHROPIC_MODEL=originalModel;
  }
});
