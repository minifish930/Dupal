const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toLocaleDateString('sv-SE');
const initial={member:0,day:today(),people:[{name:'小明',avatar:'🧑🏻‍🚀',role:'星际探索家',energy:20,xp:180,minutes:30,duration:15},{name:'妈妈',avatar:'👩🏻',role:'森林守护者',energy:65,xp:450,minutes:25,duration:25},{name:'爸爸',avatar:'👨🏻',role:'山野冒险家',energy:40,xp:310,minutes:0,duration:25}],tasks:[{id:1,m:0,title:'阅读《小王子》',time:'08:30',count:1,poms:1,done:true,repeat:'每天'},{id:2,m:0,title:'完成数学练习',time:'09:00',count:2,poms:0,done:false,repeat:'工作日'},{id:3,m:0,title:'整理自己的小天地',time:'14:00',count:1,poms:0,done:false,repeat:'不重复'},{id:4,m:0,title:'到户外活动一下',time:'17:00',count:1,poms:0,done:false,repeat:'每天'},{id:5,m:1,title:'读完一本书的一个章节',time:'19:00',count:1,poms:0,done:false,repeat:'每天'},{id:6,m:2,title:'准备周末采购清单',time:'19:30',count:1,poms:0,done:false,repeat:'不重复'}],history:[],goal:[],timer:null,records:[]};
let state;try{state=JSON.parse(localStorage.getItem('family-island-v1'))||initial}catch{state=initial}let page='today';let selected=null;const pages=[['today','◷','今天'],['plan','▤','计划'],['growth','♧','成长'],['rewards','♔','奖励'],['family','⌂','家庭']];
const members=()=>state.people.map((p,i)=>({p,i})).filter(({p})=>!p.archived).sort((a,b)=>memberPosition(a.i)-memberPosition(b.i));
function save(){if(window.FamilyCloud){window.FamilyCloud.persist(state);return}localStorage.setItem('family-island-v1',JSON.stringify(state))}function rollDay(){if(state.day===today())return;state.records.push({date:state.day,people:state.people.map((p,i)=>({name:p.name,minutes:p.minutes,done:state.tasks.filter(t=>t.m===i&&t.done).length}))});state.tasks=state.tasks.filter(t=>t.deleted||!t.done||t.repeat!=='不重复').map(t=>t.deleted?t:({...t,done:false,poms:0}));state.people.forEach(p=>p.minutes=0);state.day=today();state.timer=null;save()}rollDay();
const person=()=>state.people[state.member],tasks=()=>state.tasks.filter(t=>!t.deleted&&t.m===state.member&&(t.repeat!=='工作日'||![0,6].includes(new Date().getDay()))),current=()=>activeTask();const rewards=[['🎮','15 分钟游戏时间',30,15],['🎬','一段收藏的视频',20,10],['📰','10 分钟新闻阅读',10,10],['🍿','选择周末家庭电影',100,0]];
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',3500)}
function openDialog(content){$('#dialog').innerHTML=content;$('#dialog').showModal()}function closeDialog(){ $('#dialog').close() }function title(eyebrow,heading,sub,extra=''){return `<div class="welcome"><div><div class="eyebrow">${eyebrow}</div><h1>${heading}</h1><p class="sub">${sub}</p></div>${extra}</div>`}
function render(){const p=person();$('#nav').innerHTML=pages.map(([id,icon,label])=>`<button class="${id===page?'active':''}" onclick="go('${id}')"><span>${icon}</span>${label}</button>`).join('');$('#pageName').textContent=pages.find(x=>x[0]===page)[2];$('#member').innerHTML=`<span class="avatar">${p.avatar}</span>${esc(p.name)} <span style="margin-left:10px">⌄</span>`;$('#date').textContent=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});$('#main').innerHTML=({today:home,plan:plan,growth:growth,rewards:rewardPage,family:family})[page]();updateClock();window.FamilyCloud?.decorate()}
function go(id){page=id;render();location.hash=id}
function home(){const p=person(),ts=tasks(),done=ts.filter(t=>t.done).length,percent=ts.length?Math.round(done/ts.length*100):0,t=current();return title('A LITTLE BETTER, TOGETHER','今天，又是新的冒险 <span>🌤️</span>',`你好，${esc(p.name)}！为热爱的事留一点时间，让努力悄悄发芽。`,'<span class="pill">✦ 慢慢来，也会很快</span>')+`<div class="stats"><div class="stat"><label>今日冒险进度</label><strong>${done}<small>/ ${ts.length} 项已完成</small></strong><div style="margin-top:12px"><div class="bar"><i style="width:${percent}%"></i></div><span class="percent">${percent}%</span></div></div><div class="stat"><label>我的活力值</label><strong>${p.energy}<small>点活力</small></strong><span class="symbol">⚡</span><div class="tiny" style="margin-top:10px">每一份投入，都有回响</div></div><div class="stat"><label>今日专注时光</label><strong>${p.minutes}<small>/ ${ts.reduce((s,t)=>s+t.count*p.duration,0)} 分钟</small></strong><span class="symbol">⌛</span><div class="tiny" style="margin-top:10px">专注当下，就很了不起</div></div></div><div class="columns"><section><div class="card focus"><div class="focus-top"><span><i class="dot"></i>现在，专注这一件事</span><button onclick="settings()">⚙ ${p.duration} 分钟 / 番茄</button></div><h2>${t?esc(t.title):'今天的冒险全部完成啦！'}</h2><p class="sub">${t?`计划 ${esc(t.time)} 开始 · 预计 ${t.count*p.duration} 分钟`:'给自己一个拥抱，享受自由时光。'}</p><div class="timer" id="timer">${p.duration}:00</div><div class="tomatoes">${t?`第 ${Math.min(t.poms+1,t.count)} / ${t.count} 个番茄钟`:'✦ 每一小步，都是成长'}</div><button class="primary" onclick="toggleTimer()" ${!t?'disabled':''} id="startBtn">▶ 开始专注</button><p class="hint">🌱 专注一个番茄钟，收获 10 点活力</p>${t?`<div class="inline-actions"><button onclick="complete(${t.id})">✓ 任务已完成</button><button onclick="shift(${t.id})">顺延 30 分钟</button><button onclick="edit(${t.id})">重新安排</button></div>`:''}<span class="leaf-art">🌿</span></div><div class="section-title"><h2>今天的任务 <small>一步一步，走向更好的自己</small></h2><button class="link" onclick="edit()">＋ 添加任务</button></div>${taskList()}</section><div class="right-stack">${nextRewardCard()}<div class="card family-mini"><div class="card-head"><h2>家人们在做什么</h2><button class="tiny" onclick="go('family')">全部 ↗</button></div>${members().map(({p:x,i})=>`<div class="person"><span class="avatar">${x.avatar}</span><span>${esc(x.name)}${i===state.member?' <small class="tiny">（我）</small>':''}</span><span class="status ${state.timer?.m===i&&state.timer.running?'on':''}">${state.timer?.m===i&&state.timer.running?'● 正在专注':'按自己的节奏'}</span></div>`).join('')}</div>${sharedGoalMini()}</div></div>`}
function edit(id){const t=state.tasks.find(x=>x.id===id);openDialog(`<h2>${t?'调整冒险计划':'添加一个小冒险'}</h2><form onsubmit="saveTask(event,${id||0})"><label>任务名称</label><input name="title" required maxlength="80" value="${esc(t?.title||'')}" placeholder="想完成什么小目标？"><label>负责成员</label><select name="m">${members().map(({p,i})=>`<option value="${i}" ${i===(t?.m??state.member)?'selected':''}>${esc(p.name)}</option>`).join('')}</select><label>计划开始时间</label><input name="time" type="time" required value="${t?.time||'09:00'}"><label>预计番茄钟数量</label><input name="count" type="number" min="1" max="20" required value="${t?.count||1}"><label>重复</label><select name="repeat">${['不重复','每天','工作日'].map(r=>`<option ${t?.repeat===r?'selected':''}>${r}</option>`).join('')}</select><div class="form-actions"><button type="button" class="outline" onclick="closeDialog()">取消</button><button class="primary">保存计划</button></div></form>`)}
function saveTask(e,id){e.preventDefault();const f=new FormData(e.target),data={title:f.get('title').trim(),m:+f.get('m'),time:f.get('time'),count:+f.get('count'),repeat:f.get('repeat')};if(!data.title)return;const t=state.tasks.find(t=>t.id===id);if(t)Object.assign(t,data);else state.tasks.push({...data,id:Date.now(),done:false,poms:0});save();closeDialog();render();toast('冒险计划已保存')}
function complete(id){const t=state.tasks.find(x=>x.id===id);if(!t||t.deleted)return;if(t.done)return toast('这项任务已经领取过成长积分啦');t.done=true;forgetTaskTimer(t);state.people[t.m].xp+=20;if(state.timer?.id===id)state.timer=null;save();render();toast('任务完成！收获 20 成长积分 ✨')}
function shift(id){const t=state.tasks.find(x=>x.id===id),[h,m]=t.time.split(':').map(Number),n=(h*60+m+30)%1440;t.time=`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;save();render();toast('计划已顺延 30 分钟，重新出发吧')}
function settings(){openDialog(`<h2>找到舒服的专注节奏</h2><form onsubmit="setDuration(event)"><label>每个番茄钟的分钟数</label><input name="duration" type="number" min="1" max="120" required value="${person().duration}"><p class="note">孩子可以从 15 分钟开始，成人可选择 25 分钟。新设置从下一个番茄钟生效。</p><div class="form-actions"><button type="button" class="outline" onclick="closeDialog()">取消</button><button class="primary">保存</button></div></form>`)}function setDuration(e){e.preventDefault();person().duration=+new FormData(e.target).get('duration');save();closeDialog();render()}
function tick(){if(window.FamilyCloud&&!window.FamilyCloud.canTick())return;const tm=state.timer;if(tm?.running&&Date.now()>=tm.end){if(tm.phase==='focus'){const p=state.people[tm.m],t=state.tasks.find(t=>t.id===tm.id);p.energy+=10;p.xp+=5;p.minutes+=tm.total/60;if(t)t.poms++;tm.running=false;tm.phase='break';tm.remaining=300;save();render();openDialog(`<h2>一份专注，已经收获 🌱</h2><p>获得 10 活力和 5 成长积分。${esc(t?.title||'任务')}完成了吗？</p><div class="form-actions"><button class="outline" onclick="closeDialog();render()">先休息 5 分钟</button><button class="primary" onclick="closeDialog();complete(${tm.id})">任务完成了</button></div><button class="focus-action" onclick="state.timer=null;save();closeDialog();render()">还没完成，继续下一个番茄钟</button>`)}else{state.timer=null;save();render();toast('休息结束，准备好再出发了吗？')}}updateClock();const r=state.history.find(r=>r.m===state.member&&r.end>Date.now());if($('#rewardClock'))$('#rewardClock').textContent=r?`使用中 · 剩余 ${Math.ceil((r.end-Date.now())/60000)} 分钟`:'本次奖励时间已结束'}setInterval(tick,1000);

function growth(){const p=person(),level=Math.floor(p.xp/100)+1;return title('EVERY LITTLE EFFORT COUNTS','小小努力，正在长大 🌱','不和别人比较，只看见自己的进步。')+`<div class="grid"><div class="card"><div class="gift">${p.avatar}</div><h2>${esc(p.role)} · Lv.${level}</h2><p class="sub">${esc(p.name)}的成长旅程</p><div class="bar"><i style="width:${p.xp%100}%"></i></div><p class="tiny">${p.xp} 总积分 · 距下一级 ${100-p.xp%100} 积分</p></div><div class="card"><h2>可用活力</h2><p class="big-number">⚡ ${p.energy}</p><p class="sub">认真投入，也值得被奖励。</p><button class="outline" onclick="go('rewards')">兑换一份快乐 ↗</button></div><div class="card"><h2>今天的足迹</h2><p class="big-number">${p.minutes} <small style="font-size:14px">分钟</small></p><p class="sub">已完成 ${tasks().filter(t=>t.done).length} 项任务</p><p class="tiny">成长积分永久保留，不因中断而清空。</p></div></div><div class="section-title"><h2>每日记录</h2></div><div class="card history">${state.records.length?state.records.slice(-7).reverse().map(r=>`${esc(r.date)} · ${r.people[state.member]?.minutes||0} 分钟专注 · ${r.people[state.member]?.done||0} 项完成`).join('<br>'):'今天是旅程的起点，明天来看看今天留下的足迹。'}</div>`}


function family(){return title('OUR LITTLE TEAM, OUR BIG ADVENTURE','一家人，一起向前 🌳','各自闪闪发光，也一起完成小小愿望。','<button class="primary" onclick="editMember()">＋ 添加家庭成员</button>')+`<div class="grid">${members().map(({p,i})=>`<div class="card"><div class="gift">${p.avatar}</div><h2>${esc(p.name)} <span class="tiny">Lv.${Math.floor(p.xp/100)+1}</span></h2><p class="sub">${esc(p.role)}</p><p class="tiny">今日完成 ${state.tasks.filter(t=>t.m===i&&t.done).length} 项 · 专注 ${p.minutes} 分钟</p><button class="outline" onclick="switchMember(${i})">切换到这个角色</button><div class="member-actions"><button class="link" onclick="editMember(${i})">编辑资料</button><button class="danger-link" onclick="removeMember(${i})" ${members().length===1?'disabled title="至少保留一位成员"':''}>删除成员</button><span class="member-order"><button class="outline" onclick="moveMember(${i},-1)" aria-label="将${esc(p.name)}上移" ${members()[0].i===i?'disabled':''}>↑</button><button class="outline" onclick="moveMember(${i},1)" aria-label="将${esc(p.name)}下移" ${members().slice(-1)[0].i===i?'disabled':''}>↓</button></span></div></div>`).join('')}</div>${archivedMembers()}${sharedGoalSection()}<p class="note">登录家庭账号后，任务、成员、成长与奖励会在各终端同步。角色切换只影响当前设备；尚未提供家长审批和家人独立账号邀请。</p>`}




const avatarChoices=['🧑🏻‍🚀','👩🏻','👨🏻','👧🏻','👦🏻','👵🏻','👴🏻','🧑🏻','🦊','🐱','🐼','🐰','🐻','🐸','🌻','🌟'];
function editMember(i){const p=state.people[i];openDialog(`<h2>${p?'编辑家庭成员':'欢迎新的冒险伙伴'}</h2><form onsubmit="saveMember(event,${p?i:-1})"><label for="personName">昵称</label><input id="personName" name="name" maxlength="20" required value="${esc(p?.name||'')}" placeholder="输入家人的昵称"><label for="personAvatar">头像</label><select id="personAvatar" name="avatar">${avatarChoices.map(a=>`<option ${p?.avatar===a?'selected':''}>${a}</option>`).join('')}</select><label for="personRole">角色称号</label><input id="personRole" name="role" maxlength="30" required value="${esc(p?.role||'新晋冒险家')}"><label for="personDuration">每个番茄钟的分钟数</label><input id="personDuration" name="duration" type="number" min="1" max="120" required value="${p?.duration||25}"><p class="note">${p?'编辑资料会保留已有任务、活力和成长积分。':'新成员从 0 活力、0 成长积分开始，拥有自己的任务清单。'}</p><div class="form-actions"><button type="button" class="outline" onclick="closeDialog()">取消</button><button class="primary">${p?'保存资料':'添加成员'}</button></div></form>`)}
function saveMember(e,i){e.preventDefault();const f=new FormData(e.target),name=String(f.get('name')||'').trim().slice(0,20),role=String(f.get('role')||'').trim().slice(0,30),avatar=f.get('avatar'),duration=Number(f.get('duration'));if(!name||!role||!avatarChoices.includes(avatar)||!Number.isInteger(duration)||duration<1||duration>120)return toast('请填写昵称、角色和 1—120 分钟的专注时长');if(members().some(({p,i:n})=>n!==i&&p.name===name))return toast('这个昵称已被使用，请换一个便于区分的昵称');if(i<0)state.people.push({name,role,avatar,duration,energy:0,xp:0,minutes:0});else if(state.people[i]&&!state.people[i].archived)Object.assign(state.people[i],{name,role,avatar,duration});save();closeDialog();render();toast(i<0?'新的冒险伙伴已加入！':'成员资料已更新')}
function removeMember(i){if(!state.people[i]||state.people[i].archived)return;if(members().length<=1)return toast('家庭中至少需要保留一位成员');const p=state.people[i],count=state.tasks.filter(t=>t.m===i).length;openDialog(`<h2>删除${esc(p.name)}？</h2><p>该成员将从家庭列表、任务分配和共同目标中移除。${count} 项任务、积分和兑换记录会保留，可从“已移除成员”恢复。</p>${state.timer?.m===i?'<p class="note">该成员当前的计时将结束，不发放未完成番茄钟的奖励。</p>':''}<div class="form-actions"><button class="outline" onclick="closeDialog()">取消</button><button class="primary danger" onclick="confirmRemoveMember(${i})">确认删除</button></div>`)}
function confirmRemoveMember(i){if(members().length<=1||!state.people[i]||state.people[i].archived)return;state.people[i].archived=true;if(state.timer?.m===i)state.timer=null;if(state.member===i){state.member=members()[0].i;selected=null}save();closeDialog();render();toast('成员已移除，可随时恢复')}
function archivedMembers(){const people=state.people.map((p,i)=>({p,i})).filter(({p})=>p.archived);return people.length?`<details class="card archived-members"><summary>已移除成员（${people.length}）</summary>${people.map(({p,i})=>`<div class="person"><span class="avatar">${p.avatar}</span><span>${esc(p.name)}</span><button class="outline" onclick="restoreMember(${i})">恢复成员</button></div>`).join('')}</details>`:''}
function restoreMember(i){if(!state.people[i]?.archived)return;state.people[i].archived=false;save();render();toast('成员及原有数据已恢复')}

// Display order uses existing member indexes; task/history ownership never moves.
function memberPosition(i) {
  const order = Array.isArray(state.memberOrder) ? state.memberOrder : [];
  const position = order.indexOf(i);
  return position < 0 ? state.people.length + i : position;
}
function moveMember(i, direction) {
  const ids = members().map(({i}) => i), from = ids.indexOf(i), to = from + direction;
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  state.memberOrder = [...ids, ...state.people.map((_,i) => i).filter(i => !ids.includes(i))];
  save(); render();
}
function switchMember(i) {
  if (!state.people[i] || state.people[i].archived) return;
  state.member = i; selected = null; save(); closeDialog(); render();
}
function taskList() {
  return `<div class="card task-list">${tasks().sort((a,b)=>a.time.localeCompare(b.time)).map(t=>`<div class="task ${t.done?'done':''} ${current()?.id===t.id?'current':''}"><button class="check ${t.done?'done':''}" aria-label="${t.done?'已完成':'完成任务'} ${esc(t.title)}" onclick="complete(${t.id})">${t.done?'✓':''}</button><span class="task-time">${esc(t.time)}</span><div class="task-body"><b>${esc(t.title)}</b>${current()?.id===t.id?`<span class="tag">${state.timer?.id===t.id&&state.timer?.m===state.member&&state.timer.running&&state.timer.phase==='focus'?'专注中':'激活中'}</span>`:''}<p>${t.done?'已完成，做得真棒！':`${t.poms} / ${t.count} 个番茄钟 · ${esc(t.repeat)}`}</p></div><div class="task-controls">${!t.done?`<button class="activate-task ${current()?.id===t.id?'is-active':''}" onclick="activateTask(${t.id})" ${current()?.id===t.id?'disabled':''}>${current()?.id===t.id?'已激活':'激活'}</button>`:''}<span class="task-reward">${t.done?'✓ +20 积分':`<button onclick="edit(${t.id})" aria-label="调整任务">调整 ↗</button>`}</span><button class="danger-link" onclick="deleteTask(${t.id})" aria-label="删除任务 ${esc(t.title)}">删除</button></div></div>`).join('')||'<div class="empty">新的冒险，从添加一个任务开始。</div>'}</div>`;
}
function deleteTask(id) {
  const task = state.tasks.find(t => t.id === id && !t.deleted);
  if (!task) return;
  openDialog(`<h2>删除“${esc(task.title)}”？</h2><p>任务将从清单移除，已获得的活力和成长积分保留。之后可在“计划 → 已删除任务”恢复。</p>${state.timer?.id===id?'<p class="note">删除会结束该任务当前的计时。</p>':''}<div class="form-actions"><button class="outline" onclick="closeDialog()">取消</button><button class="primary danger" onclick="confirmDeleteTask(${id})">确认删除</button></div>`);
}
function confirmDeleteTask(id) {
  const task = state.tasks.find(t => t.id === id && !t.deleted);
  if (!task) return;
  task.deleted = true; forgetTaskTimer(task);
  if (state.timer?.id === id) state.timer = null;
  if (selected === id) selected = null;
  save(); closeDialog(); render(); toast('任务已删除，可在计划页恢复');
}
function restoreTask(id) {
  const task = state.tasks.find(t => t.id === id && t.deleted && t.m === state.member);
  if (!task) return;
  task.deleted = false; save(); render(); toast('任务已恢复');
}
function deletedTasks() {
  const deleted = state.tasks.filter(t => t.m === state.member && t.deleted);
  return deleted.length ? `<details class="card archived-members"><summary>已删除任务（${deleted.length}）</summary>${deleted.map(t=>`<div class="person"><span>${esc(t.title)}</span><button class="outline" onclick="restoreTask(${t.id})">恢复任务</button></div>`).join('')}</details>` : '';
}
function plan() {
  return title('MAKE ROOM FOR WHAT MATTERS','把今天，安排得刚刚好','不用把日程填满，给每一次努力留出位置。','<button class="primary" onclick="edit()">＋ 新增任务</button>') + taskList() + deletedTasks() + '<p class="note">重复任务会在新的一天重新加入清单；工作日任务仅在周一至周五展示。完成任务获得 20 成长积分，每个番茄钟获得 10 活力与 5 成长积分。</p>';
}

function itemId(prefix) { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,10)}`; }
function jsArg(value) { return esc(JSON.stringify(value)); }
function familyGoals() {
  const goals = Array.isArray(state.sharedGoals) ? state.sharedGoals : [{id:'legacy-home-goal',title:'整理我们的家',description:'每人整理一次房间',reward:'周末公园野餐',icon:'🌳',participants:null,done:state.goal}];
  return goals.filter(g => g && !g.archived).map(g => g.id === 'legacy-home-goal' ? {...g,done:state.goal} : g);
}
function ensureGoals() {
  if (!Array.isArray(state.sharedGoals)) state.sharedGoals = JSON.parse(JSON.stringify(familyGoals()));
  return state.sharedGoals;
}
function goalMembers(goal) {
  return members().filter(({i}) => !Array.isArray(goal.participants) || goal.participants.includes(i));
}
function goalProgress(id = 'legacy-home-goal') {
  const goal = familyGoals().find(g => g.id === id);
  return goal ? goalMembers(goal).filter(({i}) => (goal.done || []).includes(i)).length : 0;
}
function sharedGoalMini() {
  const goal = familyGoals()[0];
  if (!goal) return '<div class="card goal-mini"><h2>🌳 家庭共同任务</h2><p>一起定一个小目标吧。</p><button class="link" onclick="go(\'family\')">添加共同任务 →</button></div>';
  const total = goalMembers(goal).length, done = goalProgress(goal.id);
  return `<div class="card goal-mini"><div class="card-head"><h2>${esc(goal.icon||'🌳')} 家庭共同任务</h2><span class="tiny">一起加油</span></div><p>${esc(goal.description)}${goal.reward?`，解锁${esc(goal.reward)}`:''}</p><div class="bar"><i style="width:${total?done/total*100:0}%"></i></div><div class="progressline"><span>${done} / ${total} 位家人已完成</span><button onclick="go('family')">加入冒险 →</button></div></div>`;
}
function sharedGoalSection() {
  return `<div class="section-title"><h2>家庭共同任务</h2><div class="section-actions"><button class="link" onclick="editSharedGoal()">＋ 添加共同任务</button><button class="link" onclick="edit()">＋ 分配任务</button></div></div>${familyGoals().map(goal=>{
    const participants=goalMembers(goal), total=participants.length, done=goalProgress(goal.id), mine=participants.some(({i})=>i===state.member), completed=(goal.done||[]).includes(state.member);
    return `<div class="card goal-mini shared-goal"><div class="card-head"><h2>${esc(goal.icon||'🌳')} ${esc(goal.title)}</h2><button class="link" onclick="editSharedGoal(${jsArg(goal.id)})">编辑共同任务</button></div><h3>${esc(goal.description)}${goal.reward?` → ${esc(goal.reward)}`:''}</h3><p>共同目标由每个人亲自确认，按照自己的节奏参与。</p><div class="bar"><i style="width:${total?done/total*100:0}%"></i></div><p>${done} / ${total} 位成员已完成</p><button class="primary" onclick="joinGoal(${jsArg(goal.id)})" ${!mine||completed?'disabled':''}>${!mine?'你未参与此任务':completed?'✓ 我已完成自己的部分':'我已完成自己的部分'}</button>${total&&done===total?'<p>🎉 共同目标达成！和家人一起安排奖励吧。</p>':''}${!total?'<p class="note">暂无参与成员，请编辑共同任务添加参与者。</p>':''}</div>`;
  }).join('')}`;
}
function editSharedGoal(id) {
  const goal = familyGoals().find(g => g.id === id);
  const all = !Array.isArray(goal?.participants);
  openDialog(`<h2>${goal?'编辑':'添加'}家庭共同任务</h2><form onsubmit="saveSharedGoal(event,${jsArg(id||null)})"><label for="goalTitle">共同任务名称</label><input id="goalTitle" name="title" required maxlength="60" value="${esc(goal?.title||'')}" placeholder="例如：本周一起运动"><label for="goalDescription">每人的任务或目标</label><input id="goalDescription" name="description" required maxlength="160" value="${esc(goal?.description||'')}" placeholder="例如：每人完成三次户外活动"><label for="goalReward">达成后的家庭奖励</label><input id="goalReward" name="reward" maxlength="100" value="${esc(goal?.reward||'')}" placeholder="例如：周末野餐（可不填）"><label for="goalIcon">图标</label><input id="goalIcon" name="icon" maxlength="12" value="${esc(goal?.icon||'🌳')}"><fieldset class="participant-options"><legend>参与成员</legend><label><input type="checkbox" name="allMembers" ${all?'checked':''}>全部成员（包括以后新增的成员）</label>${members().map(({p,i})=>`<label><input type="checkbox" name="participants" value="${i}" ${all||goal?.participants?.includes(i)?'checked':''}>${esc(p.name)}</label>`).join('')}</fieldset><p class="note">选择指定成员时，请取消勾选“全部成员”。编辑任务不会清空已完成的进度。</p><div class="form-actions"><button type="button" class="outline" onclick="closeDialog()">取消</button><button class="primary">保存共同任务</button></div></form>`);
}
function saveSharedGoal(event,id) {
  event.preventDefault();
  const f=new FormData(event.target), title=String(f.get('title')||'').trim(), description=String(f.get('description')||'').trim();
  const participants=f.get('allMembers')?null:[...new Set(f.getAll('participants').map(Number))].filter(i=>state.people[i]&&!state.people[i].archived);
  if (!title || !description || (participants && !participants.length)) return toast('请填写任务目标，并至少选择一位参与成员');
  const goals=ensureGoals(), goal=goals.find(g=>g.id===id);
  if(id&&!goal)return toast('这项共同任务已更新，请重新打开');
  const data={title:title.slice(0,60),description:description.slice(0,160),reward:String(f.get('reward')||'').trim().slice(0,100),icon:String(f.get('icon')||'🌳').trim().slice(0,12)||'🌳',participants};
  if(goal)Object.assign(goal,data);else goals.push({...data,id:itemId('goal'),done:[]});
  save();closeDialog();render();toast('共同任务已保存');
}
function joinGoal(id='legacy-home-goal') {
  const visible=familyGoals().find(g=>g.id===id);
  if(!visible||!goalMembers(visible).some(({i})=>i===state.member))return;
  if((visible.done||[]).includes(state.member))return toast('你的贡献已经记录啦');
  const goal=ensureGoals().find(g=>g.id===id);
  goal.done=[...new Set([...(visible.done||[]),state.member])];
  if(id==='legacy-home-goal')state.goal=[...goal.done];
  save();render();toast('你的那一份努力，让家更美好 ✨');
}

function rewardCatalog(includeDeleted=false) {
  const list=Array.isArray(state.rewardTypes)?state.rewardTypes:rewards.map(([icon,name,cost,minutes],i)=>({id:`reward-${i}`,icon,name,cost,minutes,category:i===3?'家庭活动':'休闲娱乐'}));
  return includeDeleted?list:list.filter(r=>!r.deleted);
}
function ensureRewards() {
  if(!Array.isArray(state.rewardTypes))state.rewardTypes=JSON.parse(JSON.stringify(rewardCatalog(true)));
  return state.rewardTypes;
}
function nextRewardCard() {
  const r=rewardCatalog()[0], energy=person().energy;
  if(!r)return '<div class="card reward-card"><h2>下一份小确幸</h2><div class="gift">🎁</div><p>还没有设置奖励，添加一份喜欢的小确幸吧。</p><button class="outline" onclick="go(\'rewards\')">去添加奖励 ↗</button></div>';
  return `<div class="card reward-card"><div class="card-head"><h2>下一份小确幸</h2><span class="tiny">奖励自己 ✦</span></div><div class="gift">${esc(r.icon)}</div><h3>${esc(r.name)}</h3><p>${energy>=r.cost?'活力已攒够，犒劳一下自己吧':`再完成 ${Math.ceil((r.cost-energy)/10)} 个番茄钟，就能解锁啦`}</p><div class="bar"><i style="width:${r.cost?Math.min(100,energy/r.cost*100):100}%"></i></div><div class="progressline tiny" style="margin-top:8px">已积攒 ${energy} / ${r.cost} 活力</div><button class="outline" onclick="go('rewards')">去奖励中心看看 ↗</button></div>`;
}
function rewardPage() {
  const deleted=rewardCatalog(true).filter(r=>r.deleted);
  return title('A LITTLE JOY, WELL EARNED','努力之后，来点小确幸 🎁',`你有 ${person().energy} 点活力，选一份喜欢的奖励吧。`,'<button class="primary" onclick="editRewardType()">＋ 添加奖励</button>')+`<div class="grid">${rewardCatalog().map(r=>`<div class="card reward-big"><div class="gift">${esc(r.icon)}</div><h2>${esc(r.name)}</h2><p>${r.cost} 活力 · ${esc(r.category||'自定义奖励')}${r.minutes?` · ${r.minutes} 分钟`:''}</p><button class="${person().energy>=r.cost?'primary':'outline'}" onclick="redeem(${jsArg(r.id)})">${person().energy>=r.cost?'兑换奖励':`还差 ${r.cost-person().energy} 活力`}</button><div class="member-actions"><button class="link" onclick="editRewardType(${jsArg(r.id)})">编辑奖励</button><button class="danger-link" onclick="deleteRewardType(${jsArg(r.id)})">删除奖励</button></div></div>`).join('')||'<div class="card empty">还没有奖励，点击“添加奖励”设置一份小确幸。</div>'}</div><p class="note">奖励名称、类型、活力价格和使用时长均可自定义。奖励倒计时不会限制其他应用的使用。</p>${deleted.length?`<details class="card archived-members"><summary>已删除奖励（${deleted.length}）</summary>${deleted.map(r=>`<div class="person"><span>${esc(r.icon)} ${esc(r.name)}</span><button class="outline" onclick="restoreRewardType(${jsArg(r.id)})">恢复奖励</button></div>`).join('')}</details>`:''}<div class="section-title"><h2>我的兑换记录</h2></div><div class="card history">${state.history.filter(r=>r.m===state.member).map(r=>`<div>${esc(r.name)} · ${r.cost} 活力 <span class="tiny">${esc(r.date)}</span> ${r.end>Date.now()?'<b id="rewardClock">使用中</b>':'已兑换'}</div>`).join('')||'还没有兑换记录，下一份快乐正在路上。'}</div>`;
}
function editRewardType(id) {
  const r=rewardCatalog().find(r=>r.id===id);
  openDialog(`<h2>${r?'编辑':'添加'}奖励</h2><form onsubmit="saveRewardType(event,${jsArg(id||null)})"><label for="rewardName">奖励名称</label><input id="rewardName" name="name" required maxlength="60" value="${esc(r?.name||'')}" placeholder="例如：选择晚餐菜单"><label for="rewardCategory">奖励类型</label><input id="rewardCategory" name="category" required maxlength="30" value="${esc(r?.category||'自定义奖励')}" placeholder="例如：游戏、阅读、家庭活动"><label for="rewardIcon">图标</label><input id="rewardIcon" name="icon" maxlength="12" value="${esc(r?.icon||'🎁')}"><label for="rewardCost">兑换所需活力</label><input id="rewardCost" name="cost" type="number" min="0" max="100000" required value="${r?.cost??30}"><label for="rewardMinutes">使用时长（分钟，0 表示不计时）</label><input id="rewardMinutes" name="minutes" type="number" min="0" max="1440" required value="${r?.minutes??0}"><p class="note">编辑或删除奖励不会改动之前的兑换记录。</p><div class="form-actions"><button type="button" class="outline" onclick="closeDialog()">取消</button><button class="primary">保存奖励</button></div></form>`);
}
function saveRewardType(event,id) {
  event.preventDefault();const f=new FormData(event.target), name=String(f.get('name')||'').trim(), category=String(f.get('category')||'').trim(), cost=Number(f.get('cost')), minutes=Number(f.get('minutes'));
  if(!name||!category||!Number.isInteger(cost)||cost<0||cost>100000||!Number.isInteger(minutes)||minutes<0||minutes>1440)return toast('请填写奖励名称、类型及有效的活力和时长');
  const list=ensureRewards(), reward=list.find(r=>r.id===id);
  if(id&&(!reward||reward.deleted))return toast('这项奖励已更新，请重新打开');
  const data={name:name.slice(0,60),category:category.slice(0,30),icon:String(f.get('icon')||'🎁').trim().slice(0,12)||'🎁',cost,minutes};
  if(reward)Object.assign(reward,data);else list.push({...data,id:itemId('reward')});
  save();closeDialog();render();toast('奖励已保存');
}
function deleteRewardType(id) {
  const r=rewardCatalog().find(r=>r.id===id);if(!r)return;
  openDialog(`<h2>删除“${esc(r.name)}”？</h2><p>此奖励将从兑换列表移除，已有兑换记录和倒计时保留。之后也可恢复。</p><div class="form-actions"><button class="outline" onclick="closeDialog()">取消</button><button class="primary danger" onclick="confirmDeleteRewardType(${jsArg(id)})">确认删除</button></div>`);
}
function confirmDeleteRewardType(id) {
  const r=ensureRewards().find(r=>r.id===id);if(!r)return;
  r.deleted=true;save();closeDialog();render();toast('奖励已删除，兑换记录保留');
}
function restoreRewardType(id) {
  const r=ensureRewards().find(r=>r.id===id);if(!r)return;
  r.deleted=false;save();render();toast('奖励已恢复');
}
function rewardById(id) { return rewardCatalog().find(r=>r.id===(typeof id==='number'?`reward-${id}`:id)); }
function redeem(id) {
  const r=rewardById(id);if(!r)return;
  if(person().energy<r.cost)return toast('再积攒一点活力，就能解锁啦');
  openDialog(`<h2>${esc(r.icon)} 兑换${esc(r.name)}</h2><p>将使用 ${r.cost} 点活力，剩余 ${person().energy-r.cost} 点。${r.minutes?'确认后开始奖励倒计时。':'和家人约好一起享受吧。'}</p><div class="form-actions"><button class="outline" onclick="closeDialog()">再想想</button><button class="primary" onclick="confirmReward(${jsArg(r.id)})">确认兑换</button></div>`);
}
function confirmReward(id) {
  const r=rewardById(id);if(!r||person().energy<r.cost)return;
  person().energy-=r.cost;
  state.history.unshift({m:state.member,rewardId:r.id,name:r.name,cost:r.cost,date:new Date().toLocaleString('zh-CN'),end:Date.now()+r.minutes*60000});
  save();closeDialog();render();toast('兑换成功，享受你的休息时光！');
}

$('#member').onclick=()=>openDialog(`<h2>谁要开始新的冒险？</h2>${members().map(({p,i})=>`<button class="member-option" onclick="switchMember(${i})"><span class="avatar">${p.avatar}</span>${esc(p.name)} <span class="tiny">${esc(p.role)}</span></button>`).join('')}`);

function taskTimerKey(m,id) { return `${m}:${id}`; }
function eligibleTask(id) { return state.tasks.find(t=>t.id===id&&t.m===state.member&&!t.done&&!t.deleted); }
function activeTask() {
  const timerTask=state.timer?.m===state.member?eligibleTask(state.timer.id):null;
  return timerTask||eligibleTask(state.activeTaskByMember?.[state.member])||eligibleTask(selected)||tasks().find(t=>!t.done);
}
function parkTaskTimer(timer) {
  if(!timer)return;
  state.pausedTaskTimers ||= {};
  const parked={...timer,running:false,remaining:timer.running?Math.max(0,Math.ceil((timer.end-Date.now())/1000)):timer.remaining};
  delete parked.end;
  state.pausedTaskTimers[taskTimerKey(timer.m,timer.id)]=parked;
}
function takeTaskTimer(task) {
  const key=taskTimerKey(task.m,task.id), parked=state.pausedTaskTimers?.[key];
  if(parked&&parked.m===task.m&&parked.id===task.id){delete state.pausedTaskTimers[key];return {...parked,running:false}}
  return null;
}
function activateTask(id) {
  const task=eligibleTask(id);if(!task)return;
  if(state.timer?.running&&Date.now()>=state.timer.end)tick();
  if(state.timer?.m===state.member&&state.timer.id!==id){parkTaskTimer(state.timer);state.timer=null}
  state.activeTaskByMember ||= {};
  state.activeTaskByMember[state.member]=id;selected=id;
  if(!state.timer)state.timer=takeTaskTimer(task);
  save();render();toast(`已激活：${task.title}，现在就可以开始专注`);
}
function selectedTaskTimer() {
  const task=current();if(!task)return null;
  if(state.timer?.m===state.member&&state.timer.id===task.id)return state.timer;
  return state.pausedTaskTimers?.[taskTimerKey(state.member,task.id)]||null;
}
function forgetTaskTimer(task) {
  if(!task)return;
  if(state.pausedTaskTimers)delete state.pausedTaskTimers[taskTimerKey(task.m,task.id)];
  if(state.activeTaskByMember?.[task.m]===task.id)delete state.activeTaskByMember[task.m];
}
function toggleTimer() {
  const task=current();if(!task)return;
  let timer=state.timer;
  if(timer?.m!==undefined&&timer.m!==state.member){
    if(timer.running)return toast('另一位家人正在专注，请先等候或由本人暂停');
    parkTaskTimer(timer);state.timer=null;timer=null;
  }
  if(timer&&timer.id!==task.id){parkTaskTimer(timer);state.timer=null;timer=null}
  if(!timer){timer=takeTaskTimer(task)||{id:task.id,m:state.member,total:person().duration*60,remaining:person().duration*60,running:false,phase:'focus'};state.timer=timer}
  if(timer.running){timer.remaining=Math.max(0,Math.ceil((timer.end-Date.now())/1000));timer.running=false}
  else{timer.end=Date.now()+timer.remaining*1000;timer.running=true}
  state.activeTaskByMember ||= {};state.activeTaskByMember[state.member]=task.id;
  save();render();
}
function updateClock() {
  if(!$('#timer'))return;
  const timer=selectedTaskTimer();
  const seconds=timer?(timer.running?Math.max(0,Math.ceil((timer.end-Date.now())/1000)):timer.remaining):person().duration*60;
  $('#timer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  $('#startBtn').textContent=timer?(timer.running?'Ⅱ 暂停一下':timer.phase==='break'?'▶ 开始休息':'▶ 继续专注'):'▶ 开始专注';
}

if(pages.some(p=>p[0]===location.hash.slice(1)))page=location.hash.slice(1);window.addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(pages.some(x=>x[0]===p)){page=p;render()}});render();tick();
