import fs from 'node:fs';
import test from 'node:test';import assert from 'node:assert/strict';
import {modelCatalog,presetPreferences,PRESETS,bundledReleaseInfo} from '../src/release.mjs';
import {validatePolicy,rolePreference,ROLES} from '../src/policy.mjs';

test('release catalog carries dated sourced native selectors and compatible efforts',()=>{
 const catalog=modelCatalog();assert.match(catalog.reviewedAt,/^\d{4}-\d\d-\d\d$/);
 assert.equal(catalog.clients.chatgpt.models.length,12);assert.equal(catalog.clients.kimi.models.length,6);assert.equal(catalog.clients.gemini.label,'Gemini');
 for(const [client,data]of Object.entries(catalog.clients)){
  assert.equal(new Set(data.models.map(m=>m.id)).size,data.models.length);
  for(const model of data.models){assert.match(model.source,/^https:\/\//);assert.ok(model.efforts.every(e=>data.efforts.includes(e)),client);assert.ok(model.defaultEffort===null||model.efforts.includes(model.defaultEffort));}
 }
 assert.deepEqual(catalog.clients.gemini.models.map(m=>m.id),['pro','flash','flash_lite','inherit']);
 for(const id of ['claude-fable-5-2','claude-opus-5-6','claude-sonnet-5-6','claude-haiku-5-5'])assert.ok(catalog.clients.claude.models.some(m=>m.id===id),id);
});

test('Grok Build inventory lists documented xAI models and the agent frontmatter effort levels',()=>{
 const grok=modelCatalog().clients.grok;
 // Grok Build 1.0.104 agent frontmatter accepts these values; an invalid value drops the whole agent.
 assert.equal(grok.label,'Grok');assert.deepEqual(grok.efforts,['low','medium','high','xhigh','max']);assert.deepEqual(grok.models.map(m=>m.id),['grok-4.7','grok-4.6','grok-4.5','grok-build-0.1']);
 for(const model of grok.models){assert.match(model.source,/^https:\/\/docs\.x\.ai\/developers\//);assert.match(model.nativeSource,/^https:\/\/github\.com\/xai-org\/grok-build\//);}
 for(const id of ['grok-4.7','grok-4.6','grok-4.5']){const model=grok.models.find(m=>m.id===id);
  assert.deepEqual(model.efforts,['low','medium','high','xhigh'],id);assert.equal(model.defaultEffort,'high',id);
  assert.deepEqual(model.apiEfforts,model.efforts,id);assert.equal(model.apiDefaultEffort,model.defaultEffort,id);}
 const retired=grok.models.find(m=>m.id==='grok-build-0.1');assert.deepEqual(retired.efforts,[]);assert.equal(retired.defaultEffort,null);
 assert.equal(retired.lifecycle.status,'retired');assert.equal(retired.lifecycle.retirementDate,'2026-11-19');assert.ok(grok.models.some(m=>m.id===retired.lifecycle.replacement));
 assert.doesNotMatch(grok.note,/leaves effort to the main session|subagents use the main session effort/);assert.match(grok.note,/effort in the agent frontmatter/);
 assert.ok(!('grok' in PRESETS.find(preset=>preset.id==='quality').topModels));
});

test('Grok effort follows the catalog for known models and the client levels for custom IDs',()=>{
 const policy=effort=>({schemaVersion:1,maxConcurrent:3,clients:{grok:{code:{model:'grok-4.7',effort},light:{model:'grok-build-0.1',effort:null},roles:{reviewer:{model:'custom-grok',effort:'max'}},avoidModels:[]}}});
 for(const effort of [null,'low','medium','high','xhigh'])assert.doesNotThrow(()=>validatePolicy(policy(effort)),String(effort));
 for(const effort of ['max','none','minimal','ultra'])assert.throws(()=>validatePolicy(policy(effort)),{code:'INVALID_POLICY'},effort);
 for(const model of ['grok-4.6','grok-4.5']){const value=policy(null);value.clients.grok.light={model,effort:'high'};assert.doesNotThrow(()=>validatePolicy(value),model);value.clients.grok.light.effort='max';assert.throws(()=>validatePolicy(value),{code:'INVALID_POLICY'},model);}
 const retired=policy(null);retired.clients.grok.light.effort='high';assert.throws(()=>validatePolicy(retired),{code:'INVALID_POLICY'});
 const custom=policy(null);custom.clients.grok.roles.reviewer.effort='minimal';assert.throws(()=>validatePolicy(custom),{code:'INVALID_POLICY'});
});

test('current Kimi inventory includes both K3.1 Pro routes with native thinking levels',()=>{
 const models=modelCatalog().clients.kimi.models;
 assert.deepEqual(models.map(model=>model.upstreamModelId),['k3.1-pro','k3.1-pro-highspeed','k3','k3-256k','kimi-for-coding','kimi-for-coding-highspeed']);
 for(const id of ['k3.1-pro','k3.1-pro-highspeed']){
  const model=models.find(model=>model.id==='kimi-code/'+id);assert.ok(model);
  assert.deepEqual(model.efforts,['low','high','max']);assert.equal(model.defaultEffort,'high');assert.equal(model.thinkingRequired,true);
  assert.equal(model.source,'https://www.kimi.com/code/docs/en/kimi-code/models');
 }
 const quality=presetPreferences('quality').clients.kimi;
 assert.deepEqual(quality.code,{model:'kimi-code/k3.1-pro',effort:'high'});assert.deepEqual(rolePreference(quality,'explorer'),{model:'kimi-code/k3.1-pro',effort:'high'});
 for(const id of ['k3','k3-256k']){const model=models.find(model=>model.id==='kimi-code/'+id);assert.equal(model.lifecycle.status,'deprecated');assert.equal(model.lifecycle.replacement,'kimi-code/k3.1-pro');}
});

test('presets name how much of the plan subagents use and top models stay an explicit Top-tier opt-in',()=>{
 assert.deepEqual(PRESETS.map(preset=>[preset.id,preset.label]),[['fast','Light'],['balanced','Standard'],['quality','Top-tier']]);
 for(const preset of PRESETS)assert.ok(preset.description.length<=70,preset.id);
 const top={chatgpt:{model:'gpt-6.3-astra',effort:'high'},claude:{model:'claude-opus-5-6',effort:'xhigh'},kimi:{model:'kimi-code/k3.1-pro',effort:'max'}},catalog=modelCatalog().clients;
 assert.deepEqual(PRESETS.find(preset=>preset.id==='quality').topModels,top);
 assert.ok(PRESETS.filter(preset=>preset.id!=='quality').every(preset=>preset.topModels===undefined));
 for(const [client,choice] of Object.entries(top))assert.ok(catalog[client].models.find(entry=>entry.id===choice.model)?.efforts.includes(choice.effort),client);
 // Native default subagent settings copy the Coder choice, so no slider position may silently select a top choice.
 for(const id of ['fast','balanced','quality'])for(const [client,config] of Object.entries(presetPreferences(id).clients))for(const role of Object.keys(ROLES))assert.notDeepEqual(rolePreference(config,role),top[client]??null,`${id} ${client} ${role}`);
 const quality=presetPreferences('quality').clients;
 for(const [client,model,roles] of [['claude','claude-opus-5-6',['worker','reviewer']],['kimi','kimi-code/k3.1-pro',['worker','reviewer','tester']]])
  for(const role of roles)assert.deepEqual(rolePreference(quality[client],role),{model,effort:'high'},`${client} ${role}`);
 // The switch replaces code roles without a role choice of their own. The ChatGPT Reviewer and the Claude Test writer have one, so they keep it.
 for(const role of ['worker','tester'])assert.deepEqual(rolePreference(quality.chatgpt,role),{model:'gpt-6.3-astra',effort:'medium'},role);
 assert.deepEqual(rolePreference(quality.chatgpt,'reviewer'),{model:'gpt-6.2-sol',effort:'high'});
 for(const [client,own] of [['chatgpt',['reviewer']],['claude',['tester']],['kimi',[]]])assert.deepEqual(Object.keys(quality[client].roles).filter(role=>ROLES[role]==='code'),own,client);
});

test('the Kimi top choice needs one effort for every role that shares its alias',()=>{
 const quality=structuredClone(presetPreferences('quality')),kimi=quality.clients.kimi,top=PRESETS.find(preset=>preset.id==='quality').topModels.kimi;
 kimi.code={...top};assert.throws(()=>validatePolicy(quality),{code:'INVALID_POLICY'});
 for(const choice of Object.values(kimi.roles))if(choice.model===top.model)choice.effort=top.effort;
 assert.doesNotThrow(()=>validatePolicy(quality));
});

test('native effort choices stay separate from API-only capabilities and delegation modes',()=>{
 const catalog=modelCatalog(),sol=catalog.clients.chatgpt.models.find(model=>model.id==='gpt-6.1-sol');
 assert.equal(sol.defaultEffort,'low');assert.equal(sol.apiDefaultEffort,'medium');assert.deepEqual(sol.delegationModes,['ultra']);
 const luna=catalog.clients.chatgpt.models.find(model=>model.id==='gpt-6-luna');
 assert.ok(luna.apiEfforts.includes('none'));assert.ok(!luna.efforts.includes('none'));
 for(const model of catalog.clients.chatgpt.models){assert.ok(!model.efforts.includes('ultra'));assert.ok(model.efforts.every(level=>model.apiEfforts.includes(level)));}
 const legacy=catalog.clients.claude.models.find(model=>model.id==='claude-opus-4-5-20251101');
 assert.deepEqual(legacy.efforts,[]);assert.deepEqual(legacy.apiEfforts,['low','medium','high']);
 const policy=structuredClone(presetPreferences('balanced'));
 policy.clients.chatgpt.code={model:'gpt-6-luna',effort:'none'};assert.throws(()=>validatePolicy(policy));
 policy.clients.chatgpt.code={model:'gpt-6-luna',effort:'high'};
 policy.clients.claude.code={model:legacy.id,effort:'high'};assert.throws(()=>validatePolicy(policy));
 policy.clients.claude.code.effort=null;assert.doesNotThrow(()=>validatePolicy(policy));
});
test('three named presets are valid editable recommendations from the same package release',()=>{
 assert.deepEqual(PRESETS.map(p=>p.id),['fast','balanced','quality']);
 const fingerprints=new Set();
 for(const preset of PRESETS){const preferences=presetPreferences(preset.id);validatePolicy(preferences);fingerprints.add(bundledReleaseInfo(preset.id).preferencesHash);for(const client of Object.values(preferences.clients))for(const role of Object.keys(ROLES))assert.ok(rolePreference(client,role));}
 assert.equal(fingerprints.size,3);assert.throws(()=>presetPreferences('../outside'),e=>e.code==='UNKNOWN_PRESET');
 assert.equal(presetPreferences('fast').clients.chatgpt.code.model,'gpt-6-luna');assert.equal(presetPreferences('quality').clients.claude.code.model,'claude-opus-5-6');
});

test('Fable is a documented Claude subagent alias with current native effort choices',()=>{
 const data=modelCatalog().clients.claude,row=data.models.find(model=>model.id==='fable');assert.ok(row);assert.equal(row.kind,'alias');assert.deepEqual(row.efforts,['low','medium','high','xhigh','max']);assert.equal(row.defaultEffort,'medium');assert.match(row.source,/^https:\/\/code\.claude\.com\/docs\/en\/(?:sub-agents|model-config)/);assert.ok(!data.excluded.some(model=>model.id==='fable'));assert.deepEqual(data.excluded.map(model=>model.id),['best','default','opus[1m]','opusplan','sonnet[1m]']);
});

test('public recommendations never carry personal model bans',()=>{
 for(const preset of PRESETS)for(const [client,config]of Object.entries(presetPreferences(preset.id).clients))assert.deepEqual(config.avoidModels,[],`${preset.id}/${client} must leave model choice open`);
});
test('Top-tier offers stronger choices for demanding implementation and review only as an opt-in',()=>{
 const quality=presetPreferences('quality'),top=PRESETS.find(preset=>preset.id==='quality').topModels;
 assert.equal(top.chatgpt.model,'gpt-6.3-astra');
 // Independent coding results put Opus 5.6 ahead of Fable 5.2 at a much lower cost, so Claude's top choice is more reasoning on the same model.
 assert.deepEqual(top.claude,{model:'claude-opus-5-6',effort:'xhigh'});
 for(const role of ['worker','reviewer'])assert.equal(rolePreference(quality.clients.claude,role).model,'claude-opus-5-6');
 assert.notEqual(rolePreference(quality.clients.chatgpt,'routine').model,top.chatgpt.model);
 assert.notDeepEqual(rolePreference(quality.clients.claude,'routine'),top.claude);
 // Discovery and docs stay below the high effort of the verification roles.
 for(const [client,role,effort] of [['chatgpt','explorer','medium'],['chatgpt','writer','medium'],['claude','explorer','low'],['claude','writer','medium']])assert.equal(rolePreference(quality.clients[client],role).effort,effort,`${client} ${role}`);
});

test('Grok presets use Grok 4.7 for every role and lower the effort for light work',()=>{
 const strong=null,expected={
  fast:{worker:'medium',reviewer:'medium',explorer:'low',tester:'medium',writer:'low',routine:'low'},
  balanced:{worker:strong,reviewer:strong,explorer:'low',tester:strong,writer:strong,routine:'low'},
  quality:{worker:strong,reviewer:strong,explorer:strong,tester:strong,writer:strong,routine:'low'}};
 for(const [id,roles]of Object.entries(expected)){
  const grok=presetPreferences(id).clients.grok;assert.equal(grok.maxConcurrent,undefined,id);
  // Stronger roles keep the native default effort (high for Grok 4.7).
  for(const [role,effort]of Object.entries(roles))assert.deepEqual(rolePreference(grok,role),{model:'grok-4.7',effort},`${id} ${role}`);
 }
});

test('no preset or top choice selects a retired or deprecated model',()=>{
 const catalog=modelCatalog().clients,check=(client,choice,where)=>{const model=catalog[client].models.find(entry=>entry.id===choice.model);assert.ok(model,where);assert.ok(!['retired','deprecated'].includes(model.lifecycle?.status),where);};
 for(const preset of PRESETS){
  for(const [client,config]of Object.entries(presetPreferences(preset.id).clients))for(const role of Object.keys(ROLES))check(client,rolePreference(config,role),`${preset.id} ${client} ${role}`);
  for(const [client,choice]of Object.entries(preset.topModels??{}))check(client,choice,`top ${client}`);
 }
});

test('docs preset tables match the preset data in every cell',()=>{
 const doc=fs.readFileSync(new URL('../docs/reference/presets.md',import.meta.url),'utf8').split('\n'),catalog=modelCatalog().clients;
 const roleIds={'Coder':'worker','Reviewer':'reviewer','Code explorer':'explorer','Test writer':'tester','Docs writer':'writer','Task runner':'routine'};
 const clean=value=>value.replace(/\s+/g,' ').trim(),brief=value=>value.replace(/^GPT-\d+(?:\.\d+)? /,'');
 for(const preset of PRESETS){
  const start=doc.indexOf('### '+preset.label),preferences=presetPreferences(preset.id);assert.ok(start>0,preset.label);
  const header=doc.slice(start).find(line=>line.startsWith('| Role |')).split('|').slice(2,-1).map(title=>title.trim());
  const clients=header.map(title=>Object.keys(catalog).find(id=>title===catalog[id].label||title.startsWith(catalog[id].label+' ')));
  assert.deepEqual([...clients].sort(),Object.keys(preferences.clients).sort(),preset.label);
  let rows=0;
  for(const line of doc.slice(start+1)){
   if(line.startsWith('#'))break;
   const match=line.match(/^\| (Coder|Reviewer|Code explorer|Test writer|Docs writer|Task runner) \|(.*)\|$/);if(!match)continue;rows++;
   match[2].split('|').map(cell=>cell.trim()).forEach((cell,index)=>{
    const client=clients[index],choice=rolePreference(preferences.clients[client],roleIds[match[1]]),label=catalog[client].models.find(model=>model.id===choice.model).label;
    // A cell can leave out the GPT version, but a version that it names must be the version of the preset.
    const expected=clean(label+(choice.effort?' · '+choice.effort:''));
    assert.equal(clean(cell),/^GPT-/.test(clean(cell))?expected:brief(expected),`${preset.label} ${match[1]} ${client}`);
   });
  }
  assert.equal(rows,6,preset.label);
 }
});

test('Top-tier Claude keeps Opus 5.6 for writing, reviewing and exploring code and uses Sonnet 5.6 for the other roles',()=>{
 const claude=presetPreferences('quality').clients.claude,opus=effort=>({model:'claude-opus-5-6',effort}),sonnet=effort=>({model:'claude-sonnet-5-6',effort});
 const expected={worker:opus('high'),reviewer:opus('high'),explorer:opus('low'),tester:sonnet('high'),writer:sonnet('medium'),routine:sonnet('low')};
 for(const [role,choice]of Object.entries(expected))assert.deepEqual(rolePreference(claude,role),choice,role);
});

test('Standard Claude runs Sonnet 5.6 at high for code, review and tests',()=>{
 const claude=presetPreferences('balanced').clients.claude,sonnet=effort=>({model:'claude-sonnet-5-6',effort}),haiku=effort=>({model:'claude-haiku-5-5',effort});
 const expected={worker:sonnet('high'),reviewer:sonnet('high'),explorer:haiku('medium'),tester:sonnet('high'),writer:sonnet('medium'),routine:haiku('low')};
 for(const [role,choice]of Object.entries(expected))assert.deepEqual(rolePreference(claude,role),choice,role);
 assert.deepEqual(claude.code,sonnet('high'));assert.deepEqual(claude.light,haiku('low'));
});

test('preset files carry no role choice that equals its code or light fallback',()=>{
 // The configurator drops such overrides, so a file with them would not be canonical.
 for(const preset of PRESETS)for(const [client,config]of Object.entries(presetPreferences(preset.id).clients))for(const [role,choice]of Object.entries(config.roles??{}))assert.notDeepEqual(choice,config[ROLES[role]],`${preset.id} ${client} ${role}`);
});

test('scheduled and past retirements are recorded with dates, scope and replacement',()=>{
 const catalog=modelCatalog().clients,find=(client,id)=>catalog[client].models.find(model=>model.id===id);
 for(const client of Object.keys(catalog))for(const model of catalog[client].models)if(model.lifecycle){
  assert.ok(['active','deprecated','retired'].includes(model.lifecycle.status),model.id);assert.match(model.lifecycle.source,/^https:\/\//,model.id);
  if(model.lifecycle.replacement)assert.ok(find(client,model.lifecycle.replacement),`${model.id} replacement`);
  for(const entry of model.lifecycle.partners??[])assert.match(entry.source,/^https:\/\//,model.id);
 }
 const sonnet=find('claude','claude-sonnet-4-5-20250929'),opus=find('claude','claude-opus-4-5-20251101'),haiku=find('claude','claude-haiku-4-5-20251001');
 assert.equal(sonnet.label,'Sonnet 4.5 (retired)');assert.equal(sonnet.lifecycle.status,'retired');assert.equal(sonnet.lifecycle.retirementDate,'2026-11-30');assert.equal(sonnet.lifecycle.replacement,'claude-sonnet-5-6');
 assert.equal(opus.label,'Opus 4.5 (retires 2027-01-22)');assert.equal(opus.lifecycle.status,'deprecated');assert.equal(opus.lifecycle.deprecationDate,'2026-11-23');assert.equal(opus.lifecycle.retirementDate,'2027-01-22');
 for(const model of [sonnet,opus])for(const platform of ['Claude API','Claude Platform on AWS','Anthropic managed','Microsoft Foundry'])assert.ok(model.lifecycle.scope.includes(platform),platform);
 const partner=(model,platform)=>model.lifecycle.partners.find(entry=>entry.platform===platform).endOfLife;
 assert.equal(partner(sonnet,'Amazon Bedrock'),'2027-04-08');assert.equal(partner(sonnet,'Google Cloud (Google managed)'),'2026-12-08');
 assert.equal(partner(opus,'Amazon Bedrock'),'2027-05-23');assert.equal(partner(opus,'Google Cloud (Google managed)'),'2027-01-22');
 assert.equal(haiku.lifecycle.status,'active');assert.equal(haiku.lifecycle.earliestRetirement,'2026-10-15');
 for(const [id,replacement]of [['gpt-5.6-sol','gpt-6.2-sol'],['gpt-5.6-terra','gpt-6.1-terra']]){const {lifecycle}=find('chatgpt',id);assert.equal(lifecycle.status,'deprecated');assert.equal(lifecycle.retirementDate,'2026-12-23');assert.equal(lifecycle.replacement,replacement);}
});
