// The landscape stops at the arena floor. The Colosseum and its visitors
// use the original site art and interactions in the foreground.
(() => {
  const sky = document.querySelector('.roman-sky .rome, .landmark .backdrop');
  if (!sky) return;
  const page = document.body.dataset.page;
  const home = page === 'home';
  const g = sky.getContext('2d');
  if (!g) return;
  const compact = matchMedia('(max-width:800px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let w, h, ground, seed, timer;
  const rand = n => Math.floor((seed = (seed * 16807) % 2147483647) / 2147483647 * n);
  function rect(x,y,a,b,color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b));
  }
  function cloud(x,y,s) {
    const base='#f1e5c6',light='#f7efd8';
    for(const [l,t,width,height] of [[-3,-1,42,1],[2,-2,32,1],[6,-4,24,2],[10,-6,12,3],[13,-8,7,4],[15,-9,4,1],[23,-5,4,2],[30,-3,3,1]]) {
      rect(x+l*s,y+t*s,width*s,Math.ceil(height*s),base);
    }
    rect(x+13*s,y-8*s,6*s,1,light);
    rect(x+10*s,y-6*s,3*s,1,light);
    rect(x-9*s,y-1,4*s,1,base);
    rect(x+41*s,y-1,8*s,1,base);
    rect(x+27*s,y+2,5*s,1,light);
  }
  function hills(y,start,stop,color,phase) {
    for(let x=start;x<stop;x+=2) {
      const edge=Math.min(x-start,stop-x);
      const top=Math.max(y+Math.sin(x/16+phase)*4+Math.sin(x/6)*1.6+rand(2),ground-7-edge*.82);
      if (top<ground-7) rect(x,top,2,ground-7-top,color);
    }
  }
  function viaduct(x,y,count) {
    rect(x+count*10,y,2,ground-y-8,'#d3af77');
    for(let j=0;j<count;j++){
      let l=x+j*10;
      rect(l,y,10,3,'#dfbf8e');rect(l,y+1,10,1,'#eed5ab');
      for(let i=0;i<3;i++) {
        rect(l+1,y+3+i,3-i,1,'#dfbe8c');
        rect(l+8+i,y+3+i,2-i,1,'#ccab7a');
      }
      rect(l,y+3,2,ground-y-9,'#e6c793');
      rect(l+2,y+4,1,ground-y-10,'#cba879');
      rect(l-1,y+9,5,1,'#d2ac77');
      rect(l-1,y+14,4,ground-y-20,'#d7b785');
    }
  }
  function cypress(x,y,size,far=false) {
    const [shade,mid,bright]=far?['#b4a36a','#c6b674','#dccc91']:['#696437','#898344','#b1a653'];
    rect(x-1,y-5,2,5,'#9c7145');
    for(let i=0;i<size-3;i++) {
      const sy=y-size+i;
      const t=i/(size-3);
      const r=Math.round(Math.sin(Math.pow(t,1.55)*Math.PI)*size*.086+rand(2)*.55);
      rect(x-r,sy,r*2+1,1,shade);
      rect(x-r,sy,r+rand(2),1,mid);
      if(r>0&&rand(5)>0)rect(x-r,sy,1+rand(2),1,bright);
      if(i%3===0&&r>1)rect(x+1,sy,1,1,mid);
    }
  }
  function pine(x,y) {
    const bark='#866035',brown='#ab8148';
    rect(x-1,y-23,2,24,bark);
    rect(x-1,y-19,1,19,brown);
    rect(x-2,y-1,4,1,bark);
    for(let i=0;i<9;i++) {
      rect(x-2-i,y-17-i,2,2,bark);
      rect(x+1+i,y-18-i,2,2,bark);
    }
    rect(x-4,y-24,1,5,bark);rect(x+6,y-26,1,5,bark);
    for(const [l,t,r] of [[-17,-26,11],[-12,-29,10],[-6,-31,13],[3,-30,9],[10,-27,7],[-3,-26,13]]){
      rect(x+l,y+t+2,r,4,'#7b733e');
      rect(x+l+2,y+t+6,r-4,1,'#72633b');
      rect(x+l+1,y+t+1,r-2,4,'#949048');
      rect(x+l+3,y+t,r-5,3,'#b5ac5a');
      rect(x+l,y+t+2,4,2,'#b5ac5a');
      for(let q=0;q<6;q++) rect(x+l+rand(r),y+t+2+rand(4),1+rand(2),1,['#99964b','#77743b','#c3b661'][rand(3)]);
    }
  }
  function bush(x,y,s) {
    const palette=['#97894a','#b1a354','#c7af65','#d4bb77'];
    for (let i=0;i<s;i++) {
      const a=x+rand(s)-s/2, b=y-rand(Math.max(1,s/3));
      rect(a,b,2+rand(3),y-b+1,palette[rand(3)]);
      rect(a,b,2,1,palette[2+rand(2)]);
    }
  }
  function landscape() {
    seed=264;
    const small=compact.matches;
    w = sky.width = small ? 324 : 400;
    h = sky.height = small ? 116 : 126;
    ground=h-11;
    g.clearRect(0,0,w,h);
    cloud(small?5:15,small?36:39,small ? .72 : 1);
    cloud(w-(small?60:74),30,1.15);
    cloud(w-136,small?43:41,.62);
    hills(ground-32,7,w-7,'#f5e7c5',0);
    hills(ground-26,8,w-10,'#edd6a7',1.8);
    hills(ground-17,6,w-8,'#e7c891',2.2);
    const shift=small?20:0;
    viaduct(w-100+shift,ground-31,small?6:8);
    for(const [x,y,z] of [[36,8,17],[43,9,22],[50,9,13],[w-46,7,18],[w-40,6,24],[w-34,6,15]]) cypress(x,ground-y,z,true);
    for(let x=5;x<w-4;x+=3) {
      const a=Math.min(w-4-x, x-5);
      const r=Math.min(Math.sin(x/17)*2+7+rand(3),a*.45);
      rect(x,ground-r,3,r+rand(3),'#dfbd80');
    }
    for(let i=0;i<50;i++) {
      const x=rand(w-42)+16;
      rect(x,ground+1+rand(3),rand(9)+2,1,'#ecce92');
    }
    for(let j=0;j<92;j++) {
      const x=rand(w-28)+14;
      rect(x,ground-5+rand(7),rand(6)+1,1,['#bd904d','#f4dca0','#e2b672'][rand(3)]);
    }
    pine(small?21:31,ground-5);
    cypress(small?34:50,ground-5,37);
    cypress(w-(small?32:53),ground-4,39);
    cypress(w-(small?20:41),ground-5,29);
    cypress(w-(small?13:31),ground-7,17);
    for (const [x,s] of [[16,9],[23,10],[33,6],[45,13],[55,7],[w-63,12],[w-54,9],[w-44,11],[w-28,6],[w-18,9]])bush(x,ground-4-rand(2),s);
    // irregular paving, thinning to paper at both ends
    for(let i=0;i<30;i++){
      const x=rand(w-85)+32;
      rect(x,ground+rand(7),3+rand(12),1,['#e9cb8c','#f1deaf','#f5e8c8'][rand(3)]);
    }
    for (const x of [4,11,23,51,w-34,w-23,w-10]) {
      rect(x,ground-1,2+rand(4),1,'#b48b4b');
      rect(x+1,ground-2,2,1,'#dbb975');
    }
  }
  // Point-to-point ridgelines keep the open sky and the silhouette of each
  // landmark legible, even when the side margins narrow on a phone.
  function range(points, base, face, shadow) {
    const ridge = points.map(([x,y]) => [Math.round(x*w),Math.round(y*ground)]);
    for (let i=1;i<ridge.length;i++){
      const [x0,y0]=ridge[i-1], [x1,y1]=ridge[i];
      for(let x=x0;x<x1;x++){
        const u=(x-x0)/(x1-x0);
        const top=Math.round(y0+u*(y1-y0)+Math.sin(x*.37)*.7+rand(2));
        const end=ground-4;
        if(top>=end)continue;
        rect(x,top,1,end-top,base);
        const span=Math.min(end-top, Math.round((x1-x0)*.58*(1-u))+2+rand(3));
        if(face&&y1<y0)rect(x,top,1,span,face);
        if(shadow&&y1>y0)rect(x,top,1,span,shadow);
      }
    }
  }

  function olive(x,y,s=1) {
    const dot=(l,t,a,b,color)=>rect(x+l*s,y+t*s,Math.max(1,a*s),Math.max(1,b*s),color);
    const bark='#8f653d';
    dot(-2,-6,4,7,bark);dot(-1,-9,4,4,bark);dot(-1,-4,1,5,'#c69752');
    for(let n=0;n<7;n++) {
      dot(-n*1.5,-7-n,3,2,bark);
      dot(n+1,-8-n,2,2,bark);
    }
    dot(-1,-15,2,6,bark);
    for(const [l,t] of [[-9,-14],[6,-14],[0,-15],[-6,-18],[3,-19],[-1,-21]]){
      dot(l-5,t,11,4,'#7c804a');dot(l-3,t+3,7,2,'#697349');
      dot(l-4,t-2,9,4,'#9ea15c');dot(l-2,t-3,5,2,'#b9b66d');
      for(let k=0;k<10;k++)dot(l-4+rand(8),t-2+rand(5),1+rand(2),1,['#78804b','#9c9e5f','#ccbd71'][rand(3)]);
    }
  }
  function town(a,b,y) {
    for(let x=Math.round(a);x<b;x+=4+rand(7)){
      const top=y-rand(5), size=5+rand(6),t=3+rand(4);
      rect(x,top,size,t,'#e4bf88');rect(x,top,size-2,t-1,'#f6dca4');
      rect(x+1,top-1,size-1,1,'#cf8f62');rect(x+2,top-2,size-4,1,'#deb27a');
      rect(x+1,top+1,1,2,'#be865c');
      if(size>=8)rect(x+4,top+1,1,2,'#d5a46d');
    }
  }
  function stones(a,b,y) {
    for(let x=Math.round(a);x<b;){
      const n=rand(6)+4;
      rect(x,y,n,4,'#b58954');rect(x,y,n-1,3,'#d3aa70');rect(x,y,n,1,'#f3d496');
      if(n>6)rect(x+1,y+1,2,1,'#ebc185');
      x+=n;
    }
  }
  function footpath(peru) {
    const light=peru?'#dcc98c':'#ebcd91',dark=peru?'#b4a471':'#cf9f61';
    for (let x=6;x<w-6;x+=2) {
      const edge=Math.min(x-5,w-5-x);
      const height=Math.min(7+rand(3)+Math.sin(x/14)*1.6,edge*.35);
      rect(x,ground-height,2,height+rand(2),light);
    }
    for(let i=0;i<138;i++){
      const x=rand(w-32)+14;
      rect(x,ground-5+rand(6),rand(5)+1,1,[dark,light,'#f3db9e'][rand(3)]);
    }
    for(let i=0;i<55;i++){
      const x=rand(w-65)+26;
      rect(x,ground+rand(5),rand(8)+2,1,[light,'#f3dfad','#f6e9c5'][rand(3)]);
    }
  }
  function tuft(x,y) {
    rect(x-1,y-2,4,2,'#7f8449');
    rect(x-3,y-4,2,2,'#abb264');rect(x+3,y-3,2,2,'#9a9447');
    rect(x,y-5,1,4,'#a5a85c');rect(x+1,y-4,1,3,'#7a7d40');
  }

  function indexView() {
    const small=sky.clientWidth<620;
    w=sky.width=small?324:400;
    h=sky.height=Math.round(w*sky.clientHeight/sky.clientWidth);
    const art=sky.parentNode.querySelector('.monument');
    ground=Math.round(w*art.offsetHeight/sky.clientWidth)-2;
    const a=Math.round((w-w*art.offsetWidth/sky.clientWidth)/2),b=w-a;
    const f=ground;
    seed=9284;
    const size=small ? .71:1;
    const pin = Math.round((sky.clientWidth<=580?17:20)*w/sky.clientWidth);
    const room = a-pin;
    // Keep darker tree trunks and foliage out of the pin's silhouette.
    const garden = x => Math.round((b+pin)+room*x);
    const layouts = {
      projects: [13,.38, .95, 70,.27,1.08],
      writings: [19,.31, 1.15,58,.4,.83],
      books:    [10,.43, .81, 66,.32,1.12],
      photos:   [12,.28, .82, 56,.34,.75],
      contact:  [16,.26, 1.04, 62,.24,.89]
    };
    const [x1,y1,s1,x2,y2,s2]=layouts[page];
    cloud(x1,f*y1,s1*size);
    cloud(w-x2*size,f*y2,s2*size);
    if(!small&&page==='projects')cloud(w-124,f*.34,.51);
    if(!small&&page==='writings')cloud(78,f*.43,.52);
    if (page==='photos') {
      range([[.015,.99],[.085,.53],[.119,.59],[.19,.22],[.27,.62],[.32,.49],[.46,.86],[.59,.46],[.64,.54],[.762,.2],[.795,.43],[.84,.37],[.9,.71],[.94,.57],[.985,1]],'#e1d9b2','#eee4c8','#d3cba4');
      range([[.04,1],[.112,.61],[.14,.67],[.235,.43],[.36,.82],[.52,.62],[.575,.8],[.684,.46],[.78,.73],[.888,.46],[.926,.74],[.987,1]],'#c0c095','#dad2a4','#b3b892');
      for(const [x,level,len] of [[.074,.67,46],[.103,.7,52],[.72,.58,60],[.765,.61,26],[.849,.765,38],[.883,.79,29]]){
        rect(w*x,f*level,len,1,'#efe8cf');rect(w*x+8,f*level-1,len*.46,1,'#ede5cb');
      }
      range([[.02,1],[.065,.76],[.136,.87],[.16,.77],[.4,.96],[.65,.8],[.703,.735],[.85,.87],[.91,.72],[.98,1]],'#9caa76','#bebd7d','#839773');
      // Wisps of cloud hug the lower ridges below the ruins.
      for(let x=14;x<a+12;x++) {
        const y=Math.round(f-11-(x/a)*9+Math.sin(x/11)*4+rand(2));
        rect(x,y,1,f-3-y,'#a8a865');
        if(x%5===0)rect(x,y-2,2,4,'#b5b573');
        if(x%2===0)rect(x,y+rand(3)+3,3,1,'#cbbe7b');
        if(x%3===0)rect(x,y+rand(2)-1,3,1,'#969d59');
      }
      rect(a*.45,f-26,a*.66,1,'#eae4c4');
      rect(a*.52,f-27,a*.26,1,'#eae4c4');
      for(let x=14;x<a-6;x+=7+rand(5))bush(x,f-7-rand(3),8);
      footpath(true);
      for(const x of [18,a-5,garden(.45),w-17])bush(x,f-5,9);
      for(const x of [11,24,a-6,garden(.5),w-14])tuft(x,f-1);
    } else if(page==='contact') {
      // Delphi sits between steep rocky shoulders, above an olive valley.
      range([[.011,1],[.065,.5],[.11,.38],[.132,.48],[.18,.32],[.255,.61],[.3,.51],[.47,.83],[.67,.57],[.727,.65],[.805,.32],[.84,.43],[.88,.28],[.906,.39],[.949,.56],[.99,1]],'#eed5a1','#f6e8c6','#e1c18d');
      range([[.045,.98],[.087,.6],[.13,.68],[.24,.49],[.39,.88],[.66,.77],[.74,.58],[.809,.71],[.9,.54],[.978,1]],'#d3b47f','#e9c891','#c6a875');
      hills(f-18,9,w-9,'#d2bd76',1.8);
      for(let x=14;x<w-12;x+=3) {
        const r=Math.min(x-12,w-10-x,rand(5)+7);
        rect(x,f-r-4,4,r,'#b9ad65');
      }
      footpath();
      cypress(a*.44,f-5,Math.min(36,f*.48));
      cypress(a*.62,f-5,24);
      olive(a*.88,f-5,.74);
      if(room>44){
        cypress(garden(.24),f-7,26,true);
        cypress(garden(.36),f-8,31,true);
      }
      olive(garden(.64),f-5,Math.min(1.06,room*.018));
    } else {
      hills(f-33,10,w-10,'#f4e6c3',2.6);
      hills(f-25,8,w-9,'#eed7aa',1.8);
      if(page==='projects'){
        range([[.05,1],[.14,.73],[.173,.78],[.25,.6],[.4,.9],[.67,.83],[.776,.66],[.813,.48],[.905,.865],[.977,1]],'#e6c992','#ead19d','#dbbb89');
        town(a*.48,a,f-19);
        town(b,w-45,f-17);
        hills(f-16,10,w-10,'#ddbe83',0);
        footpath();
        cypress(a-6,f-7,28,true);cypress(a-13,f-8,21,true);
        olive(a*.48,f-4,small ? .82:1.22);
        cypress(garden(.73),f-6,24);
        cypress(garden(.59),f-5,36);
        if(room>46)olive(garden(.27),f-5,.78);
      } else if(page==='books'){
        town(26,a,f-20);town(b-6,w-30,f-18);
        hills(f-16,10,w-11,'#e3c88c',0);
        cypress(19,f-6,24,true);
        cypress(a-8,f-5,40);cypress(a-16,f-6,30);
        if(room>46){
          cypress(garden(.24),f-6,32);
          cypress(garden(.36),f-6,26);
        }
        footpath();
        stones(19,a+1,f-10);stones(b-2,w-21,f-9);
        olive(29,f-4,.88);
        olive(garden(.62),f-4,Math.min(.94,room*.018));
      } else {
        hills(f-20,9,w-9,'#e7c891',2.2);
        viaduct(21,f-27,Math.ceil((a-19)/10));
        cypress(a-12,f-5,26,true);
        if(room>48){cypress(garden(.18),f-6,25,true);cypress(garden(.28),f-5,18,true);}
        footpath();
        cypress(24,f-4,31);cypress(34,f-4,21);
        if(room>39)pine(garden(.61),f-4);
        else {
          cypress(garden(.51),f-6,28);
          cypress(garden(.73),f-5,20);
        }
      }
      for(const x of [15,26,a-9,a-2,garden(.42),garden(.68),w-15])bush(x,f-4-rand(2),6+rand(5));
      for(const x of [8,a-13,garden(.37),w-14])tuft(x,f-1);
    }
    for(let k=0;k<26;k++){
      const x=rand(w-30)+15;
      rect(x,f+1+rand(4),rand(6)+2,1,'#f3e0b6');
    }
    sky.classList.add('ready');
  }
  function bird(x,y,phase) {
    const c='#97673c';
    const dy=[-2,-2,-1,-1,-2,-2,-2,-2][phase%8];
    rect(x,y,1,1,c);rect(x-1,y-1,1,1,c);rect(x+1,y-1,1,1,c);
    rect(x-3,y+dy,2,1,c);rect(x+2,y+dy,2,1,c);
  }
  function draw() {
    clearInterval(timer);
    if (!sky.clientWidth) return;
    if (home) landscape();
    else indexView();
    const flock=home ? [[24,22,1],[36,16,3],[w-126,18,2],[w-113,10,0],[w-101,15,5]]
      : {
          projects:[[29,16,2],[40,10,4],[w-61,11,0],[w-50,6,3]],
          writings:[[21,8,1],[33,14,4],[w-51,18,2],[w-39,10,0],[w-29,15,5]],
          books:[[21,19,2],[33,12,5],[42,16,0],[w-43,8,1],[w-32,13,0]],
          photos:[[26,8,2],[w-51,10,3],[w-39,14,0]],
          contact:[[44,8,0],[w-40,6,4],[w-28,10,1]]
        }[page];
    const still = g.getImageData(0,0,w,60);
    function fly(){
      const t= reduced.matches?0:performance.now()/1000;
      const flutter=Math.floor(t*4);
      g.putImageData(still,0,0);
      for (const [x,y,k] of flock) {
        bird(x+5*Math.sin(t*.31+k*.28),y+2*Math.sin(t*.55+k),flutter+k);
      }
    }
    fly();
    if(!reduced.matches&&!document.hidden)timer=setInterval(fly,230);
  }
  reduced.addEventListener('change',draw);
  if (home) compact.addEventListener('change',draw);
  else new ResizeObserver(draw).observe(sky);
  document.addEventListener('visibilitychange',draw);
  draw();
})();
