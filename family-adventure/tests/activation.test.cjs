const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),key='family-island-v1';
let clock=Date.UTC(2026,10,4,4);
class TestDate extends Date{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}}
function device(saved){const nodes={},storage={};if(saved)storage[key]=saved;const context={document:{querySelector:s=>nodes[s]??={innerHTML:'',textContent:'',style:{},showModal(){},close(){}}},window:{addEventListener(){}},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{hash:''},Date:TestDate,setTimeout(){},setInterval(){},console,Math,FormData:class{constructor(f){this.f=f}get(k){return this.f[k]??null}getAll(k){return this.f[k]||[]}}};vm.createContext(context);vm.runInContext(source,context);return {nodes,storage,run:s=>vm.runInContext(s,context)}}
const d=device();
assert.equal(d.run('current().id'),2);
d.run('activateTask(4)');assert.equal(d.run('current().id'),4,'Future scheduled task can be activated now');assert(d.run('taskList()').includes('激活中'));assert(d.nodes['#main'].innerHTML.includes('到户外活动一下'));
d.run('toggleTimer()');assert.equal(d.run('state.timer.id'),4);clock+=120000;
d.run('activateTask(2)');assert.equal(d.run('current().id'),2);assert.equal(d.run('state.pausedTaskTimers["0:4"].remaining'),780);assert.equal(d.run('state.timer'),null);assert.equal(d.run('state.people[0].energy'),20,'Switching does not award a tomato');
d.run('toggleTimer()');assert.equal(d.run('state.timer.id'),2,'Start always belongs to selected task');clock+=60000;
d.run('activateTask(4)');assert.equal(d.run('state.timer.id'),4);assert.equal(d.run('state.timer.running'),false);assert.equal(d.run('state.timer.remaining'),780);assert.equal(d.nodes['#timer'].textContent,'13:00');assert.equal(d.run('state.pausedTaskTimers["0:2"].remaining'),840);
d.run('toggleTimer()');clock+=780000;d.run('tick();tick()');assert.equal(d.run('state.tasks.find(t=>t.id===4).poms'),1);assert.equal(d.run('state.people[0].energy'),30,'Completed focus grants exactly one reward');assert.equal(d.run('state.tasks.find(t=>t.id===2).poms'),0,'Other task does not receive focus credit');
d.run('activateTask(2);save()');const reload=device(d.storage[key]);assert.equal(reload.run('current().id'),2,'Activation survives reload');assert.equal(reload.run('state.timer.remaining'),840);
reload.run('complete(2)');assert.notEqual(reload.run('current()?.id'),2);assert.equal(reload.run('state.activeTaskByMember[0]'),undefined);reload.run('activateTask(2)');assert.notEqual(reload.run('current()?.id'),2,'Completed task cannot be activated');
reload.run('activateTask(3);confirmDeleteTask(3)');assert.notEqual(reload.run('current()?.id'),3);assert.equal(reload.run('state.activeTaskByMember[0]'),undefined);
reload.run('activateTask(4);switchMember(1);activateTask(5);switchMember(0)');assert.equal(reload.run('current().id'),4,'Each member keeps their own active task');reload.run('switchMember(1)');assert.equal(reload.run('current().id'),5);
reload.run('toggleTimer();switchMember(0);activateTask(4);toggleTimer()');assert.equal(reload.run('state.timer.m'),1,'Cannot interrupt another member’s running timer');assert.equal(reload.run('current().id'),4);
reload.run('switchMember(1);toggleTimer();switchMember(0);toggleTimer()');assert.equal(reload.run('state.timer.m'),0,'A paused family timer is preserved when someone else starts');assert(reload.run('Boolean(state.pausedTaskTimers["1:5"])'));
assert(d.storage[key],'Existing storage key stays in use');
assert(fs.readFileSync(path.join(__dirname,'../cloud-config.js'),'utf8').includes('supabase.co'),'Production cloud configuration remains present');
console.log('PASS: future-task activation, correct timer ownership, pause/resume per task, exact reward, reload, completion/deletion, per-member activation, family timer protection, existing storage compatibility');
