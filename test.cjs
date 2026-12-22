const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('assert');
function boot(data){
 const win=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'http://localhost',runScripts:'outside-only'}).window;
 if(data)win.localStorage.setItem('pixel.lab.v1',data);
 const original=win.setInterval.bind(win);
 win.setInterval=(fn,ms)=>{if(ms===6000){win.labTick=fn;return 0}return original(fn,ms)};
 win.document.hasFocus=()=>true;
 Object.defineProperty(win.document,'hidden',{value:false});
 win.eval(fs.readFileSync('app.js','utf8')+'\n'+fs.readFileSync('lab.js','utf8'));return win;
}
let win=boot(),q=s=>win.document.querySelector(s),c=a=>q('[data-act="'+a+'"]').click(),submit=()=>q('form').requestSubmit();
function record(i,set){
 c('n'+i);c('record');
 for(const [key,value] of Object.entries({set,c0:344,c1:340,c2:350,cost:2,why:'test'}))q('[name='+key+']').value=value;
 submit();
}
(async()=>{
 for(const id of [2,0,1,4,5,6]){
  c('home');c('p'+id);
  for(const [stage,title] of [['reading','筛选与归纳'],['writing','审阅与修订'],['research',null]]){
   q('#stages [data-act='+stage+'] small').click();
   assert.equal(q('#stages [aria-current=step]').dataset.act,stage);
   if(title){
    assert(q('#graph').textContent.includes(title));
    c('close');win.labTick();assert(q('aside').hidden);assert(q('#graph').textContent.includes(title));
   }else assert(!q('#graph [data-step]'));
  }
 }
 c('home');c('p2');c('reading');
 q('#stageText').value='分组依据';q('#stageText').dispatchEvent(new win.Event('input',{bubbles:true}));
 c('sop-screen');assert(q('aside').textContent.includes('分组依据'));
 c('sop-question');q('#stepText').value='变量是否平衡';q('#stepText').dispatchEvent(new win.Event('input',{bubbles:true}));
 c('research');assert(q('aside').textContent.includes('变量是否平衡'));c('work2');c('citeNode');
 c('sop-review');assert(q('#stepText'));c('sop-draft');assert(q('aside').textContent.includes('分组依据'));assert(q('.citation').textContent.includes('预实验'));
 c('research');c('object');assert.equal(win.document.querySelectorAll('.labnode.impact').length,2);
 c('preview');assert.equal(win.document.querySelectorAll('.future.labnode').length,2);
 c('cancel');c('object');c('preview');c('apply');c('writing');assert(q('.citation').textContent.includes('需重新验证'));c('archive');assert(q('aside').textContent.includes('12 组保留'));
 c('restore0');c('preview');c('apply');c('work4');q('[name=ask]').value='控制变量';q('[data-talk]').requestSubmit();assert(q('.talk').textContent.includes('混杂'));
 c('library');c('reuse:0:2');c('memo');assert(q('#shared').value.includes('提示优化'));
 c('home');assert.equal(win.document.querySelectorAll('.tile').length,6);assert(!q('[data-act=p3]')&&!q('[data-act=p7]'));
 for(let i=4;i<7;i++){c('p'+i);c('work2');if(i===4)c('authorize');c('home')}
 c('p0');c('reading');assert.equal(q('#stageText').value,'');c('research');c('n2');c('verify');await new Promise(r=>setTimeout(r,1800));assert(q('.proof').textContent.includes('算术一致'));
 c('merge');submit();assert(q('[data-act=n5]'));c('split');submit();assert(q('[data-act=n7]'));
 record(6,'D1');record(7,'D2');assert(!q('[data-act=merge]'));
 c('decision');c('confirm');assert(q('[data-act=n8]'));record(8,'D1');c('merge');assert.equal(q('select').options.length,1);
 q('[name=first]').value='joint';submit();assert(q('[data-act=n9]'));
 const saved=win.localStorage.getItem('pixel.lab.v1');win.close();win=boot(saved);c('library');c('source:2:reading');assert.equal(q('#stageText').value,'分组依据');c('home');c('p0');c('n9');assert(q('aside').textContent.includes('降低成本'));
 c('home');c('p1');assert(!q('[data-act=n5]'));c('n3');assert(q('.proof').textContent.includes('1041'));
 win.close();console.log('OK');
})();
