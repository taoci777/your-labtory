'use strict';
const $=s=>document.querySelector(s);
const canvas=$('#canvas'), graph=$('#graph'), panel=$('aside'), article=$('article');
const projects=[
 ['小模型推理优化','在控制算力成本的同时，提高小模型的推理准确率。',86,'提示优化','蒸馏训练',3.2,6.8,3,'精简提示中的冗余步骤，保留必要的推理示例。','用教师模型的解题示例训练小模型。'],
 ['长文档问答','提高跨段落问答的准确率，限制检索开销。',42,'分块检索','重排检索',2.4,4.1,2,'将长文档切分为重叠段落后检索。','用重排模型从候选段落中筛选证据。']
];
const key='pixel.lab.v1';
let db={}, volatile=false;
try{db=JSON.parse(localStorage.getItem(key))||{}}catch{volatile=true}
function save(){
 try{localStorage.setItem(key,JSON.stringify(db))}catch{volatile=true}
 if(volatile)$('header small').textContent='模拟 · 仅本次有效';
}
let pid=0,view='map',side='decision',focus=4,choice=1,z=1,x=0,y=0,w=956,h=500,drag;
const project=()=>projects[pid];
function memory(){return db[pid]??={history:[],notes:{}}}
const selected=()=>memory().history.at(-1)?.route;
const art=(id,extra='')=>`<i class="sprite ${extra}"><img alt="" src="art/${id}0.png"><img alt="" src="art/${id}1.png"></i>`;
const btn=(act,label,css='')=>`<button class="${css}" data-act="${act}">${label}</button>`;
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const batches=[[[342,351,339],[362,353,353]],[[345,335,344],[351,342,348]]];
const total=n=>n.counts.reduce((a,b)=>a+b,0);
const lift=n=>((total(n)-1000)/10).toFixed(1)+'%';
const score=n=>(total(n)/20).toFixed(2).replace(/0$/,'')+'%';
function tasks(){
 const m=memory();
 m.events??=[];
 m.extra??=[];
 for(const e of m.history){
  if(!m.extra.some(t=>t.review===e.route))m.extra.push({review:e.route,title:'复核 · '+project()[3+e.route],parents:[4],icon:'check',why:'在独立样本上检验所选路线。',time:e.time});
 }
 return m.extra;
}
function nodes(){
 const p=project(),s=selected();
 return [
 {title:'文献调研',icon:'read',info:p[2]+' 篇 · 示例',parents:[],why:'按方法、评估设置和成本整理。当前仅有模拟篇数，未提供原文，无法核验引用。'},
 {title:'提出假设',icon:'idea',info:'2 条初始路线',parents:[0],why:p[1]+' 用相同题集比较两种方法。'},
 ...[0,1].map(i=>({title:'AB'[i]+' · '+p[3+i],icon:i?'train':'code',parents:[1],counts:batches[pid][i],cost:i?p[7]:1,reported:p[5+i],why:p[8+i]})),
 {title:'路线决策',icon:'flag',info:s==null?'等你拍板':'已选 '+ 'AB'[s],parents:[2,3],why:'比较同一题集上的成本与准确率。'},
 ...tasks()
 ].map((n,id)=>({...n,id,info:n.counts?score(n)+' · '+n.cost+'×':n.info||'待补证据'}));
}
const get=i=>nodes()[i];
const checkKey=n=>n.counts.join('/')+'-'+n.cost;
const checked=n=>n.counts&&memory().checks?.[n.id]===checkKey(n);
const peers=n=>nodes().filter(t=>t.id!==n.id&&t.counts&&n.counts&&t.set===n.set);
const noteID=()=>get(focus).review!=null?'review'+get(focus).review:focus;
const nodeLink=n=>btn('n'+n.id,esc(n.title),'link');
let fresh=[],paused=false,job=null,positions=[];
function transform(){
 graph.style.transform=`translate(${x}px,${y}px) scale(${z})`;
 $('#ratio').textContent=Math.round(z*100)+'%';
 canvas.style.backgroundPosition=x+'px '+y+'px';
 graph.classList.toggle('compact',z<.65);
}
function fit(){
 const W=canvas.clientWidth,H=canvas.clientHeight;
 z=Math.max(.1,Math.min(1.3,(W-20)/w,(H-60)/h));
 x=(W-w*z)/2;y=(H-h*z)/2-22;transform();
}
function center(i){
 const p=positions[i];if(!p)return;
 z=Math.max(z,.88);x=canvas.clientWidth/2-p.x*z;y=canvas.clientHeight/2-p.y*z;transform();
}
function zoom(k,cx=canvas.clientWidth/2,cy=canvas.clientHeight/2){
 const next=Math.max(.1,Math.min(3,z*k));
 x=cx-(cx-x)*next/z;y=cy-(cy-y)*next/z;z=next;transform();
}
function map(){
 if(stageLabels[side])return stageMap();
 const list=nodes(),cols=[],depth=[];
 for(const n of list){
  const level=1+Math.max(-1,...n.parents.map(i=>depth[i]));
  depth.push(level);(cols[level]??=[]).push(n);
 }
 w=cols.length*242-46;h=Math.max(2,...cols.map(c=>c.length))*224+18;
 graph.style.width=w+'px';graph.style.height=h+'px';
 cols.forEach((c,j)=>{
  c.sort((a,b)=>positions[a.parents[0]]?.y-positions[b.parents[0]]?.y||a.id-b.id);
  c.forEach((n,k)=>positions[n.id]={x:98+242*j,y:h/2+(k-(c.length-1)/2)*224});
 });
 const ancestry=new Set();
 function trace(id){if(ancestry.has(id)||!list[id])return;ancestry.add(id);list[id].parents.forEach(trace)}
 if(side)trace(focus);
 const edges=list.map(n=>n.parents.map(i=>{
  const a=positions[i],b=positions[n.id],X=a.x+88,Y=b.x-94;
  const active=ancestry.has(n.id)&&(n.id!==4||i===(list[focus]?.review??choice)+2);
  const detour=depth[n.id]-depth[i]>1;
  const lane=a.y<h/2?6:h-6;
  const path=detour?`M${X} ${a.y} Q${X+28} ${a.y} ${X+28} ${lane} H${Y-26} Q${Y-26} ${b.y} ${Y} ${b.y}`:
  `M${X} ${a.y} C${X+40} ${a.y} ${Y-40} ${b.y} ${Y} ${b.y}`;
  return `<path class="${active?'lit':''}" d="${path}" marker-end="url(#${active?'hot':'end'})"/>`
 }).join('')).join('');
 graph.innerHTML=`<svg width="${w}" height="${h}"><defs>${['end','hot'].map((k,i)=>`<marker id="${k}" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path fill="${i?'#c44220':'#89857c'}" d="M0 0L6 3L0 6Z"/></marker>`).join('')}</defs>${edges}</svg>`+
 list.map(n=>{
 const p=positions[n.id];
 return `<button data-act="n${n.id}" class="node ${side&&focus===n.id?'chosen':''} ${fresh.includes(n.id)?'grow':''} ${n.id===4&&selected()==null?'ask':''}" style="left:${p.x-88}px;top:${p.y-91}px">
 ${art(n.icon)}<b>${esc(n.title)}</b><span>${checked(n)?'✓ ':''}${esc(n.info)}</span>
 <em>${n.id===4?'查看决策':n.counts?'查看证据':'查看节点'} →</em></button>`
 }).join('')+art('cat','cat walk');
 fresh=[];
}
function docs(){
 const m=memory();
 if(view==='logs')return '<h2>实验记录</h2><p class="dim">点击节点追溯来源和核对数据</p>'+nodes().map(n=>btn('n'+n.id,`<img alt="" src="art/${n.icon}0.png"><div><b>${esc(n.title)}</b><small>${esc(n.info)} · ${n.parents.map(i=>esc(get(i).title)).join(' + ')||'起点'}</small></div><i>${checked(n)?'已核算':'查看'} ›</i>`,'row')).join('');
 const events=[...m.events,...m.history.map(e=>({time:e.time,text:'选择了 '+project()[3+e.route]}))].sort((a,b)=>b.time-a.time);
 return `<h2>项目记忆</h2><h3>研究目标</h3><p>${project()[1]}</p><h3>共享笔记</h3><textarea rows="4" id="shared" aria-label="共享笔记" placeholder="记录约束、已验证结论和失败经验…"></textarea><small>自动保存到当前浏览器</small><h3>导师决策与变更</h3>`+(events.map(e=>`<p><time>${new Date(e.time).toLocaleString()}</time>　${esc(e.text)}</p>`).join('')||'暂无决策');
}
function decision(){
 const p=project(),a=get(2),b=get(3);
 return `<h2>下一轮，优先验证哪条？</h2>
 <p class="brief">B 比 A 多答对 <b>${total(b)-total(a)} 题</b>，成本是 A 的 <b>${p[7]} 倍</b>。初测仅供筛选，独立评测见节点。</p>
 <small>同一组 2,000 题 · 基线准确率 50%</small>
 ${[a,b].map((n,i)=>`<div class="option ${choice===i?'picked':''}"><label><input type="radio" name="route" value="${i}" ${choice===i?'checked':''}><b>${n.title}</b><strong>${score(n)}</strong></label>
 <div class="meter"><i style="width:${total(n)/20}%"></i></div>
 <div class="pair"><small>相对提升 +${lift(n)}　成本 ${n.cost}×</small>${btn('n'+n.id,checked(n)?'✓ 已核算':'查证据 ↗','link')}</div></div>`).join('')}
 ${btn('confirm',selected()===choice?'查看复核任务':'指派复核 · '+p[3+choice],'primary')}
 ${hypothesis()}<div class="pair actions">${btn('split','⑂ 拆分新假设') }${btn('combine','⑃ 合并 A 与 B')}</div>`;
}
function evidence(n){
 const running=job&&job.pid===pid&&job.id===n.id;
 return `<div class="proof"><b>${n.set?'独立题集 · '+esc(n.set):'初测题集 · 模拟数据'}</b>
 <table><thead><tr><th>批次</th><th>样本</th><th>基线答对</th><th>本次答对</th></tr></thead><tbody>
 ${n.counts.map((v,i)=>`<tr class="${running&&i<job.step?'done':''}"><td>${i+1}</td><td>${[660,660,680][i]}</td><td>${[330,330,340][i]}</td><td>${v}</td></tr>`).join('')}</tbody></table>
 <div>准确率　${total(n)} / 2000 = <b>${score(n)}</b></div>
 <div>相对提升　(${total(n)} − 1000) / 1000 = ${lift(n)}</div>
 <small>成本 ${n.cost}×（相对 A，未核验）</small>
 ${running?'<progress max="3" value="'+job.step+'"></progress><small>正在逐批核算</small>':btn('verify',checked(n)?'✓ 算术一致 · 再次核算':'逐批核算结果','secondary')}
 <small>核算仅检查汇总数字，无法证明原始样本或模型结果真实。</small></div>`;
}
const field=(label,key,value='',type='text',attrs='')=>`<label class="field">${label}<input required name="${key}" type="${type}" value="${esc(value)}" maxlength="40" ${attrs}></label>`;
function edit(n){
 const split=side==='split',merge=side==='merge',others=peers(n);
 let body='';
 if(split)body=field('分支一','first','降低成本')+field('分支二','second','提高准确率');
 if(merge)body=`<label class="field">另一条路线<select name="peer">${others.map(t=>`<option value="${t.id}">${esc(t.title)} · ${score(t)}</option>`).join('')}</select></label><p class="dim">只列出同题集、同基线的结果。合并生成新假设，提升幅度不能直接相加。</p>`+field('合并后的研究方向','first','联合方案验证');
 if(split||merge)body+='<textarea name="why" placeholder="批注（可选）"></textarea>';
 else body=`<p class="dim">只接受独立的 2,000 题评测。三批分别为 660、660、680 题，基线分别答对 330、330、340 题。题集编号相同表示使用完全相同的题目。</p>`+field('独立题集编号','set')+[660,660,680].map((v,i)=>field('第 '+(i+1)+' 批答对数 / '+v,'c'+i,'','number','min="0" max="'+v+'"')).join('')+field('相对 A 的成本倍数','cost','','number','step="any" min="0.001" max="100000"')+field('数据来源或记录编号','why');
 return `<form><h2>${esc(n.title)}</h2>${body}<p role="alert" class="accent"></p><button class="primary">${split?'创建两个分支':merge?'合并为新节点':'保存评测记录'}</button></form>${btn('n'+n.id,'返回节点','secondary')}`;
}
function detail(n){
 const children=nodes().filter(t=>t.parents.includes(n.id));
 return `<h2>${esc(n.title)}</h2>
 ${n.parents.length?'<small>来自　</small>'+n.parents.map(i=>nodeLink(get(i))).join(' + '):''}
 <p>${esc(n.why)}</p>
 ${n.source?'<p>手动录入 · '+esc(n.source)+'</p>':''}
 ${n.counts?evidence(n):n.id>=5?btn('record','补充独立评测数据','primary'):''}
 <div class="pair actions">${btn('split','⑂ 拆分分支')}${peers(n).length?btn('merge','⑃ 合并路线'):''}</div>
 ${children.length?'<div><small>后续　</small>'+children.map(nodeLink).join(' · ')+'</div>':''}
 ${hypothesis()}${focus===0?btn('reading','整理课题文献','secondary'):btn('citeNode','将节点记录引入论文','secondary')}${files(n)}${talk(n)}<details><summary>节点批注（可选）</summary><textarea id="note" aria-label="节点笔记" rows="2" placeholder="记录疑点或下一步要求…"></textarea></details>
 ${btn('decision','返回导师决策','secondary')}`;
}
function sidebar(){
 if(stageLabels[side])return stagePanel();
 panel.hidden=!side;if(!side)return;
 const n=get(focus),title={decision:'导师决策',detail:n.counts?'证据核对':'节点记录',split:'拆分假设',merge:'合并路线',record:'补充证据'}[side];
 const content=side==='decision'?decision():side==='detail'?detail(n):edit(n);
 panel.innerHTML=`<div class="top">${title}<button data-act="close" aria-label="收起">×</button></div>`+content+
 `<div class="shelf"><button data-act="cat" aria-label="摸摸猫">${art('cat','cat')}</button><img src="art/plant.png" alt=""></div>`;
 if($('#note'))$('#note').value=memory().notes[noteID()]||'';
 panel.scrollTop=0;
}
function render(){
 stageRail();
 if(pid>=2||['home','library'].includes(view))return labRender();
 const home=view==='home',show=view==='map';
 $('#name').textContent=home?'':project()[0];
 $('nav').innerHTML=home?'':[['map','研究地图'],['logs','实验记录'],['memo','项目记忆'],['library','成果库']].map(([a,t])=>btn(a,t,a===view?'on':'')).join('')+(side!=='decision'?btn('decision',selected()==null?'● 待决策':'导师决策','alert'):'');
 canvas.hidden=$('footer').hidden=!show;article.hidden=show;
 $('#brief').hidden=!show;
 if(show){
 const pending=nodes().filter(n=>n.id>=5&&!n.counts);
 $('#brief').innerHTML=`<b>课题组简报</b>　${selected()==null?'两条路线已初测，等待你定方向。':'已选 '+project()[3+selected()]+'。'}${pending.length?btn('n'+pending.at(-1).id,pending.length+' 项待补证据 →','link'):''}`;
 map();
 }else{article.innerHTML=docs();if($('#shared'))$('#shared').value=memory().shared||''}
 sidebar();if(show)fit();
}
function log(text){memory().events.push({text,time:Date.now()})}
function openNode(i){focus=i;side=i===4?'decision':'detail';render();if(view==='map'&&z<.6)center(i)}
function tell(msg){
 const t=$('#notice');t.textContent=msg;t.hidden=false;clearTimeout(t.timer);t.timer=setTimeout(()=>t.hidden=true,3200);
}
panel.onsubmit=e=>{
 if(labSubmit(e))return;
 e.preventDefault();
 const data=Object.fromEntries(new FormData(e.target));
 for(const k in data)if(k!=="why"&&!data[k].trim()||side==="record"&&!data[k].trim())return $('[role=alert]').textContent='请填写完整内容';
 const n=get(focus),now=Date.now();
 if(side==='record'){
 const item=tasks()[focus-5];
 Object.assign(item,{counts:[+data.c0,+data.c1,+data.c2],set:data.set.trim(),source:data.why,cost:+data.cost});
 log(n.title+' · 补充数据 '+data.why);
 }else{
 const split=side==='split',parents=split?[focus]:[focus,+data.peer];
 const names=(split?[data.first,data.second]:[data.first]).map(s=>s.trim());
 if(new Set(names).size!==names.length||nodes().some(t=>names.includes(t.title)))return $('[role=alert]').textContent='请使用不同的节点名称';
 fresh=names.map((title,k)=>tasks().push({title,parents,icon:split?(k?'train':'code'):'idea',why:data.why,time:now})+4);
 focus=fresh[0];log(parents.map(i=>get(i).title).join(' + ')+' → '+names.join('、')+' · '+data.why);
 }
 save();view='map';openNode(focus);tell('地图已更新 · 来源已保存');
};
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.name==='route'){
 choice=Number(t.value);
 if(view==='map')map();
 panel.querySelectorAll('.option').forEach((el,i)=>el.classList.toggle('picked',i===choice));
 panel.querySelector('[data-act=confirm]').textContent=selected()===choice?'查看复核任务':'指派复核 · '+project()[3+choice];return
 }
 if(t.id==='note')memory().notes[noteID()]=t.value;
 else if(t.id==='shared')memory().shared=t.value;
 else return;
 save();
});
function verify(){
 if(job)return tell('已有核算进行中');
 const n=get(focus),m=memory();
 job={pid,id:focus,step:0,sum:0};
 const timer=setInterval(()=>{
 if(paused)return;
 job.sum+=n.counts[job.step++];
 const visible=pid===job.pid&&focus===job.id&&side==='detail';
 if(job.step===3){
 clearInterval(timer);
 const match=job.sum===total(n)&&Math.round((job.sum/1000-1)*1000)===Math.round((n.reported??parseFloat(lift(n)))*10);
 if(match){m.checks??={};m.checks[n.id]=checkKey(n);m.events.push({time:Date.now(),text:n.title+' · 核算 '+job.sum+'/2000'});save()}
 job=null;tell(n.title+(match?' · 汇总一致':' · 汇总不一致'));
 if(pid<2&&view==='map'&&!stageLabels[side]&&side!=='split'&&side!=='merge')map();
 else if(pid<2&&view==='logs')article.innerHTML=docs();
 }
 if(visible){const scroll=panel.scrollTop;$('.proof').outerHTML=evidence(n);panel.scrollTop=scroll}
 },520);
 sidebar();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('button')?.dataset.act;
 if(!a)return;
 if(labAction(a))return;
 if(a==='pause'){
 paused=document.body.classList.toggle('paused');
 $('#pause').textContent=paused?'▶　继续':'Ⅱ　暂停';return
 }
 if(a==='cat'){e.target.closest('button').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],350);return}
 if(a==='fit')return fit();
 if(a==='minus'||a==='plus')return zoom(a==='plus'?1.25:.8);
 if(a==='verify')return paused?tell('请先继续，再开始核算'):verify();
 if(/^p\d+$/.test(a)){pid=Number(a.slice(1));view='map';choice=selected()??1;focus=4;side='decision'}
 else if(/^n\d+$/.test(a))return openNode(Number(a.slice(1)));
 else if(a==='confirm'){
 const existing=tasks().findIndex(t=>t.review===choice);
 if(choice!==selected())memory().history.push({route:choice,time:Date.now()});
 const id=tasks().findIndex(t=>t.review===choice)+5;
 if(existing<0)fresh=[id];
 save();view='map';openNode(id);return tell(existing<0?'已创建独立复核任务':'已定位复核任务');
 }else if(a==='close')side='';
 else if(a==='decision')return openNode(4);
 else if(a==='combine'){focus=2;side='merge'}
 else if(['split','merge','record'].includes(a))side=a;
 else{view=a;side=a==='map'?'decision':'';focus=4}
 render();
});
canvas.onwheel=e=>{e.preventDefault();const b=canvas.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.002),e.clientX-b.left,e.clientY-b.top)};
canvas.onpointerdown=e=>{if(!e.target.closest('button')){drag=[e.clientX-x,e.clientY-y];canvas.setPointerCapture(e.pointerId)}};
canvas.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];transform()}};
canvas.onlostpointercapture=()=>drag=null;
window.onresize=()=>{if(view==='map')fit()};
window.onkeydown=e=>{if(e.key==='Escape'&&side){if(stageLabels[side])return foldStage();side='';render()}};
