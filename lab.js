'use strict';
// Keep project IDs stable for existing localStorage records.
projects[2]=['推理错误归因','区分题目难度与提示策略对错题率的影响。'];
projects[4]=['多模态对齐','核对图文配对质量，超出预算的训练需授权。','样本配对','抽样质检','扩展训练','预算不足 · 待授权','train'];
projects[5]=['稀疏路由理论','检查负载均衡假设的适用条件。','路由定义','均衡猜想','反例分析','发现极端负载反例','idea'];
projects[6]=['语音噪声评测','验证远场噪声对识别的影响。','语音切片','噪声分层','稳健性检查','高噪声组样本不足','check'];
const projectIds=[2,4,0,5,1,6];
let step='',draft='',expanded=false;
const labState=()=>db[2]??={history:[],notes:{},events:[]};
function setup(){
 const m=labState();
 m.events??=[];m.version??=2;m.audit??=36;m.plan??='按题型分组';m.archive??=[];m.branches??=[];
 m.done??=12;m.checked??=0;
 memory().events??=[];
 return m;
}
const rows=Array.from({length:20},(_,i)=>({id:'E'+String(i+1).padStart(2,'0'),type:['计算','逻辑','阅读'][i%3],correct:[34,31,39,35,29,41,37,32,40,36,33,38,35,32,40,36,30,39,34,33][i]}));
const stats=(m)=>rows.slice(0,m.done).reduce((s,r)=>s+r.correct,0);
function work(){
 const m=setup(),v=m.version;
 if(pid!==2){
 const p=project();
 return p.slice(2,5).map((title,id)=>({id,title,icon:['read','idea',p[6]][id],x:130+id*286,y:228,parents:id?[id-1]:[],why:p[1]+' 当前步骤为'+title+'。',info:id<2?'已整理':memory().approved?'已授权 · 排队中':p[5],tone:id<2?'':memory().approved?'green':({4:'red',5:'blue',6:'orange'})[pid]||'green',live:id===2&&(pid!==4||memory().approved)}));
 }
 const changed=v>2,impact=step==='impact',preview=step==='preview',risk=impact?'impact':preview?'old':'';
 const list=[
 {id:0,x:98,y:235,title:'错题集冻结',info:'已确认 · 第 6 天',why:'锁定题目与评分规则。重新分组不会改变这份输入。',icon:'read',parents:[]},
 {id:1,x:326,y:118,title:'分组方案 v'+v,info:m.accepted?'已确认':m.plan,why:m.plan+'。分组决定各组的样本构成与汇总方式。',icon:'idea',parents:[0],tone:preview?'old':m.accepted?'green':'yellow',live:!preview},
 {id:2,x:568,y:118,title:'预实验',info:m.done+' / 20 组',why:'每组 50 题，记录答对数。更换分组后必须重新核对题目归属。',icon:'train',parents:[1],tone:risk,live:!preview&&m.done>0&&m.done<20},
 {id:3,x:810,y:118,title:'分组比较',info:m.done?'暂定 · '+(stats(m)*2/m.done).toFixed(1)+'%':'等待预实验',why:'各组答对数相加，除以已完成题数。尚不能据此确定因果关系。',icon:'code',parents:[2],tone:risk||'blue',live:false},
 {id:4,x:326,y:365,title:'独立抽检',info:m.audit+' / 50 题',why:'只依据冻结错题集核对标注，不依赖分组方案。',icon:'check',parents:[0],live:m.audit<50}
 ];
 if(changed)list.push({id:5,x:568,y:365,title:'复用检查',info:m.checked+' / '+m.archive.at(-1).done+' 组',why:'核对原始样本和评分口径。缺少逐题映射时，仅保留旧记录，不自动采纳旧结论。',icon:'check',parents:[1],tone:'green',live:m.checked<m.archive.at(-1).done});
 if(changed&&!preview){
  Object.assign(list[1],{x:568,y:365});
  Object.assign(list[5],{x:810,y:365});
  Object.assign(list[2],{x:1052,y:365,parents:[5]});
  Object.assign(list[3],{x:1294,y:365});
 }
 if(preview)list.push({id:6,x:568,y:365,title:'新方案 v'+(v+1),info:draft,parents:[0],tone:'future'},{id:7,x:810,y:365,title:'先查复用',info:'再决定是否重跑',parents:[6],tone:'future'});
 m.branches.forEach((b,i)=>list.push({id:10+i,x:568+242*(i%2),y:610+224*Math.floor(i/2),title:b.title,info:'对照 · v'+b.version,why:b.why,parents:[0],icon:'code',tone:'green'}));
 return list.filter(n=>!(preview&&n.id===5)&&!(changed&&!preview&&!m.done&&[2,3].includes(n.id)));
}
function draw(){
 if(stageLabels[side])return stageMap();
 const list=work(),m=setup();
 w=pid===2?Math.max(914,...list.map(n=>n.x+104)):830;h=Math.max(480,...list.map(n=>n.y+110));
 graph.style.width=w+'px';graph.style.height=h+'px';
 positions=[];list.forEach(n=>positions[n.id]=n);
 const paths=list.map(n=>n.parents.map(i=>{
 const a=positions[i],X=a.x+88,Y=n.x-91;
 let path=`M${X} ${a.y} C${X+46} ${a.y} ${Y-46} ${n.y} ${Y} ${n.y}`;
 if(i===0&&n.x===568&&n.y===365)path='M186 235 H439 Q456 235 456 255 V345 Q456 365 477 365';
 if(n.id>=10)path=`M98 325 V${n.y-102} H${Y-20} V${n.y} H${Y}`;
 const kind=n.tone==='future'?'future':n.tone==='impact'?'impact':n.tone==='old'?'old':pid===2&&[2,3].includes(n.id)&&!m.accepted?'tentative':'solid';
 return `<path class="${kind}" d="${path}"/><path class="${kind} arrow" d="M${Y-6} ${n.y-4}l6 4 -6 4"/>`
 }).join('')).join('');
 graph.innerHTML=`<svg width="${w}" height="${h}">${paths}</svg>`+list.map(n=>{
 const future=n.tone==='future',tag=future?'div':'button';
 return `<${tag} class="node labnode ${n.tone||''} ${side&&focus===n.id?'focus':''}" data-act="work${n.id}" style="left:${n.x-88}px;top:${n.y-91}px">
 ${future?'<strong>＋</strong>':n.live?art(n.icon):`<div class="snapshot">${n.id===3&&pid===2?bars(m.done):n.id===0?'▤':n.tone==='old'?'◷':'◇'}</div>`}
 <b>${esc(n.title)}</b><span>${esc(n.info)}</span>
 ${n.tone&&['yellow','orange','red','blue','impact'].includes(n.tone)?'<i class="signal">!</i>':''}
 ${pid===2&&[2,4].includes(n.id)?`<progress max="${n.id===2?20:50}" value="${n.id===2?m.done:m.audit}"></progress>`:''}</${tag}>`
 }).join('')+(pid===2&&m.archive.length?btn('archive','▸ 历史方案 · '+m.archive.length+' 版','past'):'')+art('cat','cat walk');
}
function bars(count){
 return '<div class="bars">'+rows.slice(0,count).map(r=>`<i style="height:${r.correct*2}%" title="${r.id} · ${r.correct}/50"></i>`).join('')+'</div>';
}
function runs(count,version){
 return `<details><summary>逐组查看 · ${count} 组</summary>${rows.slice(0,count).map(r=>`<details><summary>${r.id}　${r.correct} / 50</summary>v${version} · ${version===2?r.type:'新分组'} · 模拟批次<br>答对 ${r.correct}，答错 ${50-r.correct}。原始题目未接入。</details>`).join('')}</details>`;
}
function impactPanel(m){
 const preview=step==='preview';
 return `<small>${preview?'02　确认调整':'01　提出异议'}　/　03</small><h2>${preview?'先检查复用，再重跑':'有两处需要重新验证'}</h2>
 <p>按原方案已完成 <b>${m.done} 组</b>，结果全部保留。切换后暂停剩余 ${20-m.done} 组，原分组比较不再作为当前依据。</p>
 ${runs(m.done,m.version)}
 <p class="safe">独立抽检不受影响，继续进行。</p>
 <small>若已完成的组全部重跑，预计最多 ${m.done*5} GPU 分钟，按每组 5 分钟估算。</small>
 ${preview?`<h3>v${m.version+1} · ${esc(draft)}</h3><p>从冻结错题集重新出发。确认后只检查复用，不自动重跑。</p>${btn('apply','确认切换到 v'+(m.version+1),'primary')}${btn('object','修改方案','secondary')}`:
 `<label class="field">新分组方案<input id="plan" maxlength="50" value="${esc(draft)}"></label>${btn('preview','预览新方案 →','primary')}`}
 ${btn('cancel','取消，保留当前路线','secondary')}`;
}
function threadKey(id){
 return pid===2&&[1,2,3,5].includes(id)?'v'+setup().version+'-'+id:id;
}
function talk(n){
 const messages=memory().threads?.[threadKey(n.id)]||[];
 return `<details class="talk"><summary>与研究员沟通 · ${messages.length}</summary><small>本地模拟 · 依据节点记录答复</small>
 ${messages.map(t=>`<p>导师 · ${esc(t.q)}</p><p class="safe">${esc(t.a)}</p>`).join('')}
 <form data-talk="${n.id}"><select name="kind"><option>提问</option><option>质疑</option><option>纠正</option><option>追加任务</option></select><textarea name="ask" rows="2" required placeholder="例如，控制了哪些变量？"></textarea><button class="secondary">提交</button></form></details>`;
}
function labSubmit(e){
 const f=e.target;if(!f.hasAttribute('data-talk'))return false;
 e.preventDefault();
 const m=memory(),id=Number(f.dataset.talk),n=pid>=2?work().find(t=>t.id===id):get(id);
 const {kind,ask}=Object.fromEntries(new FormData(f));
 if(!ask.trim())return true;
 const request=['纠正','追加任务'].includes(kind);
 let a=request?'已加入本节点待办，尚未执行。':n.why+' '+n.info;
 if(!request&&/控制|变量/.test(ask))a=pid===2?'已固定评分规则和每组题量。题目难度是否平衡尚未核验，不能排除混杂。':'当前记录不足以判断所有变量是否受控。';
 if(!request&&/来源|原始/.test(ask))a=n.source||'仅有示例记录，没有接入原始文件。';
 m.threads??={};(m.threads[threadKey(id)]??=[]).push({q:kind+' · '+ask,a});
 log(n.title+' · '+kind+' · '+ask);save();
 const box=f.closest('details');box.outerHTML=talk(n);$('.talk').open=true;$('.talk').scrollIntoView?.({block:'nearest'});return true;
}
function files(n){
 const m=memory(),up=pid===2||pid>2?work():nodes();
 const record={project:project()[0],node:n.title,summary:n.info,context:n.why,parents:n.parents.map(i=>up.find(t=>t.id===i)?.title),counts:n.counts};
 if(pid===2&&[1,2,3].includes(n.id))Object.assign(record,{version:m.version,plan:m.plan,runs:rows.slice(0,m.done).map(r=>[r.id,r.correct,50])});
 return `<details><summary>运行记录、文件与上下文</summary><p>${esc(project()[1])}</p>
 <small>上游　${record.parents.map(esc).join(' · ')||'项目起点'}</small>
 <p>${esc(m.shared||'暂无共享笔记')}</p>
 <p>第 6 天 · ${esc(n.info)}</p>
 ${m.events.slice().reverse().map(t=>`<p><small>${new Date(t.time).toLocaleTimeString()}　${esc(t.text)}</small></p>`).join('')}
 <a download="node-${pid}-${n.id}.json" href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(record,null,2))}">下载节点记录 JSON</a><br><small>模拟项目，无真实运行日志或模型代码。</small></details>`;
}
function inspect(n){
 const m=setup();
 let body=`<h2>${esc(n.title)}</h2><p>${esc(n.why)}</p>`;
 if(pid===2&&n.id===1){
 body=`${step==='done'?'<small class="safe">03　调整完成 · 历史已归档</small>':''}<h2>${m.accepted?'当前分组方案':'这样分组，合适吗？'}</h2>
 <div class="scheme"><small>v${m.version} · ${m.accepted?'已确认':'暂定方案'}</small><b>${esc(m.plan)}</b></div>
 <p>${m.version===2?'每组 50 题。不同题型的难度可能不一致，直接比较容易误判。':'新方案从冻结错题集出发。旧结果只供追溯，不直接计入新结论。'}</p>
 <div class="pair">${m.version>2&&!m.done?'预实验未启动':btn('work2','预实验 '+m.done+' / 20 ↗','link')}${btn('work4','独立抽检 '+m.audit+' / 50 ↗','link')}</div>
 ${m.version>2?btn('work5','检查已有结果能否复用 →','secondary'):''}
 ${!m.accepted?btn('accept','沿用当前方案','primary'):''}
 ${btn('object','提出异议 · 查看影响','secondary')}
 <div class="pair actions">${btn('control','创建对照分支')}${btn('archive','历史与回退')}</div>`;
 }
 if(pid===2&&[2,3].includes(n.id)){
 body+=m.done?`${bars(m.done)}<small>每柱一组 · 纵轴为准确率 0–100%</small><p>${stats(m)} / ${50*m.done} = ${(stats(m)*2/m.done).toFixed(1)}%</p>${runs(m.done,m.version)}`:'<p>没有本版结果。</p>';
 if(m.version>2&&!m.done&&m.checked>=m.archive.at(-1).done)body+=btn('rerun','批准模拟重跑 · 20 组','primary');
 }
 if(pid===2&&n.id===5)body+=`<p>已检查 ${m.checked} / ${m.archive.at(-1).done} 组。未提供逐题映射，暂不复用。</p>${m.checked>=m.archive.at(-1).done?m.done?'已启动模拟重跑':btn('rerun','批准模拟重跑 · 20 组','primary'):''}`;
 if(pid===4&&n.id===2&&!memory().approved)body+='<p>扩展训练需额外 2 GPU 小时，仅该分支暂停。</p>'+btn('authorize','批准模拟预算','primary');
 return body+hypothesis()+btn('citeNode','将节点记录引入论文','secondary')+files(n)+talk(n)+`<details><summary>批注（可选）</summary><textarea id="annotation" rows="3">${esc(memory().notes[threadKey(n.id)]||'')}</textarea></details>`;
}
function labPanel(){
 if(stageLabels[side])return stagePanel();
 const m=setup(),n=work().find(t=>t.id===focus)||work()[0];
 let title='节点详情',content;
 if(side==='archive'){
 title='历史方案';content='<p>历史结果保留。回退将从旧方案创建新版本。</p>'+m.archive.map((a,i)=>`<h3>v${a.version} · ${esc(a.plan)}</h3><p>${a.done} 组保留，${20-a.done} 组暂停 · 需重新验证</p>${runs(a.done,a.version)}${[1,2,3,5].map(id=>{const k='v'+a.version+'-'+id;return esc(m.notes[k]||'')+(m.threads?.[k]||[]).map(t=>'<p>'+esc(t.q)+' · '+esc(t.a)+'</p>').join('')}).join('')}${btn('restore'+i,'使用此方案新建版本','secondary')}`).join('')+btn('restoreBase','回到冻结错题集重新分组','secondary');
 }else if(side==='control'){
 title='对照分支';content='<h2>保留当前路线</h2><label class="field">并行检验<input id="control" maxlength="40" value="按答案长度分层"></label>'+btn('create','创建独立对照','primary');
 }else if(step==='impact'||step==='preview'){title='调整分组';content=impactPanel(m)}
 else{if(pid===2&&n.id===1||n.tone==='red')title='导师判断';content=inspect(n)}
 panel.innerHTML=`<div class="top">${title}<button data-act="close" aria-label="收起">×</button></div>`+content;
 panel.scrollTop=0;
}
function status(i){
 const m=setup();
 if(i===2)return m.accepted?'分组已确认':'分组待判断';
 if(i<2)return db[i]?.history.length?'已选路线':'路线待选择';
 if(i===4&&db[i]?.approved)return '已授权';
 return projects[i][5];
}
function overview(){
 const m=setup();
 return `<h2>实验室总览　<small>第 6 天 · ${projectIds.length} 个课题</small></h2>
 <div class="overview">${projectIds.map(i=>btn('p'+i,`<small>${['路线对比','问答评测','进行中',null,'资源申请','新发现','低成本探索'][i]}</small>
 <b>${projects[i][0]}</b><div class="visual">${i===2?art('train')+bars(m.done):i<2?`<strong>${(50+batches[i][0].reduce((a,b)=>a+b,0)/20-50).toFixed(1)}%　→　${(batches[i][1].reduce((a,b)=>a+b,0)/20).toFixed(1)}%</strong>`:art(projects[i][6])}</div>
 <span>${esc(status(i))}${i===2?'　'+m.done+'/20 组 · 抽检 '+m.audit+'/50':''}</span>`,'tile tone'+i)).join('')}</div>`;
}
function library(){
 const m=setup();
 const items=projectIds.flatMap(i=>{
 const p=projects[i];
 const list=i<2?p.slice(3,5).map((t,k)=>[t+' · 初测',k+2]):i===2?[[m.plan,1],...(m.done?[['预实验记录',2]]:[]),['抽检记录',4]]:p.slice(2,5).map((t,k)=>[t,k]);
 if(i===2)list.push(...m.archive.map(a=>['v'+a.version+' · '+a.plan,'archive']),...m.branches.map((b,j)=>[b.title,10+j]));
 if(i<2)list.push(...(db[i]?.extra||[]).map((n,j)=>[n.title,j+5]));
 for(const key of ['reading','writing']){
  const data=db[i]?.stages?.[key];
  if(data&&(data.links.length||Object.values(data).some(v=>typeof v==='string'&&v.trim())))list.push([stageLabels[key],key]);
 }
 return list.map(([t,id])=>`<div class="row result"><div><b>${esc(t)}</b><small>${p[0]}</small></div><div class="space"></div>${btn('source:'+i+':'+id,'溯源 ↗','link')}${btn('reuse:'+i+':'+id,'引用到当前课题','link')}</div>`);
 });
 return `<h2>跨课题成果库</h2><p>引用目标 · ${project()[0]}</p><input id="search" type="search" placeholder="搜索成果或课题" aria-label="搜索成果">${items.join('')}<p id="empty" hidden>暂无匹配成果</p>`;
}
function labRender(){
 const m=setup(),show=view==='map',home=view==='home',libraryView=view==='library';
 $('#name').textContent=home?'总览':project()[0];
 $('nav').innerHTML=(home?[['home','实验室总览'],['library','成果库']]:[['map','研究地图'],['logs','实验分析'],['memo','项目记忆'],['library','成果库']]).map(([id,t])=>btn(id,t,id===view?'on':'')).join('');
 canvas.hidden=$('footer').hidden=$('#brief').hidden=!show;article.hidden=show;panel.hidden=!show||!side;
 if(show){
 $('#brief').innerHTML=pid===2?`<b>第 6 天</b>　${step==='impact'?'两处受影响，路线暂未改变':step==='preview'?'绿色虚线为预览，尚未切换':m.version>2?'v'+m.version+' 已启用 · 旧方案已归档':m.accepted?'方案已确认':'分组待判断，预实验照常进行'}　${btn('work1','查看方案 ↗','link')}`:esc(project()[1]);
 draw();if(side)labPanel();fit();return
 }
 if(home)article.innerHTML=overview();
 else if(libraryView)article.innerHTML=library();
 else if(view==='logs')article.innerHTML='<h2>实验分析</h2>'+ (pid===2&&m.done?bars(m.done)+`<p>预实验 · 每组 50 题 · 总准确率 ${stats(m)} / ${m.done*50} · 纵轴 0–100%</p>${runs(m.done,m.version)}`:'')+work().map(n=>btn('work'+n.id,`<b>${esc(n.title)}</b> ${esc(n.info)} ›`,'row')).join('');
 else{
 article.innerHTML='<h2>项目记忆</h2><textarea id="shared" rows="4" placeholder="共享笔记"></textarea><h3>决策与历史</h3>'+memory().events.slice().reverse().map(t=>`<p><time>${new Date(t.time).toLocaleString()}</time>　${esc(t.text)}</p>`).join('');
 $('#shared').value=memory().shared||'';
 }
}
function switchProject(i,id){
 if(!projectIds.includes(i))return;
 substep='';folded=false;pid=i;view='map';step='';side=pid>=2?'inspect':'decision';focus=pid===2?1:pid>=3?2:4;
 if(pid<2)choice=selected()??1;
 if(stageLabels[id])side=id;
 else if(id==='archive')side='archive';
 else if(id!=null){focus=Number(id);if(pid<2)side='detail'}
 render();
}
function labAction(a){
 if(stageAction(a))return true;
 if(['pause','minus','plus','fit','cat'].includes(a))return false;
 if(/^p\d+$/.test(a)){switchProject(+a.slice(1));return true}
 if(a.startsWith('source:')||a.startsWith('reuse:')){
 const [kind,i,id]=a.split(':');
 if(kind==='source')switchProject(+i,id);
 else{
 const title=Array.from(document.querySelectorAll('.result button')).find(b=>b.dataset.act===a).closest('.result').querySelector('b').textContent;
 memory().shared=(memory().shared||'')+'\n引用 · '+projects[i][0]+' / '+title;
 save();tell('已引用到「'+project()[0]+'」的共享笔记');
 }
 return true;
 }
 if(['home','library'].includes(a)){step='';side='';view=a;render();return true}
 if(pid<2)return false;
 const m=setup();
 if(['map','logs','memo'].includes(a)){step='';view=a;side='';focus=pid===2?1:2}
 else if(a.startsWith('work')){
 if([6,7].includes(+a.slice(4)))return true;
 view='map';side='inspect';focus=+a.slice(4);step='';
 }else if(a==='close'){side='';step=''}
 else if(a==='accept'){m.accepted=true;log('确认 v'+m.version+' · '+m.plan);step='';tell('已确认，依赖路径改为实线')}
 else if(a==='authorize'){memory().approved=true;log('模拟授权 2 GPU 小时')}
 else if(a==='archive'||a==='control'){side=a;step=''}
 else if(a==='create'){
 const title=$('#control').value.trim();if(!title){tell('请填写对照方向');return true}
 m.branches.push({title,version:m.version,why:'来自冻结错题集，独立于主路线。'});log('创建对照 · '+title);focus=m.branches.length+9;side='inspect';
 }else if(a==='object'||a.startsWith('restore')){
 if(a.startsWith('restore'))draft=a==='restoreBase'?'按难度重新分层':m.archive[+a.slice(7)].plan;
 else if(step!=='preview')draft=m.plan==='按难度分层'?'按题型分组':'按难度分层';
 focus=1;side='inspect';step='impact';
 }else if(a==='preview'){
 draft=$('#plan').value.trim();if(!draft||draft===m.plan){tell('请填写不同的分组方案');return true}
 step='preview';
 }else if(a==='cancel'){step='';focus=1;side='inspect'}
 else if(a==='apply'&&step==='preview'){
 m.archive.push({version:m.version,plan:m.plan,done:m.done,time:Date.now()});
 m.version++;m.done=0;m.checked=0;m.plan=draft;m.accepted=true;m.running=false;
 log('切换到 v'+m.version+' · '+draft+'。原结果已归档。');step='done';focus=1;side='inspect';
 }else if(a==='rerun'){m.running=true;m.done=1;log('批准新方案模拟重跑')}
 else return true;
 save();render();return true;
}
document.addEventListener('input',e=>{
 if(e.target.id==='annotation'){memory().notes[threadKey(focus)]=e.target.value;save()}
 if(e.target.id==='search'){
 let found=0;document.querySelectorAll('.result').forEach(el=>{el.hidden=!el.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase());if(!el.hidden)found++});
 $('#empty').hidden=found>0;
 }
});
let tick=0;
setInterval(()=>{
 if(paused||document.hidden||!document.hasFocus())return;
 const m=setup();tick++;
 const old=[m.audit,m.done,m.checked].join();
 if(m.audit<50)m.audit++;
 if(!step||step==='done'){
 if(m.version>2&&m.checked<m.archive.at(-1).done)m.checked++;
 if((m.version===2||m.running)&&m.done<20&&tick%15===0)m.done++;
 }
 if(old===[m.audit,m.done,m.checked].join())return;
 save();
 if(view==='home'){article.innerHTML=overview();return}
 if(pid!==2||view!=='map'||stageLabels[side])return;
 draw();
 if(side&&!stageLabels[side]&&!panel.contains(document.activeElement)&&!panel.querySelector('details[open]')&&!['control','archive'].includes(side)&&!['preview','impact'].includes(step)){
 const top=panel.scrollTop;labPanel();panel.scrollTop=top;
 }
},6000);

// Reading and writing belong to the active project and share its evidence.
const stageLabels={reading:'文献调研',writing:'论文写作'};
function stageData(key){
 const m=memory();
 m.stages??={};
 return m.stages[key]??={text:'',links:[]};
}
let substep='',folded=false;
function foldStage(){folded=true;panel.hidden=true;fit()}
function hypothesis(){
 const q=memory().stages?.reading?.question;
 return q?.trim()?`<details open><summary>来自文献调研的假设</summary><p class="extract">${esc(q)}</p>${btn('reading','查看调研依据 ↗','link')}</details>`:'';
}
function stageRail(){
 $('#stages').hidden=view!=='map';
 if(view!=='map')return;
 if(!stageLabels[side]){substep='';folded=false}

 const current=stageLabels[side]?side:'research';
 $('#stages').innerHTML='<b>研究 SOP</b>'+[['reading','文献调研'],['research','研究验证'],['writing','论文写作']]
 .map(([key,label],i)=>`<button data-act="${key}" aria-current="${key===current?'step':'false'}" class="${key===current?'active':''}"><small>0${i+1}</small> ${label}</button>`).join('<i>→</i>');
}
function oldMaterial(key){
 const old=db[key==='reading'?3:7];
 if(!old)return '';
 return [old.shared,...Object.values(old.notes||{}),...Object.values(old.threads||{}).flat().map(t=>[t.q,t.a].join('\n')),...(old.events||[]).map(e=>e.text)].filter(Boolean).join('\n');
}
function stagePanel(){
 if(folded){panel.hidden=true;return}
 if(['screen','question','review'].includes(substep))return stepEditor();

 const data=stageData(side),reading=side==='reading',legacy=oldMaterial(side);
 const refs=readingNotes();
 const candidates=pid>=2?work():nodes();
 panel.hidden=false;
 panel.innerHTML=`<div class="top">${stageLabels[side]}<button data-act="close" aria-label="收起">×</button></div>
 <small>${project()[0]}</small><p>${esc(project()[1])}</p>
 ${reading?`<h3>文献与研究依据</h3><p class="dim">记录来源、支持的假设和还需验证的问题。</p>`:
 `<details open><summary>文献依据</summary><p class="extract">${esc(refs||'尚未整理文献。')}</p>${btn('reading','回到文献调研 →','link')}</details>
 <h3>论文证据 · ${data.links.length}</h3>
 ${data.links.map((item,i)=>{
 const stale=item.version&&item.version!==setup().version;
 return `<div class="citation">${btn(stale?'archive':'source:'+pid+':'+item.id,esc(item.title)+' ↗','link')} ${btn('unlink:'+i,'移除','link')}<br><small>${esc(item.info)}${item.version?' · v'+item.version:''}${stale?' · 历史记录，需重新验证':''}</small></div>`;
 }).join('')}
 <details ${substep==='evidence'?'open':''}><summary>从研究地图选取记录</summary>${candidates.filter(n=>n.tone!=='future'&&!(pid<2&&n.id===0)).map(n=>btn('attach:'+n.id,esc(n.title)+'　＋','row')).join('')}</details>
 <p class="dim">记录为引用时的快照。模拟结果与暂定结论需要独立验证。</p><h3>论文草稿与修订</h3>`}
 <textarea id="stageText" aria-label="${stageLabels[side]}" rows="8" placeholder="${reading?'文献题目、DOI 或链接、主要发现、局限…':'研究问题、方法、结果与局限…'}">${esc(data.text)}</textarea>
 <small>自动保存到当前课题 · 仅本机</small>
 ${legacy?`<details><summary>原有${reading?'综述':'修订'}记录</summary><p class="extract">${esc(legacy)}</p>${btn('importStage','复制到本课题','secondary')}</details>`:''}
 ${reading?btn('sop-screen','筛选与归纳 →','primary'):btn('sop-review','审阅与修订 →','primary')}`;
 panel.scrollTop=0;
 if(substep==='draft')$('#stageText').scrollIntoView?.({block:'center'});
 if(substep==='evidence')panel.querySelectorAll('details')[1]?.scrollIntoView?.({block:'nearest'});
}
function stageAction(a){
 if(a==='close'&&stageLabels[side]){foldStage();return true}
 if(a.startsWith('sop-')){
  substep=a.slice(4);folded=false;render();return true;
 }
 if(a==='research'){switchProject(pid);return true}
 if(stageLabels[a]){substep='';folded=false;side=a;step='';view='map';render();return true}
 if(a==='citeNode'||a.startsWith('attach:')){
 const id=a==='citeNode'?focus:Number(a.split(':')[1]);
 const n=(pid>=2?work():nodes()).find(t=>t.id===id);
 if(!n)return true;
 const data=stageData('writing'),version=pid===2&&[1,2,3,5].includes(id)?setup().version:null;
 if(!data.links.some(t=>t.id===id&&t.version===version&&t.info===n.info)){
 data.links.push({id,title:n.title,info:n.info,version});
 log('论文写作 · 引用 '+n.title);save();
 }
 view='map';step='';side='writing';substep='';folded=false;render();return true;
 }
 if(a.startsWith('unlink:')){
 stageData('writing').links.splice(Number(a.split(':')[1]),1);save();stageMap();stagePanel();return true;
 }
 if(a==='importStage'){
 const data=stageData(side),text=oldMaterial(side);
 if(!data.text.includes(text))data.text=[data.text,text].filter(Boolean).join('\n\n');
 save();stageMap();stagePanel();return true;
 }
 return false;
}
document.addEventListener('input',e=>{
 if(e.target.id==='stageText'||e.target.id==='stepText'){
  stageData(side)[e.target.id==='stageText'?'text':substep]=e.target.value;save();updateStepInfo();
 }
});

function readingNotes(){
 const r=stageData('reading');
 return [r.text,r.screen&&'筛选依据 · '+r.screen,r.question&&'研究假设 · '+r.question].filter(Boolean).join('\n');
}
function stepInfo(){
 const r=stageData('reading'),p=stageData('writing');
 const size=(v,empty)=>v?.trim()?v.trim().length+' 字已记录':empty;
 return {
  sources:size(r.text,'待录入来源'),screen:size(r.screen,'待梳理证据'),question:size(r.question,'待提炼假设'),
  basis:readingNotes()?'已关联调研笔记':'待补调研依据',evidence:p.links.length+' 条引用',
  draft:size(p.text,'待起草'),review:size(p.review,'待审阅')
 };
}
function updateStepInfo(){
 for(const [id,status] of Object.entries(stepInfo())){
  const label=graph.querySelector('[data-step="'+id+'"]');
  if(label)label.textContent=status;
 }
}
function stageMap(){
 const reading=side==='reading';
 const chosen=substep||(reading?'sources':'draft');
 $('#brief').textContent=reading?'从文献中找出可检验的问题，点击节点记录依据。':'文献和实验记录汇入草稿，审阅时可回查每条证据。';
 const list=reading?[
  ['sources','收集文献','read',110,180],
  ['screen','筛选与归纳','check',370,180],
  ['question','提出研究假设','idea',630,180]
 ]:[
  ['basis','文献依据','read',110,108],
  ['evidence','实验记录','train',110,340],
  ['draft','撰写草稿','code',370,224],
  ['review','审阅与修订','check',630,224]
 ];
 const edges=reading?['M198 180H277','M458 180H537']:
 ['M198 108C249 108 225 224 277 224','M198 340C249 340 225 224 277 224','M458 224H537'];
 w=740;h=reading?360:448;
 graph.style.width=w+'px';graph.style.height=h+'px';
 graph.innerHTML=`<svg width="${w}" height="${h}"><defs><marker id="sopTip" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#528170"/></marker></defs>
 ${edges.map(d=>`<path class="sopEdge" d="${d}" marker-end="url(#sopTip)"/>`).join('')}</svg>`+
 list.map(([key,title,icon,X,Y])=>`<button class="node labnode ${chosen===key?'chosen':''}" data-act="${key==='basis'?'reading':'sop-'+key}" style="left:${X-88}px;top:${Y-91}px">
 ${art(icon)}<b>${title}</b><span data-step="${key}"></span></button>`).join('');
 updateStepInfo();
}
function stepEditor(){
 const data=stageData(side);
 const [label,hint,next,action]={
  screen:['筛选与归纳','哪些研究可以比较？记录纳入和排除的理由。','sop-question','提炼假设 →'],
  question:['提出研究假设','说明要检验的变量、预期结果与反例。','research','进入研究验证 →'],
  review:['审阅与修订','逐条核对结论、来源和实验局限。','sop-draft','返回草稿']
 }[substep];
 const source=substep==='review'?data.text:substep==='screen'?data.text:data.screen||data.text;
 const outdated=data.links.filter(t=>t.version&&t.version!==setup().version).length;
 panel.hidden=false;
 panel.innerHTML=`<div class="top">${label}<button data-act="close" aria-label="收起">×</button></div>
 <h3>${esc(project()[0])}</h3>
 <details open><summary>${substep==='review'?'论文草稿':substep==='screen'?'文献来源':'调研笔记'}</summary><p class="extract">${esc(source||'上一步尚未填写。')}</p></details>
 ${substep==='review'?btn('sop-evidence',data.links.length+' 条引用 · '+outdated+' 条历史记录需复核','link'):''}
 <p>${hint}</p><textarea id="stepText" rows="8" aria-label="${label}">${esc(data[substep]||'')}</textarea>
 <small>自动保存到当前课题 · 仅本机</small>${btn(next,action,'primary')}`;
 panel.scrollTop=0;
}
pid=2;focus=1;side='inspect';render();
