const q=s=>document.querySelector(s),menu=q('dialog'),openMenu=q('header button'),hero=q('.hero');
function update(){q('header').classList.toggle('solid',!hero||scrollY>70)}
update();addEventListener('scroll',update,{passive:true});
openMenu.onclick=()=>{menu.showModal();openMenu.setAttribute('aria-expanded','true')};
menu.onclose=()=>openMenu.setAttribute('aria-expanded','false');
menu.onclick=e=>{if(e.target.closest('a,button')||e.clientX>menu.offsetWidth)menu.close()};
if(hero){
const stack=q('.stack'),slides=[['Am Fenster',q('.album p').textContent],['Im Café','An kleinen Marmortischen sitzen Sie zwischen dunklem Walnussholz und cremefarbenen Vorhängen.'],['An der Theke','Hinter der Verkaufstheke gibt ein kleines Fenster den Blick in die Backstube frei.'],['In der Backstube','Jeden Morgen rollen wir unsere Croissants von Hand.']];
let n=0,x;
function move(d){n=(n+d+4)%4;if(d>0)stack.append(stack.firstElementChild);if(d<0)stack.prepend(stack.lastElementChild);
[...stack.children].forEach((el,i)=>el.setAttribute('aria-hidden',String(i!==0)));
q('.album h2').textContent=slides[n][0];q('.album p').textContent=slides[n][1];q('.album span').textContent='0'+(n+1)+' / 04'}
move(0);document.querySelectorAll('.album button').forEach((b,i)=>b.onclick=()=>move(i?1:-1));stack.onpointerdown=e=>{x=e.clientX;stack.setPointerCapture(e.pointerId)};stack.ondragstart=()=>false;stack.onpointerup=e=>{if(Math.abs(x-e.clientX)>35)move(x>e.clientX?1:-1)}
}
if(hero){
const grid=q('.grid'),steps=()=>grid.children[1].offsetLeft-grid.children[0].offsetLeft;
let current=0;const sync=()=>{current=grid.scrollLeft+grid.clientWidth>=grid.scrollWidth-2?5:Math.round(grid.scrollLeft/steps());q('.controls span').textContent='0'+(current+1)+' / 06'};
grid.addEventListener('scroll',sync);document.querySelectorAll('.controls button').forEach((el,i)=>el.onclick=()=>{current=(current+(i?1:5))%6;grid.scrollTo({left:steps()*current})})
}