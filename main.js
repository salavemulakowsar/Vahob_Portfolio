/* ═══════════════════ VAHOB — MAIN.JS ═══════════════════ */
'use strict';

/* ── Cursor glow ── */
const glow=document.getElementById('cursor-glow');
document.addEventListener('mousemove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'});

/* ── Navbar ── */
const navbar=document.getElementById('navbar');
const burger=document.getElementById('burger');
const navLinks=document.getElementById('navLinks');
window.addEventListener('scroll',()=>{
  navbar.style.background=window.scrollY>60?'rgba(2,11,20,0.97)':'rgba(2,11,20,0.85)';
  const sections=document.querySelectorAll('section[id]');let current='';
  sections.forEach(s=>{if(window.scrollY>=s.offsetTop-120)current=s.id});
  document.querySelectorAll('.nav-a').forEach(a=>{a.style.color=a.getAttribute('href')==='#'+current?'var(--c1)':''});
});
burger.addEventListener('click',()=>navLinks.classList.toggle('open'));
document.querySelectorAll('.nav-a').forEach(a=>a.addEventListener('click',()=>navLinks.classList.remove('open')));

/* ── Typewriter ── */
const roles=['APM Tool Administrator','System Engineer @ TCS','Full-Stack Visibility Expert','Incident Response Specialist','Grafana & AppDynamics Pro'];
let ri=0,ci=0,deleting=false;
const typedEl=document.getElementById('typed-text');
function typeWriter(){const word=roles[ri];if(!deleting){typedEl.textContent=word.slice(0,++ci);if(ci===word.length){deleting=true;setTimeout(typeWriter,1800);return}}else{typedEl.textContent=word.slice(0,--ci);if(ci===0){deleting=false;ri=(ri+1)%roles.length}}setTimeout(typeWriter,deleting?45:85)}
typeWriter();

/* ── Counter animation ── */
function animateCounters(){document.querySelectorAll('.hkpi-num').forEach(el=>{const target=parseFloat(el.dataset.target);const isDecimal=target%1!==0;let current=0;const step=target/60;const interval=setInterval(()=>{current=Math.min(current+step,target);el.textContent=isDecimal?current.toFixed(1):Math.round(current);if(current>=target)clearInterval(interval)},25)})}

/* ── Intersection Observer ── */
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('visible');observer.unobserve(e.target)})},{threshold:.1});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const skillObserver=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;e.target.querySelectorAll('.sk-fill').forEach(b=>{const w=b.style.getPropertyValue('--w');b.style.width=w});skillObserver.unobserve(e.target)})},{threshold:.2});
document.querySelectorAll('.skill-grid').forEach(g=>skillObserver.observe(g));
const heroKpiObs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){animateCounters();heroKpiObs.unobserve(e.target)}})},{threshold:.5});
const kpiWrap=document.querySelector('.hero-kpis');if(kpiWrap)heroKpiObs.observe(kpiWrap);

/* ── Skills tabs ── */
document.querySelectorAll('.tab-btn').forEach(btn=>btn.addEventListener('click',()=>{const tab=btn.dataset.tab;document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));document.querySelectorAll('.tab-pane').forEach(p=>p.classList.remove('active'));btn.classList.add('active');const pane=document.getElementById('tab-'+tab);if(pane){pane.classList.add('active');pane.querySelectorAll('.sk-fill').forEach(bar=>{bar.style.width='0';setTimeout(()=>bar.style.width=bar.style.getPropertyValue('--w'),50)})}}));

/* ── Timeline expand ── */
document.querySelectorAll('.tl-toggle-btn').forEach(btn=>btn.addEventListener('click',()=>{const body=btn.previousElementSibling;const open=!body.classList.contains('hidden');body.classList.toggle('hidden');btn.textContent=open?'View Full Details ↓':'Collapse ↑'}));

/* ── Contact form ── */
const form=document.getElementById('contactForm');
if(form)form.addEventListener('submit',e=>{e.preventDefault();document.getElementById('formOk').classList.remove('hidden');form.reset();setTimeout(()=>document.getElementById('formOk').classList.add('hidden'),4000)});

/* ── Particle canvas ── */
(function(){const canvas=document.getElementById('particleCanvas');if(!canvas)return;const ctx=canvas.getContext('2d');let W,H,particles;
function resize(){W=canvas.width=canvas.offsetWidth;H=canvas.height=canvas.offsetHeight}
function Particle(){this.reset=function(){this.x=Math.random()*W;this.y=Math.random()*H;this.vx=(Math.random()-.5)*.4;this.vy=(Math.random()-.5)*.4;this.r=Math.random()*1.5+.3;this.a=Math.random()*.5+.1};this.reset()}
function init(){resize();const n=Math.min(Math.floor(W*H/8000),150);particles=Array.from({length:n},()=>new Particle())}
function draw(){ctx.clearRect(0,0,W,H);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W||p.y<0||p.y>H)p.reset();ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(0,229,255,${p.a})`;ctx.fill()});for(let i=0;i<particles.length;i++)for(let j=i+1;j<particles.length;j++){const dx=particles[i].x-particles[j].x,dy=particles[i].y-particles[j].y,dist=Math.sqrt(dx*dx+dy*dy);if(dist<100){ctx.beginPath();ctx.moveTo(particles[i].x,particles[i].y);ctx.lineTo(particles[j].x,particles[j].y);ctx.strokeStyle=`rgba(0,229,255,${.12*(1-dist/100)})`;ctx.lineWidth=.6;ctx.stroke()}}requestAnimationFrame(draw)}
window.addEventListener('resize',resize);init();draw()})();

/* ── Smooth scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'})}));

/* ══════════════ THEME TOGGLE ══════════════ */
const themeBtn=document.getElementById('themeToggle');
const themeIcon=themeBtn.querySelector('.theme-icon');
function applyTheme(t){if(t==='light'){document.body.classList.add('light');themeIcon.textContent='🌙';themeBtn.title='Switch to dark theme'}else{document.body.classList.remove('light');themeIcon.textContent='☀️';themeBtn.title='Switch to light theme'}localStorage.setItem('vs-theme',t)}
applyTheme(localStorage.getItem('vs-theme')||'dark');
themeBtn.addEventListener('click',()=>applyTheme(document.body.classList.contains('light')?'dark':'light'));

/* ══════════════ EMOJI REACTIONS ══════════════ */
const reactionKeys=['fire','clap','rocket','idea','love','target','star','hire'];
const reactionEmojis={fire:'🔥',clap:'👏',rocket:'🚀',idea:'💡',love:'❤️',target:'🎯',star:'⭐',hire:'🤝'};
const savedCounts=JSON.parse(localStorage.getItem('vs-reactions')||'{}');
const counts={};
reactionKeys.forEach(k=>{counts[k]=savedCounts[k]||0;document.getElementById('cnt-'+k).textContent=counts[k]});
function updateTotal(){document.getElementById('totalReactions').textContent=reactionKeys.reduce((s,k)=>s+counts[k],0)}
updateTotal();
function spawnBurst(emoji,x,y){const container=document.getElementById('emojiBurst');for(let i=0;i<8;i++){const span=document.createElement('span');span.className='burst-emoji';span.textContent=emoji;const angle=(360/8)*i,dist=60+Math.random()*50,rad=(angle*Math.PI)/180;span.style.left=x+'px';span.style.top=y+'px';span.style.setProperty('--dx',Math.cos(rad)*dist+'px');span.style.setProperty('--dy',Math.sin(rad)*dist+'px');container.appendChild(span);span.addEventListener('animationend',()=>span.remove())}}
const reacted=JSON.parse(localStorage.getItem('vs-reacted')||'{}');
document.querySelectorAll('.reaction-btn').forEach(btn=>{const key=btn.dataset.key;if(reacted[key])btn.classList.add('reacted');btn.addEventListener('click',e=>{counts[key]++;document.getElementById('cnt-'+key).textContent=counts[key];localStorage.setItem('vs-reactions',JSON.stringify(counts));reacted[key]=true;localStorage.setItem('vs-reacted',JSON.stringify(reacted));btn.classList.add('reacted');btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop');btn.addEventListener('animationend',()=>btn.classList.remove('pop'),{once:true});const rect=btn.getBoundingClientRect();spawnBurst(reactionEmojis[key],rect.left+rect.width/2,rect.top+rect.height/2);updateTotal();const thanks=document.getElementById('reactionThanks');thanks.classList.remove('hidden');clearTimeout(thanks._t);thanks._t=setTimeout(()=>thanks.classList.add('hidden'),2500)})});

/* ══════════════ FEEDBACK ══════════════ */
const feedbackForm=document.getElementById('feedbackForm');
const feedbackWall=document.getElementById('feedbackWall');
const fbText=document.getElementById('fbText');
const fbCharLeft=document.getElementById('fbCharLeft');
fbText.addEventListener('input',()=>{const left=400-fbText.value.length;fbCharLeft.textContent=left;fbCharLeft.style.color=left<50?'var(--red)':'inherit'});
feedbackForm.addEventListener('submit',e=>{e.preventDefault();const name=document.getElementById('fbName').value.trim()||'Anonymous';const role=document.getElementById('fbRole').value;const text=fbText.value.trim();if(!text)return;const initials=name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();const id='fb-'+Date.now();const card=document.createElement('div');card.className='fb-card glass-card';card.innerHTML=`<div class="fb-card-top"><div class="fb-avatar">${initials}</div><div><strong>${escHtml(name)}</strong>${role?`<span class="fb-role-tag">${escHtml(role)}</span>`:''}</div><span class="fb-time">Just now</span></div><p>${escHtml(text)}</p><div class="fb-likes"><button class="fb-like-btn" data-id="${id}">👍 <span>0</span></button></div>`;feedbackWall.insertBefore(card,feedbackWall.firstChild);wireLike(card.querySelector('.fb-like-btn'));feedbackForm.reset();fbCharLeft.textContent='400'});
function escHtml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
document.querySelectorAll('.fb-like-btn').forEach(wireLike);
function wireLike(btn){btn.addEventListener('click',()=>{if(btn.classList.contains('liked'))return;btn.classList.add('liked');const c=btn.querySelector('span');c.textContent=parseInt(c.textContent)+1;btn.style.transform='scale(1.2)';setTimeout(()=>btn.style.transform='',200)})}
