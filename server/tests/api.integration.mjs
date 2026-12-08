// Run against a running development/staging service, never against a grader's account.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const base=process.env.TEST_BASE_URL||'http://localhost:4000';
function session(){let cookie='';return async(path,method='GET',body,expected=200,csrf=true)=>{const r=await fetch(`${base}/api${path}`,{method,headers:{...(csrf?{'X-SprintPilot':'1'}:{}),...(cookie?{Cookie:cookie}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})},body:body===undefined?undefined:JSON.stringify(body)});const c=r.headers.get('set-cookie');if(c)cookie=c.split(';')[0];const text=await r.text();assert.equal(r.status,expected,`${method} ${path}: ${text}`);return text?JSON.parse(text):null;};}
test('registration, authorization, CRUD, graph integrity, draft acceptance, risk persistence and logout',async()=>{const a=session(),b=session(),anonymous=session();const unique=randomUUID(),email=`qa-${unique}@example.test`,password='A-test-password!';
  await anonymous('/projects','GET',undefined,401);await anonymous('/auth/register','POST',{name:'QA',email,password},403,false);
  await a('/auth/register','POST',{name:'QA A',email,password},201);await b('/auth/register','POST',{name:'QA B',email:`qa-b-${unique}@example.test`,password},201);
  await a('/auth/me');const p=await a('/projects','POST',{name:'QA project',deadline:'2026-12-10'},201);const path=`/projects/${p.id}`;const other=await b('/projects','POST',{name:'Other project'},201);
  try{await b(path,'GET',undefined,404);await b(`${path}/tasks`,'POST',{title:'Unauthorized'},404);await a(path,'PATCH',{name:'QA edited'});assert.equal((await a(path)).name,'QA edited');
  const one=await a(`${path}/tasks`,'POST',{title:'Prerequisite',dueDate:'2020-01-01'},201);const two=await a(`${path}/tasks`,'POST',{title:'Dependent',dependencyIds:[one.id],status:'IN_PROGRESS'},201);
  await a(`${path}/tasks/${one.id}`,'PATCH',{dependencyIds:[two.id]},400);await a(`${path}/tasks`,'POST',{title:'Invalid',dependencyIds:['missing']},400);await a(`${path}/tasks`,'POST',{title:''},400);
  const draft={tasks:[{id:'a',title:'Draft A',description:'',priority:'HIGH',estimatedHours:1,dueDate:null,dependencyIds:[]},{id:'b',title:'Draft B',description:'',priority:'MEDIUM',estimatedHours:2,dueDate:null,dependencyIds:['a']}]};
  assert.equal((await a(`${path}/tasks`)).length,2);await a(`${path}/plan/accept`,'POST',draft,201);const tasks=await a(`${path}/tasks`);assert.equal(tasks.length,4);assert.equal(tasks.find(t=>t.title==='Draft B').dependencyIds[0],tasks.find(t=>t.title==='Draft A').id);
  const risk=await a(`${path}/risks`,'POST',undefined,201);assert.ok(risk.risks.some(r=>r.id===`overdue-${one.id}`));assert.equal((await a(`${path}/risks`)).id,risk.id);
  await a(`${path}/tasks/${two.id}`,'PATCH',{status:'DONE'});assert.equal((await a(`${path}/tasks/${two.id}`)).status,'DONE');await a(`${path}/tasks/${one.id}`,'DELETE',undefined,204);assert.deepEqual((await a(`${path}/tasks/${two.id}`)).dependencyIds,[]);
  await a('/auth/logout','POST',undefined,204);await a('/auth/me','GET',undefined,401);await a('/auth/login','POST',{email,password});
  }finally{await a(path,'DELETE',undefined,204);await b(`/projects/${other.id}`,'DELETE',undefined,204);}
});
