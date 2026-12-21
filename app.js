'use strict';
const KEY='project-aegis.web.v1';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const dateFrom=k=>new Date(k+'T12:00:00');
const addDay=(k,n)=>{const d=dateFrom(k);d.setDate(d.getDate()+n);return dateKey(d)};
const plans=[
{title:'Rest & reflection',time:'Recovery day',items:[['Rest','No required workout'],['Gentle mobility','Optional'],['Weekly reflection','Prepare for Monday']]},
{title:'Full-body strength',time:'40–50 min',items:[['Warm-up','5–8 min'],['Wall handstand / pike hold','3 × 15–30 sec'],['Pull-ups','3 × 5–8'],['Dips','3 × 6–10'],['Assisted pistol squats','3 × 5–8 per leg'],['Spider-Man push-ups','2 × 8–12 total'],['Hollow hold','2 × 20 sec']]},
{title:'PT + MMA technique',time:'Up to 60 min gym access',items:[['Assigned PT','First priority'],['Shadowboxing and footwork','5 min'],['Technical bag rounds','3–4 × 3 min; 1 min rest, optional'],['Mobility','5 min']]},
{title:'Active recovery',time:'20–30 min',items:[['Easy walk','10 min'],['Shadowboxing / footwork','3 × 2 min, easy'],['Hip, ankle and shoulder mobility','8–10 min'],['Solo grappling movement','Optional']]},
{title:'Strength + power',time:'35–45 min',items:[['Warm-up','5 min'],['Low box jumps','Optional 2 × 3'],['Pull-ups / rows','3 × 5–8'],['Dips / push-ups','2 × 6–10'],['Split squats','3 × 8 per leg'],['Single-leg glute bridges','2 × 10 per leg'],['Side plank','2 × 20–30 sec per side']]},
{title:'PT + MMA conditioning',time:'Up to 60 min gym access',items:[['Assigned PT','First priority'],['Shadowboxing','5 min'],['Heavy-bag rounds','3–4 × 3 min; 1 min rest, optional'],['Cooldown','5 min']]},
{title:'Endurance',time:'20–35 min',items:[['Easy warm-up','5 min'],['Easy run OR Cindy','20–30 min conversational run or 10 min Cindy; not both'],['Cooldown','Easy mobility']]}
];
const initial=()=>({version:1,habits:[],days:{},timer:{mode:'focus',duration:25*60,remaining:25*60,end:null},focusLog:[]});
let storageError=false,state;
try{const raw=localStorage.getItem(KEY);state=raw?validate(JSON.parse(raw)):initial()}catch(e){state=initial();storageError=true}
let page='today',selected=dateKey(),installPrompt=null,toastTimeout;
function validate(v){
 if(!v||v.version!==1||!Array.isArray(v.habits)||!v.days||typeof v.days!=='object'||Array.isArray(v.days))throw Error('Unsupported backup');
 const safe=initial(),s=(x,n=120)=>typeof x==='string'?x.slice(0,n):'',validId=x=>typeof x==='string'&&/^[a-zA-Z0-9-]{1,100}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
 const idList=a=>Array.isArray(a)?[...new Set(a.filter(validId))].slice(0,500):[];
 const items=(a,schedule=false)=>Array.isArray(a)?a.filter(q=>q&&validId(q.id)&&typeof q.title==='string').slice(0,200).map(q=>({id:q.id,title:s(q.title),done:q.done===true,...(schedule?{start:/^\d{2}:\d{2}$/.test(q.start)?q.start:'09:00',end:/^\d{2}:\d{2}$/.test(q.end)?q.end:'10:00'}:{})})):[];
 safe.habits=items(v.habits).map(({id,title})=>({id,title}));
 for(const [k,d] of Object.entries(v.days).slice(0,4000)){if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!d||typeof d!=='object')continue;
 const logs={};for(const [key,val] of Object.entries(d.logs||{})){if(/^\d{1,2}$/.test(key))logs[key]=s(val,100)}
 safe.days[k]={habits:idList(d.habits),tasks:items(d.tasks),schedule:items(d.schedule,true),workout:Array.isArray(d.workout)?d.workout.filter(n=>Number.isInteger(n)&&n>=0&&n<30):[],logs,effort:Math.min(10,Math.max(0,Number(d.effort)||0))};
 }
 if(v.timer&&['focus','break','round'].includes(v.timer.mode)){const t=v.timer;const duration=Math.round(Math.max(1,Math.min(7200,Number(t.duration)||1500)));safe.timer={mode:t.mode,duration,remaining:Math.round(Math.max(0,Math.min(duration,Number(t.remaining)||0))),end:Number.isFinite(t.end)?t.end:null}}
 safe.focusLog=Array.isArray(v.focusLog)?v.focusLog.filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(x.seconds)&&x.seconds>=0&&x.seconds<=7200).slice(-5000).map(x=>({date:x.date,seconds:x.seconds})):[];
 return safe
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch(e){storageError=true;toast('Storage unavailable. Export a backup before closing.');return false}}
function day(k=selected){return state.days[k]??(state.days[k]={habits:[],tasks:[],schedule:[],workout:[],logs:{},effort:0})}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.classList.remove('show'),3500)}
function check(id,text,checked,action){return '<label class="check '+(checked?'done':'')+'"><input type="checkbox" data-check="'+action+'" data-id="'+esc(id)+'" '+(checked?'checked':'')+'><span>'+esc(text)+'</span></label>'}
function button(text,action,id='',klass='quiet'){return '<button type="button" class="'+klass+'" data-action="'+action+'" data-id="'+esc(id)+'">'+esc(text)+'</button>'}
function dateNav(){return '<div class="row">'+button('‹','prev')+'<label class="field"><span>Selected day</span><input aria-label="Select day" id="pick-date" type="date" value="'+selected+'"></label>'+button('›','next')+'</div>'}
function header(title,desc){return '<h1>'+title+'</h1><p>'+desc+'</p>'}
function panel(h,body){return '<section class="panel"><h2>'+h+'</h2>'+body+'</section>'}
function progress(done,total){return '<div class="bar"><progress value="'+done+'" max="'+Math.max(total,1)+'"></progress></div>'}
function todayView(){const d=day();const habitDone=state.habits.filter(h=>d.habits.includes(h.id)).length;const done=habitDone+d.tasks.filter(t=>t.done).length;const total=state.habits.length+d.tasks.length;let week='';
 for(let i=6;i>=0;i--){const k=addDay(selected,-i),r=state.days[k],n=r?r.habits.length+r.tasks.filter(t=>t.done).length:0;week+='<div class="day '+(i===0?'active':'')+'">'+dateFrom(k).toLocaleDateString(undefined,{weekday:'short'})+'<b>'+n+'</b></div>'}
 return header('Command center','Daily habits, objectives and consistency.')+dateNav()+'<section class="panel hero"><div class="eyebrow">Daily progress</div><div class="row"><div class="big">'+(total?Math.round(done/total*100):0)+'%</div><span class="tag">'+done+' / '+total+' complete</span></div>'+progress(done,total)+'<p>'+ (total?'Finish today at your own pace.':'Add your first habit or daily objective.')+'</p><div class="week">'+week+'</div></section>'+
 panel('Daily habits',state.habits.map(h=>'<div class="row line">'+check(h.id,h.title,d.habits.includes(h.id),'habit')+button('Remove','delete-habit',h.id,'delete')+'</div>').join('')+'<form id="habit-form" class="inline"><input name="title" required maxlength="100" placeholder="New habit" aria-label="New habit"><button class="primary">Add</button></form>')+
 panel('Daily objectives',d.tasks.map(t=>'<div class="row line">'+check(t.id,t.title,t.done,'task')+button('Remove','delete-task',t.id,'delete')+'</div>').join('')+'<form id="task-form" class="inline"><input name="title" required maxlength="100" placeholder="New objective" aria-label="New objective"><button class="primary">Add</button></form>')+
 panel('Physical training','<h3>'+plans[dateFrom(selected).getDay()].title+'</h3><p>'+plans[dateFrom(selected).getDay()].time+'</p>'+button('Open workout','goto','training','primary'));
}
function scheduleView(){const d=day();return header('Chronos','Plan time blocks and mark them complete.')+dateNav()+panel('Time blocks',d.schedule.slice().sort((a,b)=>a.start.localeCompare(b.start)).map(t=>'<div class="row line"><div><div class="small">'+esc(t.start)+' – '+esc(t.end)+'</div>'+check(t.id,t.title,t.done,'block')+'</div>'+button('Remove','delete-block',t.id,'delete')+'</div>').join('')+'<form id="block-form" class="stack"><label class="field">Activity<input name="title" maxlength="100" required placeholder="Study, training, rest…"></label><div class="two"><label class="field">Start<input type="time" name="start" required value="09:00"></label><label class="field">End<input type="time" name="end" required value="10:00"></label></div><button class="primary">Add time block</button></form>')}
function trainingView(){const d=day(),p=plans[dateFrom(selected).getDay()],dow=dateFrom(selected).getDay();return header('Physical training','Calisthenics · MMA · PFA')+dateNav()+'<section class="panel hero"><div class="eyebrow">'+dateFrom(selected).toLocaleDateString(undefined,{weekday:'long'})+'</div><h1>'+p.title+'</h1><p>'+p.time+'</p>'+progress(d.workout.length,p.items.length)+'<div class="small">'+d.workout.length+' / '+p.items.length+' checked</div></section>'+((dow===2||dow===5)?'<p class="warning">PT first. Shorten or skip optional bag work if PT was hard, you are tired or your gym time runs out.</p>':'')+panel('Session',p.items.map((x,i)=>'<div class="exercise">'+check(i,x[0],d.workout.includes(i),'workout')+'<div class="small">'+x[1]+'</div><label class="field">Actual reps / time (optional)<input type="text" maxlength="100" data-log="'+i+'" value="'+esc(d.logs[i]||'')+'" placeholder="e.g. 5 / 5 / 4"></label></div>').join('')+'<label class="field">Session effort<select id="effort"><option value="0">Not rated</option>'+Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'" '+(d.effort===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label>')+(dow===6?panel('Cindy circuit','<p>5 pull-ups or rows · 10 push-ups or incline push-ups · 15 squats. Repeat for up to 10 minutes with good form. Choose this instead of the run.</p>'):'')+panel('Recovery','<p>Recovery days count. Keep 2–3 reps in reserve on strength days. Stop for sharp pain, dizziness or unusual symptoms. Progress gradually.</p>');
}
function focusView(){const t=state.timer;const mins=state.focusLog.filter(x=>x.date===dateKey()).reduce((a,b)=>a+b.seconds,0)/60;return header('Focus','Start one session at a time.')+panel('Session timer','<div class="actions">'+button('25m focus','preset','focus')+button('5m break','preset','break')+button('3m round','preset','round')+'</div><div id="timer" class="timer" aria-live="off">--:--</div><div class="actions">'+button(t.end?'Pause':t.remaining===0?'Restart':'Start','timer-toggle','','primary')+button('Reset','timer-reset')+'</div><p>Timer uses actual elapsed time. Keep the app open if you need to see the finish; background alarms are not guaranteed.</p>')+panel('Today','<div class="big">'+Math.round(mins)+' min</div><p>Completed focus time</p>')}
function moreView(){return header('Settings & data','Personal edition · Web alpha 0.1.0')+panel('Install AEGIS','<p>On Android Chrome, open the browser menu and choose Install app or Add to Home screen. Offline use is available once the app shell is cached.</p>'+button('Install app','install','','primary'))+panel('Privacy','<p>Records stay in this browser’s local storage. No accounts, analytics or server syncing. Storage is not encrypted by the app and can be cleared; other apps on the same web origin may share access. Do not store journals, passwords or sensitive information in this beta.</p>')+panel('Backups','<p>Export your records regularly. Backup files are readable JSON, not encrypted. Keep them private.</p><div class="actions">'+button('Export JSON','export','','primary')+'</div><label class="field">Import backup (replaces current records)<input type="file" id="import" accept=".json,application/json"></label>'+button('Erase all local records','erase','','danger'))+panel('About','<p>Native Android version, encrypted storage, widgets and legacy artwork are planned. Public source code does not contain your tracking records.</p>') }
function render(){const main=$('#main');main.innerHTML=(storageError?'<p class="warning">Local storage may be unavailable or unreadable. Export a backup if you have records.</p>':'')+({today:todayView,schedule:scheduleView,training:trainingView,focus:focusView,more:moreView}[page]());document.querySelectorAll('#nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);b.setAttribute('aria-current',b.dataset.page===page?'page':'false')});tick()}
function go(p){page=p;render();window.scrollTo(0,0)}
function tick(){const now=new Date();$('#clock').textContent=now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});$('#date').textContent=now.toLocaleDateString([], {weekday:'short',month:'short',day:'numeric'});const t=state.timer;if(t.end){t.remaining=Math.max(0,Math.ceil((t.end-Date.now())/1000));if(t.remaining===0){t.end=null;if(t.mode==='focus')state.focusLog.push({date:dateKey(),seconds:t.duration});save();toast('Session complete');if(page==='focus')render()}}
const el=$('#timer');if(el)el.textContent=String(Math.floor(t.remaining/60)).padStart(2,'0')+':'+String(t.remaining%60).padStart(2,'0')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.page)return go(b.dataset.page);let a=b.dataset.action,id=b.dataset.id,d=day();if(!a)return;
 if(a==='goto')return go(id);
 if(a==='prev'||a==='next')selected=addDay(selected,a==='prev'?-1:1);
 if(a==='delete-habit'){if(!confirm('Remove this habit from the current list? Past completion history is retained.'))return;state.habits=state.habits.filter(h=>h.id!==id)}
 if(a==='delete-task')d.tasks=d.tasks.filter(t=>t.id!==id);
 if(a==='delete-block')d.schedule=d.schedule.filter(t=>t.id!==id);
 if(a==='preset'){if(state.timer.end&&!confirm('Reset the running timer?'))return;const duration={focus:1500,break:300,round:180}[id];state.timer={mode:id,duration,remaining:duration,end:null}}
 if(a==='timer-toggle'){const t=state.timer;if(t.end){t.remaining=Math.max(0,Math.ceil((t.end-Date.now())/1000));t.end=null}else{if(!t.remaining)t.remaining=t.duration;t.end=Date.now()+t.remaining*1000}}
 if(a==='timer-reset'){state.timer.end=null;state.timer.remaining=state.timer.duration}
 if(a==='install'){if(installPrompt){installPrompt.prompt();installPrompt=null}else toast('Open Chrome menu → Install app or Add to Home screen.');return}
 if(a==='export'){const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='aegis-backup-'+dateKey()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup exported');return}
 if(a==='erase'){if(!confirm('Erase ALL local AEGIS data? Export a backup first.'))return;state=initial();selected=dateKey()}
 save();render()
});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,fd=new FormData(f),title=String(fd.get('title')||'').trim();if(!title)return;const item={id:uid(),title,done:false};const d=day();
 if(f.id==='habit-form')state.habits.push({id:item.id,title});
 if(f.id==='task-form')d.tasks.push(item);
 if(f.id==='block-form'){const start=String(fd.get('start')),end=String(fd.get('end'));if(end<=start)return toast('End time must be after start on the same day.');d.schedule.push({...item,start,end})}save();render()});
document.addEventListener('change',async e=>{const el=e.target,d=day(),id=el.dataset.id,a=el.dataset.check;if(a==='habit'){d.habits=el.checked?[...new Set([...d.habits,id])]:d.habits.filter(v=>v!==id)}else if(a==='task'||a==='block'){const t=(a==='task'?d.tasks:d.schedule).find(x=>x.id===id);if(t)t.done=el.checked}else if(a==='workout'){const n=Number(id);d.workout=el.checked?[...new Set([...d.workout,n])]:d.workout.filter(v=>v!==n)}else if(el.id==='pick-date'){if(el.value)selected=el.value;return render()}else if(el.id==='effort'){d.effort=Number(el.value)}else if(el.id==='import'){const file=el.files[0];if(!file)return;if(file.size>5*1024*1024)return toast('Backup too large');try{const imported=validate(JSON.parse(await file.text()));if(confirm('Replace ALL current records with this backup?')){state=imported;save();render();toast('Backup imported')}}catch(err){toast('Invalid or unsupported backup file')}return}else if(el.dataset.log!==undefined){d.logs[el.dataset.log]=el.value.slice(0,100);save();return}else return;save();render()});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset.log!==undefined){day().logs[el.dataset.log]=el.value.slice(0,100);save()}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{state=validate(JSON.parse(e.newValue));render()}catch(_){}}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();setInterval(tick,1000);
