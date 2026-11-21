const board = document.getElementById('analogy-board');
const svg = document.getElementById('analogy-links');
const tooltip = document.getElementById('analogy-tooltip');
const analogyDialog = document.getElementById('analogy-dialog');
const ns = 'http://www.w3.org/2000/svg';
let openedAnalogy = null, lastAnalogyControl;
svg.innerHTML = '<defs><marker id="collage-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#78519e"/></marker></defs>';
function highlight(index) {
 document.querySelectorAll('.collage-cutout').forEach(node => node.classList.remove('connected'));
 document.querySelectorAll('.analogy-link').forEach(node => node.classList.remove('selected'));
 if (index == null) return;
 const item = analogies[index];
 [item.source,item.target].forEach(key => document.getElementById('collage-'+key).classList.add('connected'));
 document.getElementById('analogy-link-'+index).classList.add('selected');
}
function openAnalogy(index, control) {
 const item=analogies[index]; openedAnalogy=index;lastAnalogyControl=control;
 document.getElementById('analogy-pair').textContent=item.source+' → '+item.target;
 document.getElementById('analogy-title').textContent=item.title;
 document.getElementById('analogy-prose').textContent=item.text;
 tooltip.textContent='';highlight(index);analogyDialog.showModal();
}
const paths=analogies.map((item,index)=>{
 const group=document.createElementNS(ns,'g');group.id='analogy-link-'+index;
 group.setAttribute('class','analogy-link'+(index===7?' cycle-link':''));
 group.setAttribute('role','button');group.setAttribute('tabindex','0');group.setAttribute('aria-haspopup','dialog');group.setAttribute('aria-label',item.title+': '+item.source+' a '+item.target);
 const hit=document.createElementNS(ns,'path');hit.setAttribute('class','link-hit');
 const line=document.createElementNS(ns,'path');line.setAttribute('class','link-line');line.setAttribute('marker-end','url(#collage-arrow)');
 group.append(hit,line);svg.append(group);
 const preview=()=>{highlight(index);tooltip.textContent=item.title;};
 group.addEventListener('mouseenter',preview);group.addEventListener('focus',preview);
 const reset=()=>{highlight(openedAnalogy);tooltip.textContent='';};
 group.addEventListener('mouseleave',reset);group.addEventListener('blur',reset);
 group.addEventListener('click',()=>openAnalogy(index,group));
 group.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openAnalogy(index,group);}});
 const button=document.createElement('button');button.type='button';button.textContent=item.title;button.addEventListener('click',()=>openAnalogy(index,button));document.getElementById('analogy-options').append(button);
 return {hit,line};
});
function drawLinks(){
 if(!board.clientWidth)return;
 const bounds=board.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${bounds.width} ${bounds.height}`);
 analogies.forEach((item,index)=>{
  const source=document.getElementById('collage-'+item.source).getBoundingClientRect(),target=document.getElementById('collage-'+item.target).getBoundingClientRect();
  const a={x:source.left+source.width/2-bounds.left,y:source.top+source.height/2-bounds.top},b={x:target.left+target.width/2-bounds.left,y:target.top+target.height/2-bounds.top};
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const trim=(r)=>Math.min(r.width/2/Math.max(Math.abs(dx/len),.01),r.height/2/Math.max(Math.abs(dy/len),.01))+10;
  const start=trim(source),end=trim(target);
  const x1=a.x+dx/len*start,y1=a.y+dy/len*start,x2=b.x-dx/len*end,y2=b.y-dy/len*end;
  const bend=(index%2?-1:1)*Math.min(55,len*.15),cx=(x1+x2)/2-dy/len*bend,cy=(y1+y2)/2+dx/len*bend;
  const d=`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;paths[index].hit.setAttribute('d',d);paths[index].line.setAttribute('d',d);
 });
}
document.getElementById('close-analogy').onclick=()=>analogyDialog.close();
analogyDialog.addEventListener('close',()=>{openedAnalogy=null;highlight(null);lastAnalogyControl?.focus({preventScroll:true});});
new ResizeObserver(drawLinks).observe(board);
board.querySelectorAll('img').forEach(img=>img.addEventListener('load',drawLinks));
new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){board.classList.add('revealed');drawLinks();}});},{threshold:.1}).observe(board);
window.addEventListener('resize',drawLinks);
