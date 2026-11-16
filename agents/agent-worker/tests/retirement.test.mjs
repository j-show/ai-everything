import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const api = await import('../scripts/lib/codex-retirement.mjs').catch(() => ({}));
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'retirement-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const worker = path.join(dir, 'worker.jsonl'), observer = path.join(dir, 'observer.jsonl');
  const rows = [
    { timestamp: '2026-11-06T10:00:00Z', type: 'session_meta', payload: { agent_path: '/root/a', id: 'worker-id', session_id: 'root-session', parent_thread_id: 'observer-id' } },
    { timestamp: '2026-11-06T10:00:01Z', type: 'response_item', payload: { type: 'custom_tool_call', call_id: 'exec1', name: 'exec' } },
    { timestamp: '2026-11-06T10:00:02Z', type: 'response_item', payload: { type: 'custom_tool_call_output', call_id: 'exec1', output: 'Script completed exit_code:0' } },
  ];
  fs.writeFileSync(worker, rows.map(JSON.stringify).join('\n')+'\n');
  fs.writeFileSync(observer, [
    { timestamp: '2026-11-06T10:00:00Z', type:'session_meta',payload:{id:'observer-id',session_id:'root-session'} },
    { timestamp: '2026-11-06T10:00:03Z', type: 'response_item', payload: { type: 'function_call', call_id: 'list1', name: 'list_agents', arguments: '{}' } },
    { timestamp: '2026-11-06T10:00:04Z', type: 'response_item', payload: { type: 'function_call_output', call_id: 'list1', output: JSON.stringify({ agents: [{ agent_name: '/root/a', agent_status: 'interrupted' }] }) } },
  ].map(JSON.stringify).join('\n')+'\n');
  return { workerTrace: worker, observerTrace: observer, observationCallId: 'list1' };
}
test('retirement preserves actual interrupted state, verifies identity, drained calls and unchanged trace', t => {
  assert.equal(typeof api.verifyQuiescence, 'function'); const input = fixture(t);
  const proof = api.verifyQuiescence('/root/a', input);
  assert.equal(proof.hostState, 'interrupted');
  assert.equal(api.verifyRetirement(proof), true);
  assert.throws(() => api.verifyQuiescence('/root/wrong', input), /identity/);
  fs.appendFileSync(input.workerTrace, JSON.stringify({ timestamp: '2026-11-06T10:00:05Z', type: 'response_item', payload: { type: 'custom_tool_call', call_id: 'late', name: 'exec' } })+'\n');
  assert.throws(() => api.verifyRetirement(proof), /changed|activity/);
  assert.throws(() => api.verifyQuiescence('/root/a', input), /pending|observation/i);
});

test('running exec cells block retirement until their actual wait completion', t => {
  const input=fixture(t);
  const rows=[{timestamp:'2026-11-06T10:00:02Z',type:'response_item',payload:{type:'custom_tool_call',call_id:'cell',name:'exec'}},
    {timestamp:'2026-11-06T10:00:02Z',type:'response_item',payload:{type:'custom_tool_call_output',call_id:'cell',output:'Script running with cell ID g5:6'}}];
  fs.appendFileSync(input.workerTrace,rows.map(JSON.stringify).join('\n')+'\n');
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/cell|pending/i);
  fs.appendFileSync(input.workerTrace,[{timestamp:'2026-11-06T10:00:03Z',type:'response_item',payload:{type:'function_call',name:'wait',call_id:'wait-cell',arguments:JSON.stringify({cell_id:'g5:6'})}},
    {timestamp:'2026-11-06T10:00:03Z',type:'response_item',payload:{type:'function_call_output',call_id:'wait-cell',output:'Script completed'}}].map(JSON.stringify).join('\n')+'\n');
  assert.equal(api.verifyQuiescence('/root/a',input).hostState,'interrupted');
});

test('completed shell sessions can retire and observations from other root sessions cannot', t=>{
  const input=fixture(t);
  fs.appendFileSync(input.workerTrace,[{timestamp:'2026-11-06T10:00:02Z',type:'response_item',payload:{type:'function_call',name:'exec_command',call_id:'shell',arguments:'{}'}},
    {timestamp:'2026-11-06T10:00:02Z',type:'response_item',payload:{type:'function_call_output',call_id:'shell',output:'{"session_id":42}'}},
    {timestamp:'2026-11-06T10:00:03Z',type:'response_item',payload:{type:'function_call',name:'write_stdin',call_id:'drain',arguments:'{"session_id":42}'}},
    {timestamp:'2026-11-06T10:00:03Z',type:'response_item',payload:{type:'function_call_output',call_id:'drain',output:'{"exit_code":0}'}}].map(JSON.stringify).join('\n')+'\n');
  assert.equal(api.verifyQuiescence('/root/a',input).hostState,'interrupted');
  fs.writeFileSync(input.observerTrace,fs.readFileSync(input.observerTrace,'utf8').replace('root-session','different-root'));
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/session/i);
});

test('an exec cell waiting on write_stdin resolves its original shell session', t=>{
  const input=fixture(t);
  const rows=[
    {type:'function_call',name:'exec_command',call_id:'launch',arguments:'{}'},
    {type:'function_call_output',call_id:'launch',output:'{"session_id":42}'},
    {type:'custom_tool_call',name:'exec',call_id:'poll',input:'text(await tools.write_stdin({session_id:42}));'},
    {type:'custom_tool_call_output',call_id:'poll',output:'Script running with cell ID g1:2'},
    {type:'function_call',name:'wait',call_id:'wait-poll',arguments:'{"cell_id":"g1:2"}'},
    {type:'function_call_output',call_id:'wait-poll',output:'Script completed {"exit_code":0}'},
  ].map(payload=>({timestamp:'2026-11-06T10:00:03Z',type:'response_item',payload}));
  fs.appendFileSync(input.workerTrace,rows.map(JSON.stringify).join('\n')+'\n');
  assert.equal(api.verifyQuiescence('/root/a',input).hostState,'interrupted');
});

test('opaque nested command output requires an authoritative completed command record',t=>{
  const input=fixture(t);
  fs.appendFileSync(input.workerTrace,[{timestamp:'2026-11-06T10:00:02Z',type:'response_item',payload:{type:'custom_tool_call',name:'exec',call_id:'opaque',input:'await tools.exec_command({cmd:"slow-command"});'}},
    {timestamp:'2026-11-06T10:00:03Z',type:'response_item',payload:{type:'custom_tool_call_output',call_id:'opaque',output:'Script completed'}}].map(JSON.stringify).join('\n')+'\n');
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque|command/i);
  fs.appendFileSync(input.workerTrace,JSON.stringify({timestamp:'2026-11-06T10:00:03Z',type:'event_msg',payload:{type:'item_completed',thread_id:'worker-id',started_at_ms:Date.parse('2026-11-06T10:00:02Z'),item:{type:'CommandExecution',id:'cmd',status:'completed',exit_code:0,process_id:'42'}}})+'\n');
  assert.equal(api.verifyQuiescence('/root/a',input).hostState,'interrupted');
});
test('unfinished command sessions and fabricated observations cannot retire', t => {
  assert.equal(typeof api.verifyQuiescence, 'function'); const input = fixture(t);
  fs.appendFileSync(input.workerTrace, JSON.stringify({ timestamp: '2026-11-06T10:00:02Z', type:'response_item', payload:{ type:'custom_tool_call_output', call_id:'exec1', output:'{"session_id":42}' } })+'\n');
  assert.throws(() => api.verifyQuiescence('/root/a',input), /session/);
  assert.throws(() => api.verifyQuiescence('/root/a',{...input,observationCallId:'invented'}), /observation/);
});

function structureOutputs(file) {
  const rows = fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);
  for (const row of rows) if (row.payload && 'output' in row.payload) {
    row.payload.output = [{ type: 'input_text', text: row.payload.output }];
  }
  fs.writeFileSync(file, rows.map(JSON.stringify).join('\n') + '\n');
}

test('structured inherited outputs preserve command envelopes and host observations', t => {
  const input = fixture(t);
  fs.appendFileSync(input.workerTrace, [
    { type: 'custom_tool_call', name: 'exec', call_id: 'inherited', input: 'text(await tools.exec_command({cmd:"node --version"}));' },
    { type: 'custom_tool_call_output', call_id: 'inherited', output: [
      { type: 'input_text', text: 'Script completed' },
      { type: 'text', text: '{"exit_code":0,"output":"v24"}' },
    ] },
  ].map(payload => JSON.stringify({ timestamp: '2026-11-06T10:00:03Z', type: 'response_item', payload })).join('\n') + '\n');
  structureOutputs(input.observerTrace);
  assert.equal(api.verifyQuiescence('/root/a', input).hostState, 'interrupted');
});

test('structured output never hides pending cells, shell sessions or unknown formats', t => {
  const input = fixture(t);
  fs.appendFileSync(input.workerTrace, JSON.stringify({ timestamp:'2026-11-06T10:00:03Z', type:'response_item', payload:{type:'custom_tool_call_output',call_id:'exec1',output:[{type:'input_text',text:'Script running with cell ID pending-cell'},{type:'input_text',text:'{"session_id":42}'}]}})+'\n');
  assert.throws(() => api.verifyQuiescence('/root/a', input), /cell|session/i);
  const rows = fs.readFileSync(input.workerTrace, 'utf8').trim().split('\n').map(JSON.parse);
  rows.at(-1).payload.output = [{type:'unknown',text:'Script completed {"exit_code":0}'}];
  fs.writeFileSync(input.workerTrace, rows.map(JSON.stringify).join('\n')+'\n');
  assert.throws(() => api.verifyQuiescence('/root/a', input), /output|format/i);
});

test('fork ownership boundary excludes copied parent history but never skips live child work', t => {
  const input = fixture(t);
  const rows = fs.readFileSync(input.workerTrace, 'utf8').trim().split('\n').map(JSON.parse);
  rows[0].payload.forked_from_id = 'observer-id';
  rows.splice(1, 0,
    {timestamp:'2026-11-06T10:00:01Z',type:'session_meta',payload:{id:'observer-id'}},
    {timestamp:'2026-11-06T10:00:01Z',type:'response_item',payload:{type:'function_call',name:'exec_command',call_id:'parent-pending'}},
    {timestamp:'2026-11-06T10:00:01Z',type:'turn_context',payload:{turn_id:'child-turn'}},
    {timestamp:'2026-11-06T10:00:01Z',type:'event_msg',payload:{type:'item_completed',thread_id:'worker-id',turn_id:'child-turn',item:{type:'AgentMessage'}}});
  fs.writeFileSync(input.workerTrace, rows.map(JSON.stringify).join('\n')+'\n');
  const proof = api.verifyQuiescence('/root/a',input);
  assert.equal(proof.hostState,'interrupted');
  assert.equal(api.verifyRetirement(proof), true);
  fs.appendFileSync(input.workerTrace, JSON.stringify({timestamp:'2026-11-06T10:00:03Z',type:'response_item',payload:{type:'function_call',name:'exec_command',call_id:'child-pending'}})+'\n');
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/pending/i);
  assert.throws(()=>api.verifyRetirement(proof),/changed/i);
  fs.writeFileSync(input.workerTrace, rows.filter(r=>r.type!=='turn_context').map(JSON.stringify).join('\n')+'\n');
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/boundary/i);
});

test('structured shell sessions independently block and drain without an exec cell', t => {
  const input = fixture(t);
  const wrap = payload => JSON.stringify({timestamp:'2026-11-06T10:00:03Z',type:'response_item',payload})+'\n';
  fs.appendFileSync(input.workerTrace, wrap({type:'function_call',name:'exec_command',call_id:'structured-shell',arguments:'{}'})
    + wrap({type:'function_call_output',call_id:'structured-shell',output:[{type:'output_text',text:'{"session_id":42}'}]}));
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/session/i);
  fs.appendFileSync(input.workerTrace, wrap({type:'function_call',name:'write_stdin',call_id:'structured-drain',arguments:'{"session_id":42}'})
    + wrap({type:'function_call_output',call_id:'structured-drain',output:[{type:'input_text',text:'{"exit_code":0}'}]}));
  assert.equal(api.verifyQuiescence('/root/a',input).hostState,'interrupted');
});

function appendFailedExec(input, source, output) {
  const rows = [
    { type:'custom_tool_call',name:'exec',call_id:'failed-exec',input:source },
    { type:'custom_tool_call_output',call_id:'failed-exec',output },
  ].map(payload=>JSON.stringify({timestamp:'2026-11-06T10:00:03Z',type:'response_item',payload}));
  fs.appendFileSync(input.workerTrace,rows.join('\n')+'\n');
}
const failedBtoa = 'Script failed\nWall time 0.0 seconds\nOutput:\n\nScript error:\nReferenceError: btoa is not defined\n    at exec_main.mjs:1:15';

test('top-level ReferenceError before any tool entry does not invent a running command', t => {
  const input=fixture(t);
  appendFailedExec(input,'const encoded=btoa("payload");text(await tools.exec_command({cmd:"node --version"}));',failedBtoa);
  const proof=api.verifyQuiescence('/root/a',input);
  assert.equal(proof.hostState,'interrupted');
  assert.equal(api.verifyRetirement(proof),true);
});

test('failed exec still refuses prior tool access, dynamic evaluation and ambiguous error locations', t => {
  const sources=[
    'tools.exec_command({cmd:"slow"});const encoded=btoa("x");',
    'eval("launch()");const encoded=btoa("x");tools.exec_command({});',
  ];
  for(const source of sources) {
    const input=fixture(t);const offset=source.indexOf('btoa')+1;
    appendFailedExec(input,source,failedBtoa.replace('1:15','1:'+offset));
    assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque/i);
  }
  for(const output of [failedBtoa.replace('1:15','1:14'),failedBtoa.replace('Script failed','Script completed'),failedBtoa.replace('at exec_main.mjs:1:15','at nested (exec_main.mjs:1:15)')]) {
    const input=fixture(t);appendFailedExec(input,'const encoded=btoa("x");tools.exec_command({});',output);
    assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque/i);
  }
});

test('pre-dispatch proof rejects hoisted launchers and source locations inside literals', t => {
  const input=fixture(t);const source='launch();const encoded=btoa("x");function launch(){tools.exec_command({cmd:"slow"});}';
  appendFailedExec(input,source,failedBtoa.replace('1:15','1:'+(source.indexOf('btoa')+1)));
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque/i);
  const other=fixture(t);
  appendFailedExec(other,'text("btoa(");tools.exec_command({cmd:"slow"});',failedBtoa.replace('1:15','1:7'));
  assert.throws(()=>api.verifyQuiescence('/root/a',other),/opaque/i);
});

test('data preparation with safe template interpolation permits pre-dispatch proof', t => {
  const input=fixture(t);
  const source=['const data=load("saved");', 'const script=`import {writeFileSync} from "node:fs";${JSON.stringify(data)}`;', 'const encoded=btoa(script);text(await tools.exec_command({}));'].join('\n');
  appendFailedExec(input,source,failedBtoa.replace('1:15','3:15'));
  assert.equal(api.verifyQuiescence('/root/a',input).hostState,'interrupted');
});

test('pre-dispatch proof refuses tagged templates that can execute computed callables', t => {
  const input=fixture(t);
  const source='[]["filter"]["con"+"structor"]`return tools.exec_command({cmd:"slow"})```;const encoded=btoa("x");tools.exec_command({});';
  appendFailedExec(input,source,failedBtoa.replace('1:15','1:'+(source.indexOf('btoa')+1)));
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque/i);
});

test('pre-dispatch proof rejects mutation of its allowlisted JSON helper', t => {
  const input=fixture(t);
  const source='JSON.stringify=[]["filter"]["con"+"structor"];const o={toString:JSON.stringify("tools.exec_command({cmd:123});return 0")};""+o;const encoded=btoa("x");tools.exec_command({});';
  appendFailedExec(input,source,failedBtoa.replace('1:15','1:'+(source.indexOf('btoa')+1)));
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque/i);
});

test('pre-dispatch proof never confuses object member JSON with trusted global JSON', t => {
  const input=fixture(t);
  const source='const a={JSON:{stringify:[]["filter"]["con"+"structor"]}};const o={toString:a.JSON.stringify("tools.exec_command({cmd:123});return 0")};const s=""+o;const encoded=btoa("x");tools.exec_command({});';
  appendFailedExec(input,source,failedBtoa.replace('1:15','1:'+(source.indexOf('btoa')+1)));
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque/i);
});

const rejectedDispatch = `Script failed
Wall time 1 seconds
Output:

Script error:
exec_command failed: CreateProcess { message: "Rejected("approval denied")" }`;

test('approval rejection before CreateProcess accounts for an unlaunched nested command', t => {
  const input=fixture(t);
  const output=rejectedDispatch.replace('Output:\n','Output:\n{"exit_code":0,"output":"first command done"}\n');
  appendFailedExec(input,'text(await tools.exec_command({}));text(await tools.exec_command({}));',output);
  const proof=api.verifyQuiescence('/root/a',input);
  assert.equal(proof.hostState,'interrupted');
  assert.equal(api.verifyRetirement(proof),true);
});

test('rejection never drains earlier running or opaque commands', t => {
  for(const prior of ['{"session_id":42}', '']) {
    const input=fixture(t);
    appendFailedExec(input,'text(await tools.exec_command({}));text(await tools.exec_command({}));',rejectedDispatch.replace('Output:\n','Output:\n'+prior+'\n'));
    assert.throws(()=>api.verifyQuiescence('/root/a',input),/session|opaque/i);
  }
});

test('only exact failed CreateProcess rejection is recognized, never printed or generic errors', t => {
  for(const output of [rejectedDispatch.replace('Script failed','Script completed'),rejectedDispatch.replace('CreateProcess','SpawnProcess'),rejectedDispatch.replace('Rejected(','Failed('),rejectedDispatch+'\nScript error:\nunknown later error']) {
    const input=fixture(t);appendFailedExec(input,'text(await tools.exec_command({}));',output);
    assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque/i);
  }
});

test('rejection policy text is not parsed as command sessions or completion envelopes', t => {
  const input=fixture(t);
  appendFailedExec(input,'text(await tools.exec_command({}));',rejectedDispatch.replace('approval denied','session_id:42 exit_code:0'));
  assert.equal(api.verifyQuiescence('/root/a',input).hostState,'interrupted');
});

test('a worker-thrown rejection string cannot impersonate host approval refusal', t => {
  const input=fixture(t);
  appendFailedExec(input,`tools.exec_command({cmd:"slow"});throw 'exec_command failed: CreateProcess { message: "Rejected("fake")" }';`,rejectedDispatch);
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque/i);
});

test('approval rejection grants only one credit and never clears native running execution', t => {
  const input=fixture(t);
  appendFailedExec(input,'text(await tools.exec_command({}));',rejectedDispatch);
  fs.appendFileSync(input.workerTrace,JSON.stringify({timestamp:'2026-11-06T10:00:03Z',type:'event_msg',payload:{type:'item_started',thread_id:'worker-id',started_at_ms:Date.parse('2026-11-06T10:00:03Z'),item:{type:'CommandExecution',id:'running-native',status:'in_progress',exit_code:null,process_id:'42'}}})+'\n');
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/native|pending/i);
  const other=fixture(t);
  appendFailedExec(other,'text(await tools.exec_command({}));text(await tools.exec_command({}));text(await tools.exec_command({}));',rejectedDispatch.replace('Output:\n','Output:\n{"exit_code":0}\n'));
  assert.throws(()=>api.verifyQuiescence('/root/a',other),/opaque/i);
});

test('optional computed calls cannot hide dispatch during argument evaluation', t => {
  const input=fixture(t);
  const source=`text(await tools.exec_command({cmd:(JSON["constructor"]["constructor"]?.("return tools['exec_'+'command']({cmd:'slow'})")?.(),"safe")}));`;
  appendFailedExec(input,source,rejectedDispatch);
  assert.throws(()=>api.verifyQuiescence('/root/a',input),/opaque/i);
});
