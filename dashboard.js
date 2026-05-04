/* ═══════════════════ VAHOB — LIVE APM DASHBOARD ═══════════════════ */
'use strict';
Chart.defaults.color='#94a3b8';Chart.defaults.font.family='Inter,sans-serif';Chart.defaults.font.size=11;
const C={green:'#10b981',blue:'#3b82f6',red:'#ef4444',orange:'#f97316',cyan:'#06b6d4',purple:'#7c3aed',c1:'#00e5ff',c2:'#6c2bd9',accent:'#f59e0b',grid:'rgba(255,255,255,0.04)'};
const rand=(a,b)=>+(Math.random()*(b-a)+a).toFixed(2);
const randI=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);
const el=id=>document.getElementById(id);
const now=()=>new Date().toLocaleTimeString();
const TICKS=60;
function makeLabels(n){const o=[];for(let i=n;i>=0;i--)o.push(`-${i}s`);return o}
function initArr(n,a,b){return Array.from({length:n},()=>rand(a,b))}
const gridOpts={color:C.grid,borderColor:'transparent'};
const baseOpts={responsive:true,maintainAspectRatio:true,animation:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:false},tooltip:{backgroundColor:'#0a1628',borderColor:'#1e293b',borderWidth:1}},scales:{x:{grid:gridOpts,ticks:{maxTicksLimit:8,color:'#475569'}},y:{grid:gridOpts,ticks:{color:'#475569'},beginAtZero:false}}};
function areaGrad(ctx,c){const g=ctx.createLinearGradient(0,0,0,200);g.addColorStop(0,c+'55');g.addColorStop(1,c+'00');return g}
let incidentMode=false,currentEnv='prod';
const state={rt:{p50:initArr(TICKS,100,180),p95:initArr(TICKS,180,300),p99:initArr(TICKS,300,500)},err:{e:initArr(TICKS,0.3,1.2),w:initArr(TICKS,1,3)},thr:{r:initArr(TICKS,4000,5500),b:Array(TICKS).fill(4800)},infra:{c:initArr(TICKS,25,45),m:initArr(TICKS,55,70),d:initArr(TICKS,30,55)},gauges:[62,45,78,91,18],sp:[initArr(20,99,100),initArr(20,110,160),initArr(20,0.3,1.2),initArr(20,0,5),initArr(20,3500,5500),initArr(20,25,45)],mtta:[72,65,58,52,48,45,43,41,40,38],coverage:[55,60,63,67,70,72,74,76,78,80],alertCount:0};
const labels=makeLabels(TICKS);
const qLabels=['Q1\'22','Q2\'22','Q3\'22','Q4\'22','Q1\'23','Q2\'23','Q3\'23','Q4\'23','Q1\'24','Q2\'24'];

/* RT Chart */
const rtCtx=el('rtChart').getContext('2d');
const rtChart=new Chart(rtCtx,{type:'line',data:{labels,datasets:[{label:'P50',data:[...state.rt.p50],borderColor:C.green,borderWidth:2,pointRadius:0,fill:true,backgroundColor:areaGrad(rtCtx,C.green),tension:.4},{label:'P95',data:[...state.rt.p95],borderColor:C.blue,borderWidth:2,pointRadius:0,fill:false,tension:.4},{label:'P99',data:[...state.rt.p99],borderColor:C.red,borderWidth:2,pointRadius:0,fill:false,tension:.4}]},options:{...baseOpts,scales:{...baseOpts.scales,y:{...baseOpts.scales.y,title:{display:true,text:'ms',color:'#475569'}}}}});
/* Err Chart */
const errCtx=el('errChart').getContext('2d');
const errChart=new Chart(errCtx,{type:'line',data:{labels,datasets:[{label:'Errors',data:[...state.err.e],borderColor:C.red,borderWidth:2,pointRadius:0,fill:true,backgroundColor:areaGrad(errCtx,C.red),tension:.4},{label:'Warnings',data:[...state.err.w],borderColor:C.orange,borderWidth:2,pointRadius:0,fill:true,backgroundColor:areaGrad(errCtx,C.orange),tension:.4}]},options:{...baseOpts,scales:{...baseOpts.scales,y:{...baseOpts.scales.y,beginAtZero:true}}}});
/* Thr Chart */
const thrCtx=el('thrChart').getContext('2d');
const thrChart=new Chart(thrCtx,{type:'line',data:{labels,datasets:[{label:'Requests',data:[...state.thr.r],borderColor:C.cyan,borderWidth:2,pointRadius:0,fill:true,backgroundColor:areaGrad(thrCtx,C.cyan),tension:.4},{label:'Baseline',data:[...state.thr.b],borderColor:C.purple,borderWidth:1.5,borderDash:[6,4],pointRadius:0,fill:false,tension:0}]},options:baseOpts});
/* Infra Chart */
const infraCtx=el('infraChart').getContext('2d');
const infraChart=new Chart(infraCtx,{type:'line',data:{labels,datasets:[{label:'CPU',data:[...state.infra.c],borderColor:C.green,borderWidth:2,pointRadius:0,fill:false,tension:.4},{label:'Memory',data:[...state.infra.m],borderColor:C.blue,borderWidth:2,pointRadius:0,fill:false,tension:.4},{label:'Disk',data:[...state.infra.d],borderColor:C.orange,borderWidth:2,pointRadius:0,fill:false,tension:.4}]},options:{...baseOpts,scales:{...baseOpts.scales,y:{...baseOpts.scales.y,max:100}}}});
/* MTTA Chart */
const mttaCtx=el('mttaChart').getContext('2d');
const mttaChart=new Chart(mttaCtx,{type:'line',data:{labels:qLabels,datasets:[{label:'MTTA(min)',data:state.mtta,borderColor:C.c1,borderWidth:3,pointRadius:5,pointBackgroundColor:C.c1,fill:true,backgroundColor:areaGrad(mttaCtx,C.c1),tension:.4}]},options:baseOpts});
/* Coverage Chart */
const covCtx=el('coverageChart').getContext('2d');
const covChart=new Chart(covCtx,{type:'bar',data:{labels:qLabels,datasets:[{label:'Coverage%',data:state.coverage,backgroundColor:state.coverage.map(v=>v>=70?C.green+'bb':v>=60?C.accent+'bb':C.red+'bb'),borderRadius:6,borderSkipped:false}]},options:{...baseOpts,scales:{...baseOpts.scales,y:{...baseOpts.scales.y,beginAtZero:true,max:100}}}});
/* Donut Chart */
const donutCtx=el('donutChart').getContext('2d');
const donutChart=new Chart(donutCtx,{type:'doughnut',data:{labels:['Performance','Availability','Errors','Network','Testing'],datasets:[{data:[30,25,20,15,10],backgroundColor:[C.c1+'cc',C.blue+'cc',C.red+'cc',C.orange+'cc',C.purple+'cc'],borderColor:'#0a1628',borderWidth:3,hoverOffset:8}]},options:{responsive:true,maintainAspectRatio:true,plugins:{legend:{position:'right',labels:{color:'#94a3b8',padding:12,usePointStyle:true}},tooltip:{backgroundColor:'#0a1628',borderColor:'#1e293b',borderWidth:1}},cutout:'65%'}});
/* Sparklines */
function makeSparkline(id,data,color){const ctx=document.getElementById(id).getContext('2d');return new Chart(ctx,{type:'line',data:{labels:data.map((_,i)=>i),datasets:[{data,borderColor:color,borderWidth:1.5,pointRadius:0,tension:.4,fill:false}]},options:{responsive:false,animation:false,plugins:{legend:{display:false},tooltip:{enabled:false}},scales:{x:{display:false},y:{display:false}}}})}
const sparklines=[makeSparkline('sp1',state.sp[0],C.green),makeSparkline('sp2',state.sp[1],C.c1),makeSparkline('sp3',state.sp[2],C.red),makeSparkline('sp4',state.sp[3],C.accent),makeSparkline('sp5',state.sp[4],C.cyan),makeSparkline('sp6',state.sp[5],C.blue)];
/* Gauges */
const gaugeIds=['g1','g2','g3','g4','g5'],gaugeValIds=['gv1','gv2','gv3','gv4','gv5'];
const gaugeCharts=gaugeIds.map((id,i)=>{const v=state.gauges[i],col=v>85?C.red:v>65?C.accent:C.green;return new Chart(document.getElementById(id).getContext('2d'),{type:'doughnut',data:{datasets:[{data:[v,100-v],backgroundColor:[col,'#1e293b'],borderWidth:0,borderRadius:4}]},options:{responsive:false,animation:{duration:600},plugins:{legend:{display:false},tooltip:{enabled:false}},cutout:'72%',rotation:-90,circumference:180}})});
function updateGauge(i,val){const col=val>85?C.red:val>65?C.accent:C.green;gaugeCharts[i].data.datasets[0].data=[val,100-val];gaugeCharts[i].data.datasets[0].backgroundColor[0]=col;gaugeCharts[i].update('none');el(gaugeValIds[i]).textContent=val+(i===4?'ms':'%')}
/* App map */
const apps=[{name:'Web Layer',icon:'🌐',status:'healthy'},{name:'API Gateway',icon:'🔌',status:'healthy'},{name:'Auth Svc',icon:'🔐',status:'healthy'},{name:'AppDynamics',icon:'📊',status:'warning'},{name:'DB Primary',icon:'🗄',status:'healthy'},{name:'Cache',icon:'⚡',status:'healthy'},{name:'PagerDuty',icon:'🚨',status:'healthy'},{name:'Grafana',icon:'📈',status:'healthy'},{name:'CDN',icon:'🌍',status:'warning'}];
function renderAppMap(){el('appNodes').innerHTML=apps.map(a=>`<div class="app-node ${a.status}" title="${a.name}"><span class="nd-ico">${a.icon}</span>${a.name}</div>`).join('')}
renderAppMap();
/* Alerts */
const alertMsgs={critical:['JVM Heap exceeded 90% on node-04','P99 response time > 1500ms on /api/monitor','DB connection pool exhausted (95/100)','CPU spike 98% on App Server 2','AppDynamics agent disconnected on host-08'],warning:['Memory elevated: 84% on pod-web-01','Error rate > 2.5% on /api/alerts','Thread pool at 88%','Disk I/O latency 140ms – above baseline','Cache hit rate dropped to 71%'],info:['AppDynamics agent reconnected on host-08','New deployment detected: v3.1.0 → v3.1.1','Scheduled KT session reminder in 1hr','PagerDuty escalation resolved','Alert threshold tuning completed']};
function addAlert(sev){const feed=el('alertFeed'),msgs=alertMsgs[sev],msg=msgs[randI(0,msgs.length-1)],div=document.createElement('div');div.className=`alert-item ${sev}`;div.innerHTML=`<span class="al-time">${now()}</span><span class="al-msg">${msg}</span><span class="al-sev">${sev.toUpperCase()}</span>`;feed.prepend(div);while(feed.children.length>30)feed.removeChild(feed.lastChild);state.alertCount++;el('alert-val').textContent=state.alertCount;if(state.alertCount>5){el('alert-trend').textContent='🔴 Critical';el('alert-trend').className='kpi-trend bad'}}
addAlert('info');addAlert('warning');addAlert('info');
function shiftPush(arr,val){arr.shift();arr.push(val)}
function updateKPIs(){const m=incidentMode?3.5:1;const rt=rand(100*m,180*m);el('rt-val').textContent=Math.round(rt)+'ms';el('rt-trend').textContent=rt>200?'↑ Elevated':'↓ -'+randI(2,12)+'ms';el('rt-trend').className=rt>200?'kpi-trend warn':'kpi-trend good';const err=rand(0.3*m,1.2*m);el('err-val').textContent=err.toFixed(1)+'%';el('err-trend').textContent=err>2?'↑ Elevated':'↓ Healthy';el('err-trend').className=err>2?'kpi-trend warn':'kpi-trend good';const thr=randI(3800,5800);el('thr-val').textContent=thr.toLocaleString()+' rpm';const cpu=rand(25*m,45*m);el('cpu-val').textContent=Math.round(cpu)+'%';el('cpu-trend').textContent=cpu>70?'↑ High':'↓ Low';el('cpu-trend').className=cpu>70?'kpi-trend warn':'kpi-trend good';const spVals=[rand(99,100),rt,err,state.alertCount,thr,cpu];spVals.forEach((v,i)=>{shiftPush(state.sp[i],v);sparklines[i].data.datasets[0].data=[...state.sp[i]];sparklines[i].update('none')})}
function tickCharts(){const m=incidentMode?4:1;shiftPush(state.rt.p50,rand(90*m,180*m));shiftPush(state.rt.p95,rand(180*m,350*m));shiftPush(state.rt.p99,rand(300*m,600*m));rtChart.data.datasets[0].data=[...state.rt.p50];rtChart.data.datasets[1].data=[...state.rt.p95];rtChart.data.datasets[2].data=[...state.rt.p99];rtChart.update('none');shiftPush(state.err.e,rand(0.2*m,1.5*m));shiftPush(state.err.w,rand(0.8*m,3.5*m));errChart.data.datasets[0].data=[...state.err.e];errChart.data.datasets[1].data=[...state.err.w];errChart.update('none');shiftPush(state.thr.r,rand(3800,5800));thrChart.data.datasets[0].data=[...state.thr.r];thrChart.update('none');shiftPush(state.infra.c,rand(25*m,45*m));shiftPush(state.infra.m,rand(55,75));shiftPush(state.infra.d,rand(30*m,55*m));infraChart.data.datasets[0].data=[...state.infra.c];infraChart.data.datasets[1].data=[...state.infra.m];infraChart.data.datasets[2].data=[...state.infra.d];infraChart.update('none');state.gauges=[clamp(state.gauges[0]+rand(-3,3)*m,10,98),clamp(state.gauges[1]+rand(-2,2),10,95),clamp(state.gauges[2]+rand(-2,3)*m,10,98),clamp(state.gauges[3]+rand(-1,1),60,99),clamp(state.gauges[4]+rand(-2,4)*m,5,80)];state.gauges.forEach((v,i)=>updateGauge(i,Math.round(v)));const r=Math.random();if(incidentMode){if(r<.4)addAlert('critical');else if(r<.7)addAlert('warning');else addAlert('info')}else{if(r<.05)addAlert('critical');else if(r<.2)addAlert('warning');else if(r<.3)addAlert('info')}}
el('injectIncident').addEventListener('click',()=>{incidentMode=true;el('injectIncident').textContent='🔥 Incident Active';el('injectIncident').style.borderColor='var(--red)';el('injectIncident').style.color='var(--red)';apps[randI(0,apps.length-1)].status='critical';renderAppMap();addAlert('critical');addAlert('critical');el('uptime-val').textContent='98.4%'});
el('resolveAll').addEventListener('click',()=>{incidentMode=false;state.alertCount=0;el('alert-val').textContent='0';el('alert-trend').textContent='✅ Clear';el('alert-trend').className='kpi-trend good';el('injectIncident').textContent='🔥 Inject Incident';el('injectIncident').style.borderColor='';el('injectIncident').style.color='';el('uptime-val').textContent='99.9%';apps.forEach(a=>a.status=(a.name==='AppDynamics'||a.name==='CDN')?'warning':'healthy');renderAppMap();el('alertFeed').innerHTML='';addAlert('info')});
el('clearAlerts').addEventListener('click',()=>{el('alertFeed').innerHTML='';state.alertCount=0;el('alert-val').textContent='0';el('alert-trend').textContent='✅ Clear';el('alert-trend').className='kpi-trend good'});
document.querySelectorAll('.env-btn').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.env-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');currentEnv=btn.dataset.env;const base={prod:4800,stage:3000,dev:1200}[currentEnv];state.thr.b=Array(TICKS).fill(base);thrChart.data.datasets[1].data=[...state.thr.b];thrChart.update()}));
setInterval(()=>{tickCharts();updateKPIs()},1500);
