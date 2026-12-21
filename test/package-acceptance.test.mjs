import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
import {ROLE_IDS,ROLE_DEFINITIONS} from '../src/roles.mjs';

// This gate tests the distributable, not imports from a checkout. The isolated
// build snapshot is removed, and the real checkout is denied to each consumer.
const source = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
function command(exe, args, options = {}) {
  const result = spawnSync(exe, args, { encoding: 'utf8', timeout: 60000, ...options });
  assert.equal(result.error, undefined, result.error?.code);
  return result;
}
function parse(result) { assert.equal(result.status, 0, result.stdout + result.stderr); return JSON.parse(result.stdout); }
function quoteSandbox(value) { return JSON.stringify(value); }

test('packed configurator produces independent native files that survive npm and state removal', { timeout: 180000 }, t => {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "agent package's "));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const snapshot = path.join(root, 'source snapshot'); const consumer = path.join(root, "consumer's prefix");
  fs.mkdirSync(consumer); const freshHome = path.join(consumer, "fresh home's"); fs.mkdirSync(freshHome);
  const state = path.join(freshHome, '.agent-policy-kit');
  const scratch=path.join(consumer,'scratch');fs.mkdirSync(scratch);
  const cache = process.env.npm_config_cache ?? path.join(os.homedir(), '.npm');
  const cleanPath = [path.dirname(process.execPath), ...(process.env.PATH ?? '').split(path.delimiter)
    .filter(part => part && !part.startsWith(source))].join(path.delimiter);
  const env = { TMPDIR:scratch, PATH: cleanPath, LANG: 'C.UTF-8', HOME: freshHome, USERPROFILE: freshHome, XDG_CONFIG_HOME: path.join(freshHome, 'xdg/config'),
    XDG_DATA_HOME: path.join(freshHome, 'xdg/data'), XDG_STATE_HOME: path.join(freshHome, 'xdg/state'),
    CODEX_HOME: path.join(freshHome, '.codex'), CLAUDE_CONFIG_DIR: path.join(freshHome, '.claude'), KIMI_CODE_HOME: path.join(freshHome, '.kimi-code'), GROK_HOME: path.join(freshHome, '.grok'),
    AGENT_POLICY_HOME: state, AGENT_POLICY_APPLICATIONS_DIR: path.join(freshHome, 'Applications'), npm_config_cache: cache, npm_config_registry: 'https://registry.npmjs.org',
    npm_config_userconfig: path.join(freshHome, '.npmrc'), npm_config_globalconfig: path.join(freshHome, 'npm-global-config') };
  delete env.NODE_OPTIONS;
  fs.writeFileSync(env.npm_config_userconfig, ''); fs.writeFileSync(env.npm_config_globalconfig, '');
  fs.cpSync(source, snapshot, { recursive: true, filter: file => {
    const relative = path.relative(source, file);
    return !relative.split(path.sep).some(p => ['node_modules', '.git', '.agent-work', '.superpowers', 'artifacts', 'coverage'].includes(p)) && !relative.endsWith('.tgz');
  } });
  const packed = parse(command('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', root], { cwd: snapshot, env }));
  const names = packed[0].files.map(x => x.path);
  assert.ok(names.includes('AGENT_INSTALL.md'));
  for (const name of names) assert.equal(/(?:^|\/)(?:\.agent-work|\.superpowers|artifacts|node_modules)(?:\/|$)/.test(name), false, name);
  const tarball = path.join(root, packed[0].filename);
  parse(command('npm', ['install', '--prefix', consumer, tarball, '--ignore-scripts', '--no-audit', '--no-fund', '--offline', '--json'], { cwd: consumer, env }));
  assert.match(fs.readFileSync(path.join(consumer, 'node_modules/agent-policy-kit/README.md'), 'utf8'), /^# Agent Policy Kit\n[\s\S]*\]\(docs\/assets\/subagent-limits\.svg\)/);
  fs.rmSync(snapshot, { recursive: true, force: true });
  const bin = path.join(consumer, 'node_modules/.bin/agent-policy');
  assert.ok(fs.existsSync(bin));
  const profile = `(version 1)(allow default)(deny file-read* (subpath ${quoteSandbox(source)}))`;
  const mac = process.platform === 'darwin' && fs.existsSync('/usr/bin/sandbox-exec');
  const bwrap = process.platform === 'linux' ? command('sh', ['-c', 'command -v bwrap']).stdout.trim() : '';
  const linux = path.isAbsolute(bwrap) && fs.existsSync(bwrap);
  assert.ok(mac || linux, 'Source isolation requires sandbox-exec (macOS) or bubblewrap (Linux). No package PASS without isolation.');
  function isolated(exe, args, extra = {}) {
    return mac ? command('/usr/bin/sandbox-exec', ['-p', profile, exe, ...args], { cwd: consumer, env, ...extra })
      : command(bwrap, ['--ro-bind', '/', '/', '--dev', '/dev', '--bind', consumer, consumer, '--bind', cache, cache, '--tmpfs', source, '--chdir', consumer, exe, ...args], { env, ...extra });
  }
  function cli(args, input) { return isolated(bin, args, input === undefined ? {} : { input }); }
  const isolationReady = isolated(process.execPath, ['-e', 'process.exit(0)']);
  assert.equal(isolationReady.status, 0, `Source-isolation environment unavailable: ${isolationReady.stderr}`);
  const blocked = isolated(process.execPath, ['-e', `require('node:fs').readFileSync(${JSON.stringify(path.join(source, 'package.json'))})`]);
  assert.notEqual(blocked.status, 0, 'The consumer must be unable to read the source checkout.');
  const installedRoot=path.join(consumer,'node_modules/agent-policy-kit');
  assert.equal(cli(['--version']).stdout.trim(),packed[0].version);
  const guide=cli(['instructions']);assert.equal(guide.status,0);assert.match(guide.stdout,/configuration-only/);
  for(const name of names) assert.equal(/^(?:hooks\/|\.claude-plugin\/)|^src\/(?:audit|adapters|bindings)\.mjs$/.test(name),false,name);
  // Only node: the folder of the real node can also hold a globally installed client.
  const nodeOnly=path.join(consumer,'node-only');fs.mkdirSync(nodeOnly);fs.symlinkSync(process.execPath,path.join(nodeOnly,'node'));
  const absent=isolated(bin,['setup','--apply'],{env:{...env,PATH:nodeOnly}});
  assert.equal(absent.status,3);assert.equal(JSON.parse(absent.stdout).status,'no_clients');assert.equal(fs.existsSync(state),false);

  // Identity + native-file consumer fixtures, never actual vendor/model execution.
  const nativeBin=path.join(consumer,'native-bin');fs.mkdirSync(nativeBin);
  const identities={chatgpt:['codex-cli 0.165.0','Usage: codex'],claude:['2.1.312 (Claude Code)','Usage: claude'],
    kimi:['2.4.0','Usage: kimi\nKimi Code CLI\nhttps://moonshotai.github.io/kimi-code/'],
    gemini:['1.4.10','Usage of agy:\n--agent --model --effort\nAvailable subcommands: agent models plugin'],
    grok:['grok 1.0.70 (0123456789ab 2026-10-30) [stable]','Usage: grok']};
  const dirs={chatgpt:'.codex',claude:'.claude',kimi:'.kimi-code',gemini:'.gemini',grok:'.grok'};
  // Each assistant's executable keeps its native name.
  const executables={chatgpt:'codex',claude:'claude',kimi:'kimi',gemini:'agy',grok:'grok'};
  const bundled=JSON.parse(fs.readFileSync(path.join(consumer,'node_modules/agent-policy-kit/policies/balanced.json'),'utf8'));
  const expected=Object.fromEntries(Object.entries(bundled.clients).map(([client,config])=>[client,Object.fromEntries(ROLE_DEFINITIONS.map(role=>[role.id,config.roles?.[role.id]??config[role.kind]]))]));
  for(const [client,[version,help]]of Object.entries(identities)) {
    const inspect=`const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const client=${JSON.stringify(client)},base=client==='grok'&&process.env.GROK_HOME?process.env.GROK_HOME:path.join(process.env.HOME,${JSON.stringify(dirs[client])});
const roles=${JSON.stringify(ROLE_IDS)},expected=${JSON.stringify(expected[client])};
for(const [i,role]of roles.entries()){
const file=path.join(base,client==='gemini'?'config/agents':'agents','apk-'+role+(client==='chatgpt'?'.toml':'.md'));
const body=fs.readFileSync(file,'utf8');
assert.ok(body.includes('apk-'+role));
if(client==='chatgpt')assert.ok(body.includes('model = '+JSON.stringify(expected[role].model)));
else if(client==='kimi')assert.ok(body.includes(expected[role].model));
else if(client==='grok'){assert.match(body,new RegExp('^name: apk-'+role+'$','m'));assert.equal(/^capabilityMode: read-only$/m.test(body),['reviewer','explorer'].includes(role));assert.ok(!/^permission_mode:/m.test(body));assert.ok(!/^model:/m.test(body));assert.equal(body.match(/^effort: (.+)$/m)?.[1],['explorer','routine'].includes(role)?'low':undefined);}
else assert.equal(JSON.parse(body.match(/^model: (.+)$/m)[1]),expected[role].model);
assert.ok(!body.includes('node_modules')&&!body.includes('agent-policy.mjs'));
}
const instructions=fs.readFileSync(path.join(base,client==='claude'?'CLAUDE.md':'AGENTS.md'),'utf8');assert.ok(instructions.includes('apk-worker'));
if(client==='claude'){const config=JSON.parse(fs.readFileSync(path.join(base,'settings.json')));assert.equal(config.env.CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS,'3');assert.equal(config.model,'opus');}
if(client==='chatgpt')assert.match(fs.readFileSync(path.join(base,'config.toml'),'utf8'),/max_concurrent_threads_per_session\\s*=\\s*3/);
if(client==='grok'){const config=fs.readFileSync(path.join(base,'config.toml'),'utf8');assert.match(config,/max_concurrent\\s*=\\s*${bundled.clients.grok.maxConcurrent??bundled.maxConcurrent}/);assert.match(config,/\\[subagents\\.models\\]/);for(const role of roles)assert.match(config,new RegExp('apk-'+role+'\\\\s*=\\\\s*'+JSON.stringify(expected[role].model)));assert.match(config,new RegExp('general-purpose\\\\s*=\\\\s*'+JSON.stringify(expected.worker.model)));assert.ok(config.includes('USER_GROK_SETTING'));}
console.log(JSON.stringify({client,roles:roles.length,configuration:'readable',evidence:'standalone_consumer_fixture'}));`;
    fs.writeFileSync(path.join(nativeBin,executables[client]),`#!/usr/bin/env node\nif(process.argv.includes('--inspect-native')){${inspect}}else console.log(process.argv.includes('--version')?${JSON.stringify(version)}:${JSON.stringify(help)});\n`,{mode:0o755});
  }
  env.PATH=[nativeBin,path.dirname(process.execPath),'/usr/bin','/bin'].join(path.delimiter);
  function put(file,text){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text);}
  const inspectHome=path.join(consumer,'existing native profile');fs.mkdirSync(inspectHome);
  put(path.join(inspectHome,'.codex/config.toml'),'[agents]\nmax_concurrent_threads_per_session=5\n');
  put(path.join(inspectHome,'.codex/agents/existing.toml'),'name="existing"\nmodel="fixture/manual"\n');
  const inspected=parse(cli(['show','--client','chatgpt','--home',inspectHome,'--json']));
  assert.equal(inspected.clients.chatgpt.concurrency.value,5);
  assert.equal(inspected.clients.chatgpt.roles[0].model,'fixture/manual');
  assert.equal(fs.existsSync(path.join(inspectHome,'.agent-policy-kit')),false);
  const prerequisiteHome=path.join(consumer,'unprovisioned');fs.mkdirSync(prerequisiteHome);
  const missing=cli(['install','--client','kimi','--home',prerequisiteHome,'--state-dir',path.join(prerequisiteHome,'.policy'),'--apply']);
  assert.equal(missing.status,3);assert.equal(JSON.parse(missing.stdout).results[0].status,'prerequisite');
  assert.deepEqual(fs.readdirSync(prerequisiteHome),[],'missing native metadata must create nothing');

  // External late-fault injection, with no product test flags.
  const faultHome=path.join(consumer,"rollback home's"),faultState=path.join(faultHome,'.agent-policy-kit');fs.mkdirSync(faultHome);
  const originalConfig='# user settings\nmodel="gpt-6.1-sol"\n';
  put(path.join(faultHome,'.codex/config.toml'),originalConfig);
  const failureMarker=path.join(consumer,'late-failure-observed'),preloader=path.join(consumer,'disk-failure.mjs');
  fs.writeFileSync(preloader,`import fs from 'node:fs/promises';import {syncBuiltinESMExports} from 'node:module';
const rename=fs.rename;let failed=false;
fs.rename=async(from,to)=>{if(to===${JSON.stringify(path.join(faultState,'installations/chatgpt.json'))}&&!failed){
failed=true;await fs.access(${JSON.stringify(path.join(faultHome,'.codex/agents/apk-worker.toml'))});
await fs.writeFile(${JSON.stringify(failureMarker)},'committed-files-observed');throw Object.assign(new Error('late fault'),{code:'EIO'});}return rename(from,to);};syncBuiltinESMExports();`);
  const failed=isolated(bin,['install','--client','chatgpt','--home',faultHome,'--state-dir',faultState,'--apply'],{env:{...env,NODE_OPTIONS:`--import=${pathToFileURL(preloader).href}`}});
  assert.notEqual(failed.status,0);assert.equal(fs.readFileSync(failureMarker,'utf8'),'committed-files-observed');
  assert.equal(fs.readFileSync(path.join(faultHome,'.codex/config.toml'),'utf8'),originalConfig);
  assert.equal(fs.existsSync(path.join(faultHome,'.codex/agents/apk-worker.toml')),false);
  assert.equal(fs.existsSync(path.join(faultState,'installations/chatgpt.json')),false);
  assert.equal(parse(cli(['install','--client','chatgpt','--home',faultHome,'--state-dir',faultState,'--apply'])).results[0].status,'configured');
  assert.equal(parse(cli(['uninstall','--client','chatgpt','--home',faultHome,'--state-dir',faultState,'--apply'])).status,'applied');

  const userHooks=JSON.stringify({hooks:{PreToolUse:[{matcher:'Bash',hooks:[{type:'command',command:'echo user_hook'}]}]}});
  const codexConfig=path.join(freshHome,'.codex/config.toml'),claudeConfig=path.join(freshHome,'.claude/settings.json'),kimiConfig=path.join(freshHome,'.kimi-code/config.toml');
  put(codexConfig,'# retain comment\nmodel="gpt-6.1-sol"\nmodel_reasoning_effort="ultra"\n');
  put(path.join(freshHome,'.codex/hooks.json'),userHooks);
  put(claudeConfig,JSON.stringify({model:'opus',effortLevel:'max',theme:'light',env:{USER_TOKEN:'PRIVATE_CREDENTIAL'},hooks:JSON.parse(userHooks).hooks}));
  put(path.join(freshHome,'.claude/agents/user-role.md'),'User owned agent file.');
  const kimiOriginal=`default_model="kimi-code/k3"
[thinking]
enabled=true
effort="max"
[providers."managed:kimi-code"]
type="kimi"
api_key="PRIVATE_KIMI_CREDENTIAL"
[models."kimi-code/k3"]
provider="managed:kimi-code"
model="k3-256k"
max_context_size=262144
support_efforts=["low","high","max"]
default_effort="high"
[models."kimi-code/k3.1-pro"]
provider="managed:kimi-code"
model="k3.1-pro"
max_context_size=262144
support_efforts=["low","high","max"]
[models."kimi-code/kimi-for-coding"]
provider="managed:kimi-code"
model="kimi-for-coding"
max_context_size=262144
support_efforts=["low","high","max"]
default_effort="high"
[secondary_model]
default_effort="medium"
[[hooks]]
event="PreToolUse"
command="echo user_hook"
`;
  put(kimiConfig,kimiOriginal);
  const grokOriginal='# user grok settings\nUSER_GROK_SETTING = true\n[subagents]\nenabled = true\n';
  put(path.join(freshHome,'.grok/config.toml'),grokOriginal);
  put(path.join(freshHome,'.grok/agents/user-agent.md'),'---\nname: user-agent\ndescription: User owned\n---\nUser prompt.\n');
  const nativePaths=[];
  for(const [client,dir]of Object.entries(dirs)) {
    const instructions=path.join(freshHome,dir,client==='claude'?'CLAUDE.md':'AGENTS.md');put(instructions,'User instruction before setup.\n');nativePaths.push(instructions);
    for(const role of ROLE_IDS)nativePaths.push(path.join(freshHome,dir,client==='gemini'?'config/agents':'agents',`apk-${role}.${client==='chatgpt'?'toml':'md'}`));
  }
  parse(cli(['init','--policy',path.join(state,'policy.json')]));
  const plan=parse(cli(['setup']));assert.equal(plan.status,'planned');assert.equal(JSON.stringify(plan).includes('PRIVATE_'),false);
  assert.equal(fs.existsSync(path.join(state,'installations')),false,'plan-only must not write receipts');
  const applied=parse(cli(['setup','--apply']));assert.equal(applied.status,'configured');assert.equal(applied.results.filter(r=>r.status==='configured').length,5);
  const repeated=parse(cli(['setup','--apply']));assert.ok(repeated.results.every(r=>r.status==='unchanged'));
  const doctor=parse(cli(['doctor']));assert.equal(doctor.mode,'configuration_only');
  for(const client of Object.keys(dirs)){assert.equal(doctor.clients[client].configuration.status,'verified');assert.equal(doctor.clients[client].modelExecution,'not_checked');}
  assert.equal(fs.readFileSync(path.join(freshHome,'.codex/hooks.json'),'utf8'),userHooks);
  assert.deepEqual(JSON.parse(fs.readFileSync(claudeConfig)).hooks,JSON.parse(userHooks).hooks);
  assert.match(fs.readFileSync(codexConfig,'utf8'),/model_reasoning_effort="ultra"/);
  assert.match(fs.readFileSync(kimiConfig,'utf8'),/effort="max"/);
  assert.doesNotMatch(fs.readFileSync(kimiConfig,'utf8'),/default_effort="medium"/);
  assert.match(fs.readFileSync(kimiConfig,'utf8'),/echo user_hook/);
  assert.equal(fs.readFileSync(path.join(freshHome,'.claude/agents/user-role.md'),'utf8'),'User owned agent file.');
  assert.equal(fs.existsSync(path.join(state,'bin')),false);

  // Unrelated later settings survive; changed owned roles fail removal without edits.
  const settings=JSON.parse(fs.readFileSync(claudeConfig));settings.theme='dark';fs.writeFileSync(claudeConfig,JSON.stringify(settings));
  const codexRole=path.join(freshHome,'.codex/agents/apk-worker.toml'),beforeRole=fs.readFileSync(codexRole,'utf8');fs.appendFileSync(codexRole,'# owned drift\n');
  const drift=cli(['uninstall','--client','chatgpt','--apply']);assert.equal(drift.status,3);assert.equal(JSON.parse(drift.stdout).results[0].error,'OWNED_DRIFT');
  assert.match(fs.readFileSync(codexRole,'utf8'),/owned drift/);fs.writeFileSync(codexRole,beforeRole);
  const removed=parse(cli(['uninstall','--apply']));assert.equal(removed.status,'completed');
  const after=JSON.parse(fs.readFileSync(claudeConfig));assert.equal(after.theme,'dark');assert.equal(after.env.USER_TOKEN,'PRIVATE_CREDENTIAL');assert.equal(after.model,'opus');
  // Surgical TOML restoration may change assignment spacing/trailing blank lines.
  const layout=text=>text.split('\n').map(line=>line.replace(/\s*=\s*/,'=')).filter(line=>line.trim()).join('\n');
  assert.equal(layout(fs.readFileSync(kimiConfig,'utf8')),layout(kimiOriginal));
  assert.equal(layout(fs.readFileSync(path.join(freshHome,'.grok/config.toml'),'utf8')),layout(grokOriginal));
  assert.ok(fs.existsSync(path.join(freshHome,'.grok/agents/user-agent.md')));
  for(const file of nativePaths.filter(f=>f.includes('apk-')))assert.equal(fs.existsSync(file),false);
  // Generate the real explicit command from the installed CLI contract.
  const {formatExplicitCommand}=require(path.join(installedRoot,'src/explicit.mjs'));
  const {ROLE_DEFINITIONS:installedRoles}=require(path.join(installedRoot,'src/roles.mjs'));
  const {validatePolicy:installedValidate}=require(path.join(installedRoot,'src/policy.mjs'));
  const selection=structuredClone(bundled);
  selection.selectedRoles=['reviewer','explorer'];
  selection.clients=Object.fromEntries(['chatgpt','claude'].map(client=>[client,selection.clients[client]]));
  selection.clients.chatgpt.roles.reviewer.effort='max';
  selection.clients.chatgpt.maxConcurrent=5;selection.clients.claude.maxConcurrent=2;
  const built=installedValidate(selection);
  const generated=formatExplicitCommand(built,packed[0].version,installedRoles);
  assert.ok(generated.startsWith(`npx --yes --ignore-scripts --package agent-policy-kit@${packed[0].version} agent-policy setup`));
  assert.doesNotMatch(generated,/--config|--release|--preset/);
  const shellQuote=value=>"'"+value.replaceAll("'","'\"'\"'")+"'";
  const localCommand=generated.replace(`agent-policy-kit@${packed[0].version}`,shellQuote(tarball));
  const kimiBeforeSubset=fs.readFileSync(kimiConfig,'utf8');
  const subset=parse(isolated('/bin/sh',['-c',localCommand],{env:{...env,npm_config_offline:'true'}}));
  assert.equal(subset.status,'configured');assert.equal(subset.results.find(result=>result.client==='kimi').status,'not_selected');
  assert.equal(subset.results.find(result=>result.client==='gemini').status,'not_selected');
  assert.equal(subset.results.find(result=>result.client==='grok').status,'not_selected');
  for(const client of ['chatgpt','claude'])for(const role of ROLE_IDS)assert.equal(fs.existsSync(path.join(freshHome,dirs[client],'agents',`apk-${role}.${client==='chatgpt'?'toml':'md'}`)),['reviewer','explorer'].includes(role));
  assert.match(fs.readFileSync(path.join(freshHome,'.codex/agents/apk-reviewer.toml'),'utf8'),/model_reasoning_effort = "max"/);
  assert.match(fs.readFileSync(codexConfig,'utf8'),/max_concurrent_threads_per_session\s*=\s*5/);
  assert.equal(JSON.parse(fs.readFileSync(claudeConfig,'utf8')).env.CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS,'2');
  const parallelRead=cli(['show','--json']);assert.equal(parallelRead.status,3,'the preserved user-role fixture has unsupported frontmatter');
  const parallelReport=JSON.parse(parallelRead.stdout);assert.ok(parallelReport.clients.claude.warnings.includes('UNSUPPORTED_ROLE_FORMAT'));assert.equal(parallelReport.clients.chatgpt.concurrency.value,5);assert.equal(parallelReport.clients.claude.concurrency.value,2);
  assert.equal(fs.readFileSync(kimiConfig,'utf8'),kimiBeforeSubset);
  const subsetDoctor=parse(cli(['doctor']));for(const client of ['chatgpt','claude'])assert.equal(subsetDoctor.clients[client].configuration.status,'verified');
  const subsetReceipt=path.join(state,'installations/chatgpt.json'),subsetSnapshot=JSON.parse(fs.readFileSync(subsetReceipt));
  assert.equal(subsetSnapshot.schemaVersion,4);assert.deepEqual(subsetSnapshot.selectedRoles,['reviewer','explorer']);

  // A late replacement failure must restore an owned role that was already removed.
  const reduced=JSON.parse(JSON.stringify(built));reduced.selectedRoles=['reviewer'];
  const reducedPayload=Buffer.from(JSON.stringify(reduced)).toString('base64url'),explorer=path.join(freshHome,'.codex/agents/apk-explorer.toml');
  const ownedBefore=new Map([...subsetSnapshot.files.map(file=>file.path),subsetReceipt,path.join(state,'policy.json')].map(file=>[file,fs.readFileSync(file,'utf8')]));
  const reductionFault=path.join(consumer,'role-reduction-failure.mjs'),reductionMarker=path.join(consumer,'role-reduction-observed');
  fs.writeFileSync(reductionFault,`import fs from 'node:fs/promises';import {syncBuiltinESMExports} from 'node:module';const rename=fs.rename;let failed=false;
fs.rename=async(from,to)=>{if(to===${JSON.stringify(subsetReceipt)}&&!failed){failed=true;
try{await fs.access(${JSON.stringify(explorer)});throw new Error('role was not removed');}catch(error){if(error.code!=='ENOENT')throw error;}
await fs.writeFile(${JSON.stringify(reductionMarker)},'removed role observed');throw Object.assign(new Error('late reduction fault'),{code:'EIO'});}return rename(from,to);};syncBuiltinESMExports();`);
  const reductionFailure=isolated(bin,['setup','--client','chatgpt','--config',reducedPayload,'--apply'],{env:{...env,NODE_OPTIONS:`--import=${pathToFileURL(reductionFault).href}`}});
  assert.equal(reductionFailure.status,3);assert.equal(fs.readFileSync(reductionMarker,'utf8'),'removed role observed');
  for(const [file,text]of ownedBefore)assert.equal(fs.readFileSync(file,'utf8'),text,'failed subset replacement must restore the prior installation');
  parse(cli(['setup','--config',reducedPayload,'--apply']));assert.equal(fs.existsSync(explorer),false);
  parse(cli(['uninstall','--apply']));assert.equal(JSON.parse(fs.readFileSync(claudeConfig)).theme,'dark');
  assert.equal(fs.readFileSync(kimiConfig,'utf8'),kimiBeforeSubset);

  parse(cli(['setup','--release','--apply']));
  for(const file of [...nativePaths,codexConfig,claudeConfig,kimiConfig]) {
    const text=fs.readFileSync(file,'utf8');
    for(const forbidden of [source,installedRoot,state,process.execPath,'node_modules','agent-policy.mjs','AGENT_POLICY_'])assert.equal(text.includes(forbidden),false,`${path.basename(file)} references ${forbidden}`);
  }
  const saved=new Map(nativePaths.map(file=>[file,fs.readFileSync(file,'utf8')]));
  assert.equal(command('npm',['uninstall','--prefix',consumer,'agent-policy-kit','--ignore-scripts','--offline','--no-audit','--no-fund'],{cwd:consumer,env}).status,0);
  assert.equal(fs.existsSync(bin),false);
  fs.rmSync(state,{recursive:true,force:true});
  for(const [file,text]of saved)assert.equal(fs.readFileSync(file,'utf8'),text);
  for(const client of Object.keys(dirs)) {
    const consumed=parse(isolated(path.join(nativeBin,executables[client]),['--inspect-native']));
    assert.equal(consumed.roles,ROLE_IDS.length);assert.equal(consumed.configuration,'readable');assert.equal(consumed.evidence,'standalone_consumer_fixture');
  }
});
