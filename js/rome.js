// A small shelf echoes Books. The displayed cover still comes from the reading list.
function stockShelf() {
  const shelf = document.querySelector('.home-book');
  if(!shelf || shelf.querySelector('canvas'))return;
  const canvas = document.createElement('canvas');
  canvas.width=224; canvas.height=54; canvas.setAttribute('aria-hidden','true');
  shelf.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  function px(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
  const wine=['#693629','#984b35','#bf6e47'], green=['#3b4a3c','#5e704d','#92935a'],
   blue=['#284044','#3c6260','#668a7a'],russet=['#954626','#c57336','#da9454'],
   sand=['#94673c','#cb9955','#e8b968'],brown=['#59361f','#744730','#a26d3e'];
  function spine(x,w,h,p,style=0) {
    let y=54-h;
    px(x,y+1,w,h,p[0]); px(x+1,y,w-2,h,p[1]);
    px(x+1,y+1,1,h-2,p[2]);px(x+1,y,w-2,1,p[2]);
    for(let b of (style===2?[3,5,h-4,h-6]:[3,h-4])){
      px(x+1,y+b,w-2,1,'#e5b365');px(x+1,y+b+1,w-2,1,p[0]);
    }
    if(style===1){px(x+2,y+7,w-4,8,'#f1ce86');px(x+3,y+9,w-6,1,p[0]);px(x+3,y+11,w-6,1,p[0]);}
    if(style===2){px(x+2,y+9,w-4,8,p[0]);px(x+3,y+12,w-6,2,'#e1ad55');}
  }
  function folio(x,w,y,h,p){
    px(x,54-h-y,w,h,p[0]);px(x,54-h-y,w-1,1,p[2]);px(x+1,54-h-y+1,w-4,h-3,'#edcb8f');
    px(x+1,54-h-y+1,3,h-3,p[1]);px(x+7,54-y-3,w-11,1,'#c39c6b');
  }
  let x=0;
  for(let [w,h,p,k] of [[7,36,wine,0],[8,33,brown,2],[9,37,green,1],[6,29,sand,0],[10,32,wine,2],[8,36,blue,1],[6,34,blue,0]]){spine(x,w,h,p,k);x+=w;}
  folio(56,38,0,8,brown); folio(55,35,8,6,green);folio(59,33,14,7,wine);
  spine(96,7,34,russet,0);spine(103,9,34,brown,1);spine(112,8,39,green,2);
  spine(120,11,42,wine,1);spine(131,7,32,green,0);spine(138,8,35,sand,2);
  // Keep the shelf full when the remote cover is slow or unavailable.
  const cover = shelf.querySelector('img');
  function leaveSpace() { ctx.clearRect(147,0,47,54); }
  if (!cover.complete || !cover.naturalWidth) {
    spine(147,10,36,blue,1);spine(157,6,36,russet);spine(163,9,38,brown,2);
    spine(172,7,32,green,0);spine(179,6,35,green,0);spine(185,9,34,wine,2);
    cover.addEventListener('load',leaveSpace,{once:true});
  }
  spine(195,6,31,sand,0);spine(201,9,34,blue,2);spine(210,8,30,wine,0);spine(218,8,36,brown,1);
}
stockShelf();
document.addEventListener("writingcovers", stockShelf);
