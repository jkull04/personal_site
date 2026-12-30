// A side-on port in integer pixels. The two shipping lanes move independently.
(() => {
  const canvas = document.getElementById('harbor');
  const button = document.getElementById('motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const background = document.createElement('canvas');
  const front = canvas?.getContext('2d');
  let g, w, h, tide, narrow, seed, time = 0, last = 0, timer;
  let still = reduce.matches;
  const rand = n => Math.floor(((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296) * n);
  const round = Math.round;
  const box = (x,y,a,b,color) => {
    g.fillStyle = color;
    g.fillRect(round(x),round(y),round(a),round(b));
  };
  function line(x,y,x2,y2,color,p=1) {
    const n = Math.max(Math.abs(x2-x),Math.abs(y2-y),1);
    for (let i=0;i<=n;i++) box(x+(x2-x)*i/n,y+(y2-y)*i/n,p,p,color);
  }
  function shape(color, ...rows) {
    for (const [x,y,a,b=1] of rows) box(x,y,a,b,color);
  }
  const cell=document.createElement('canvas');
  cell.width=256;cell.height=96;
  function at(x,y,draw,scale=1,mirror=false) {
    if(scale!==1) {
      // Transform a sprite as a whole to avoid translucent seams on smaller phones.
      const dst=g;
      g=cell.getContext('2d');
      g.resetTransform();g.clearRect(0,0,256,96);g.translate(96,72);draw();g=dst;
      g.save();g.translate(round(x),round(y));if(mirror)g.scale(-1,1);
      g.imageSmoothingEnabled=false;
      g.drawImage(cell,round(-96*scale),round(-72*scale),round(256*scale),round(96*scale));
      g.restore();
    } else {
      g.save();g.translate(round(x),round(y));if(mirror)g.scale(-1,1);
      draw();g.restore();
    }
  }
  function cloud(x,y,size=1,flip=false) {
    at(x,y,()=>{
      shape('#cce6f4', [2,0,68,1],[9,1,46],[11,-2,53,2],[20,-5,38,4],[24,-10,17,6],[40,-7,9,5],[56,-3,7]);
      shape('#fafdff',[-4,-1,13],[0,-2,16],[5,-4,18,2],[9,-6,10,3],[14,-9,13,8],
        [20,-12,22,8],[22,-15,18,7],[26,-18,10,8],[28,-19,6],[37,-16,2],[40,-13,2],
        [42,-10,6,5],[46,-8,5,4],[50,-6,6,4],[55,-5,4,3],[58,-3,4],[58,-2,8],[69,-1,8],[80,-1,3],
        [21,-5,14,3],[16,-3,12,2],[31,-5,9],[45,-4,8],[4,-1,19],[31,-1,8]);
      shape('#eaf6fc',[15,-1,14],[25,-2,14],[28,-4,9],[39,-8,4,3],[36,-6,9,2],[47,-5,7,3],[53,-3,7],[62,-1,5]);
    },size,flip);
  }
  function gull(x,y,c) {
    shape(c,[x-4,y-1,2],[x-2,y,2],[x,y+1,1],[x+1,y,2],[x+3,y-1,2]);
  }
  function city() {
    // Far shore and two ranges of buildings.
    for (let layer=0;layer<2;layer++) {
      let x=-8;
      const tones=layer?['#87b4ca','#9ac2d5','#a2c8d9']:['#badbe9','#c1dfed','#b0d4e6'];
      while(x<w) {
        const m=x/w;
        const profile=Math.max(0,1-Math.abs(m-.27)*6,1-Math.abs(m-.71)*7);
        const wid=3+rand(8), ht=2+rand(5)+round(profile*rand(layer?8:15));
        const y=tide-ht, col=tones[rand(tones.length)];
        box(x,y,wid,ht,col);box(x,y,2,ht,layer?'#aed1e1':'#cbe6f2');
        if (ht>=9) {
          box(x+1,y-1,wid-3,2,col);
          if (!rand(3))box(x+2,y-3,1,3,col);
          if(layer)for(let j=2;j<ht-2;j+=3)box(x+1,y+j,wid-2,1,'#9fc6d9');
        }
        x+=wid+rand(3)-1;
      }
    }
    box(0,tide-2,w,2,'#73a4ba');
    for(let i=0;i<w;i+=4+rand(5))box(i,tide-2,rand(5)+1,1,'#97c4d8');
    if (narrow) return;
    // Cable bridge, partially lost in sea haze.
    const x=round(w*.415), span=Math.min(82,round(w*.14)), y=tide-8;
    const paint='#8dbacf';
    for(let j=-round(span*.65);j<=round(span*1.62);j++){
      const k=j<0?-j:j>span?j-span:Math.min(j,span-j);
      const dy=round(16*(1-(Math.min(1,k*2/span)-1)**2));
      box(x+j,y-19+dy,1,1,paint);
      if(j%5===0)box(x+j,y-19+dy,1,19-dy,paint);
    }
    for (const tx of [x,x+span]) {
      box(tx-1,y-22,3,30,paint);box(tx-1,y-22,1,28,'#accfdf');
      box(tx-1,y-23,3,1,'#84b0c7');box(tx-2,y-18,5,1,paint);
    }
    box(x-round(span*.66),y,round(span*2.3),2,'#80adc3');
    box(x-round(span*.66),y,round(span*2.3),1,'#a1c6d8');
  }
  const crates=[
    ['#e87c46','#ffae62','#bd4c34','#93392e'],
    ['#3c8398','#74b7be','#24637e','#184961'],
    ['#eebd5d','#ffe391','#cd8a3e','#915438'],
    ['#c54d36','#ee7c51','#9d3831','#793132'],
    ['#6da79a','#95cbb5','#418281','#2e656e'],
    ['#f2dfaf','#fff3d4','#d1b88d','#947a61'],
    ['#466995','#7292af','#325176','#243958']
  ];
  function boxcar(x,y,index,a=10,b=5) {
    const [base,top,rib,shadow]=crates[index];
    box(x,y,a,b,shadow);box(x,y,a-1,b-1,base);
    box(x,y,a-1,1,top);box(x+a-2,y+1,1,b-2,rib);
    for(let j=1;j<a-2;j+=2)box(x+j,y+1,1,b-2,rib);
  }
  function crane(x,y,height,faded,hoist=12) {
    const dark=faded?'#678fa2':'#894536',steel=faded?'#81acbb':'#c75936',lit=faded?'#b4d1d8':'#f59051';
    const point=(a,b)=>[round(x+a*height/60),round(y+b*height/60)];
    const bar=(a,b,c,d,col,s=1)=>line(...point(a,b),...point(c,d),col,s);
    const r=(a,b,c,d,col)=>box(...point(a,b),Math.max(1,c*height/60),Math.max(1,d*height/60),col);
    bar(-38,-38,0,-59,dark);bar(-25,-38,0,-59,steel);bar(0,-59,23,-38,dark);
    bar(0,-59,8,-38,steel,2);bar(0,-59,-2,-39,steel,2);
    r(-1,-60,3,2,lit);r(0,-63,1,3,dark);
    bar(-4,-37,-10,-1,dark,3);bar(-4,-37,-10,-1,lit,1);bar(-3,-37,-9,-1,steel,1);
    bar(8,-37,17,-1,dark,3);bar(8,-37,17,-1,steel,2);
    bar(-7,-21,11,-21,steel,2);bar(-6,-23,7,-37,steel);bar(-4,-37,11,-22,dark);
    r(-11,-3,6,3,dark);r(15,-3,6,3,dark);
    r(-40,-39,65,4,dark);r(-40,-39,65,3,steel);r(-40,-39,65,1,lit);
    r(-39,-40,63,1,steel);r(12,-43,10,5,dark);r(12,-43,9,4,lit);r(13,-42,9,3,steel);
    r(-3,-43,7,5,steel);r(-4,-43,8,1,lit);r(-2,-42,5,2,dark);
    r(-25,-35,5,2,dark);r(-24,-33,1,hoist,dark);r(-21,-33,1,hoist,dark);r(-25,-33+hoist,6,2,steel);
    r(-2,-34,3,4,lit);r(-2,-33,2,2,dark);
    for(let n=-37;n<24;n+=5)r(n,-38,2,1,dark);
  }
  function dock() {
    const base=tide+2;
    const x=w-(narrow?34:round(Math.min(92,w*.16)));
    if(!narrow)crane(x+5,base,42,true);
    crane(x+(narrow?11:32),base,narrow?40:58,false);
    if(!narrow)crane(x+69,base,49,false);
    box(x-9,base-2,w-x+9,4,'#425f70');box(x-9,base-2,w-x+9,1,'#e2c698');
    for (let i=x-6;i<w;i+=8) {
      const rows=1+rand(i>x+44?3:2);
      for(let j=0;j<rows;j++)boxcar(i,base-6-4*j,[1,4,5,3,0,6][rand(6)],8,4);
      box(i,base,2,3,'#28465d');
    }
    for(let i=0;i<36;i++)box(x-10+rand(w-x+11),base+3+rand(4),rand(7)+1,1,'#62a2bc');
  }
  function light() {
    const navy='#334f64',stone='#536d7c',roof='#b34230',copper='#e66539',sun='#ffbb73';
    // Breakwater.
    shape(navy,[-60,-6,70,8],[-30,-4,52,6],[-10,-2,40,4],[13,0,24,2],[31,1,12,1]);
    for(let i=-58;i<29;i+=3+rand(5)){
      const rise=round(Math.max(2,10-(Math.max(0,i)+1)*.3));
      box(i,-rise,8,rise,stone);box(i,-rise,6,2,'#879a98');
      box(i+rand(3),-rise+2,3,3,'#708893');
    }
    for (let i=-56;i<=18;i+=4) {
      const rise=8+rand(4);
      box(i,-rise,5,5,'#5a8071');box(i,-rise,4,2,'#94a56c');box(i,-rise+3,3,2,'#456c64');
    }
    // Keeper's house.
    shape('#fcf0d6',[-26,-17,19,6],[-16,-20,6,6]);
    shape('#c4c9bd',[-26,-16,11,5],[-8,-16,4,5]);
    shape(roof,[-28,-18,14,2],[-26,-20,14,2],[-24,-22,12,2],[-10,-20,2,2],[-8,-18,2,2]);
    shape(copper,[-24,-22,13],[-26,-20,2],[-28,-18,2],[-11,-21,2]);
    shape(navy,[-24,-15,2,2],[-19,-15,2,2],[-13,-15,2,4],[-23,-24,2,3]);
    // Lantern room, red roof and tapered striped tower.
    for (let j=0;j<29;j++) {
      const a=3+Math.floor(j/10),stripe=(j>=10&&j<17);
      box(-a,j-38,2*a+1,1,stripe?roof:'#c1cfd1');
      box(-a+2,j-38,2*a-1,1,stripe?copper:'#fff7df');
      box(-a,j-38,1,1,stripe?'#8c3b30':'#91aebe');
    }
    shape(navy,[-1,-14,2,5],[-1,-21,1,2],[-1,-27,1,2],[-1,-34,1,2],[-5,-40,11,2],[-6,-43,13],[-6,-42,1,2],[6,-42,1,2],[-3,-47,7,7],[-4,-48,9,2],[0,-54,1,4]);
    shape('#fff3bc',[-2,-46,2,5],[1,-46,2,5]);
    shape(sun,[-2,-44,2,2],[1,-44,2,2]);
    shape(roof,[-4,-49,9],[-2,-51,5,2],[0,-52,1],[-5,-39,11]);
    shape(copper,[-1,-51,3],[0,-50,3],[1,-49,3]);
    for(let i=-46;i<25;i+=5)box(i,3+rand(4),rand(9)+2,1,'#61a3b7');
    shape('#f5fcfa',[-35,2,13],[-23,3,7],[6,2,11],[31,2,16],[28,3,6]);
  }
  function paintPort() {
    g=background.getContext('2d');seed=1377;
    if(!narrow) {
      at(0,0,()=>{
        cloud(-16,tide-56,w<500?1.08:1.48);cloud(w-11,tide-68,w<500?1.08:1.36,true);
        cloud(round(.14*w),tide-34,.75,true);cloud(w*.70,tide-35,.8);
        cloud(-41,tide-23,2,true);cloud(w-90,tide-23,1.65);
        if(w>520){cloud(53,tide-72,.48);cloud(w-78,tide-44,.75,true);}
        gull(w*.20,tide-53,'#638da5');gull(w*.20+14,tide-47,'#6b94ab');gull(w*.20-9,tide-45,'#85a8b9');
        gull(w*.775,tide-45,'#789db3');gull(w*.775-10,tide-50,'#658ca6');
      });
    } else {
      cloud(-13,tide-33,.83);cloud(w-7,tide-35,.8,true);
      gull(.29*w,tide-39,'#638da5');gull(.29*w+11,tide-35,'#799db4');
    }
    city();
    box(0,tide,w,h-tide,'#81c5dd');
    box(0,tide,w,4,'#99d0e2');box(0,tide+4,w,1,'#76b9d3');
    box(0,tide+14,w,h-tide-14,'#77bdd8');box(0,tide+25,w,h-tide-25,'#6eb4d0');
    for(let j=tide;j<h;j+=1) {
      for (let i=rand(30)-20;i<w;i+=9+rand(35)) {
        const c=['#a8ddef','#9ad6eb','#86cbe2','#61aac7','#5ba4c1','#7cbfd7'][rand(6)];
        box(i,j,2+rand(14),1,c);
        if(rand(4)===0)box(i+9,j-1,rand(6)+2,1,c);
      }
    }
    dock();
    at(narrow?15:Math.min(59,w*.093),tide+5,light,narrow?.71:1);
    // A marked channel entrance.
    if(!narrow)at(w*.84,tide+18,()=>{
      shape('#497f9d',[-6,1,13],[-3,3,4]);shape('#b54831',[-3,-3,7,3],[-2,-5,5,2],[-1,-9,3,4]);
      shape('#ff9351',[-2,-3,5],[0,-8,1,3],[0,-11,1]);
      shape('#fffae8',[-1,-6,3],[-5,0,3],[3,0,4]);
    });
    g=front;
  }
  const hull='#193a52', rim='#102f44', white='#fff7e2', red='#bb432f';
  function wake(width,phase) {
    const t=Math.floor(time*4)+phase;
    seed=419+Math.floor(t/2);
    for(let i=0;i<19;i++){
      const a=rand(24);
      box(-a-2,rand(5)-2,rand(9)+1,1,a>13?'#b4e3ef':'#f6feff');
    }
    box(2,0,width-6,2,'#4485a5');
    for(let i=0;i<19;i++){
      const x=rand(width-11);
      box(x,1+rand(4),rand(11)+2,1,['#5699b5','#9ed9e9','#478aa7'][rand(3)]);
    }
    shape('#f1fcfa',[0,0,7],[8,1,7],[width-6,0,9],[width-10,1,6],[width,-1,4], [width-2,-2,3]);
  }
  function liner(variant) {
    const colors=variant?[4,5,3,4,0,1,2,4,5,6,0,1,0,6,4,5,1]:[3,1,2,6,5,0,4,3,0,2,1,4,0,5,3,1,3];
    // Twin funnels, bridge wings and radar.
    shape(hull,[5,-25,5,16],[11,-25,2,10],[15,-27,1,6],[18,-33,1,8],[15,-30,7],[17,-32,3],[100,-19,1,12],[98,-17,4]);
    shape('#d8623d',[5,-23,5,5],[19,-33,3,2],[100,-20,1]);
    shape('#ffb368',[8,-23,2,5],[21,-33,2]);
    shape('#aec6cc',[10,-23,13,14],[8,-26,17,4]);
    shape(white,[14,-23,9,14],[9,-26,16,4],[12,-28,10,2],[8,-22,17,1],[10,-19,14,1],[10,-16,14,1]);
    box(8,-27,17,1,hull);box(9,-25,15,2,'#336580');
    for(let i=11;i<24;i+=3)box(i,-25,1,2,'#dcecea');
    for (const y of [-21,-18,-15])for (const x of [12,15,18,21])box(x,y,1,1,hull);
    box(8,-14,5,3,'#e16936');box(7,-14,3,2,'#f6a34f');
    box(1,-11,104,3,'#a4afaa');
    for(let i=0;i<7;i++)for(let j=0;j<(variant?[2,2,3,3,2,2,2]:[3,3,2,3,3,2,2])[i];j++){
      boxcar(25+i*10,-15-j*5,colors[(i*7+j*4)%colors.length]);
    }
    boxcar(1,-15,1,7,5);boxcar(16,-15,4,8,5);
    const top=variant?'#235b63':hull;
    shape(rim,[0,-10,110,3],[2,-7,106,3],[5,-4,101,2],[7,-2,96,2],[96,-13,17,4]);
    shape(top,[0,-10,110,3],[2,-7,106,2],[4,-5,101,1],[96,-13,17,3],[94,-11,16,1]);
    shape('#3a6176',[0,-10,97],[96,-13,17],[91,-9,14],[96,-8,8],[3,-8,15]);
    shape(red,[5,-3,99,2],[7,-1,95],[103,-4,3],[106,-5,1]);
    shape('#ea7547',[5,-3,88],[96,-3,5]);
    shape(white,[101,-10,2,1],[105,-10,2],[16,-7,3],[86,-7,1],[89,-7,1],[92,-7,1]);
    wake(102,0);
  }
  function feeder(variant) {
    shape('#344f64',[1,-15,3,10],[8,-20,1,6],[6,-19,5],[61,-13,1,8]);
    shape('#f58b52',[1,-14,3,3],[9,-20,2],[61,-13,1]);
    shape('#c2d1ca',[4,-15,10,10],[3,-16,12,3]);
    shape(white,[7,-15,7,10],[3,-16,12],[5,-17,8],[5,-12,10]);
    shape('#386079',[3,-15,11],[5,-10,2],[9,-10,2],[12,-10,1]);
    for(let i=0;i<6;i++) {
      boxcar(14+i*7,-10,[5,1,4,6,0,2][i],7,4);
      if (i!==4)boxcar(14+i*7,-14,(i+variant+2)%6,7,4);
    }
    shape('#254b68',[0,-6,65,3],[2,-3,60,2],[56,-8,10,2],[4,-1,55]);
    shape('#d46444',[3,-2,58],[4,-1,55]);
    shape('#f6f3da',[59,-6,2],[5,-5,1],[7,-5,1]);
    wake(60,3);
  }
  function sail(width,y,offset,speed,left,scale,draw) {
    const size=width*scale;
    const period=w+size+40;
    const d=offset*w + size/2 + 20 + speed*time;
    const x=round(d%period-size-20);
    at(left?w-x:x,y,()=>draw(Math.floor(d/period)%2),scale,left);
  }
  function frame() {
    g=front;
    front.clearRect(0,0,w,h);front.drawImage(background,0,0);
    seed=103;
    for (let i=0;i<w/7;i++){
      const x=rand(w),y=tide+rand(h-tide-1), a=rand(8)+1;
      const z=Math.cos(time*2+x);
      if(z>.48)box(x,y,round(a*z),1,'#d4f4f9');
      if(z>.86&&i%7===2)box(x-4,y+1,2,1,'#fffef5');
    }
    // Positions use a continuous clock, with integer movement to keep the pixel grid.
    sail(66,tide+(narrow?10:11),narrow?.32:.34,narrow?3:4,true,narrow?.76:1,feeder);
    sail(113,tide+(narrow?28:27),narrow?.28:.345,narrow?4.6:6.2,false,narrow?.89:1,liner);
  }

  // Reusable landscape tiles for the section breaks and cover illustrations.
  function disc(x,y,r,c) {
    for(let j=-r;j<=r;j++){
      const dx=Math.round(Math.sqrt((r+.2)**2-j*j));
      box(x-dx,y+j,dx*2+1,1,c);
    }
  }
  function ridge(y,points,color,base=h) {
    for(let i=0;i<points.length-1;i++){
      const [a,b]=points[i],[c,d]=points[i+1];
      for(let x=round(a*w);x<round(c*w);x++){
        const rise=round(b+(d-b)*(x/w-a)/(c-a));
        box(x,y-rise,1,base-y+rise,color);
      }
    }
  }
  function flock(x,y,shade='#7198ae'){
    const dx=round(Math.sin(time*.36)*8);
    for(const [i,j] of [[0,1],[13,-4],[22,3]]){
      const up=Math.sin(time*2.5+i*.35);
      if(up>.2)gull(x+dx+i,y+j,shade);
      else shape(shade,[x+dx+i-4,y+j,3],[x+dx+i-1,y+j+1,3],[x+dx+i+2,y+j,3]);
    }
  }
  function distantTown(x,y,length,roof=15) {
    for(let i=x;i<x+length;){
      const bw=3+rand(7),bh=2+rand(roof);
      const shade=['#b3d5e3','#a6cbda','#8fbdd1','#bcdae3'][rand(4)];
      box(i,y-bh,bw,bh,shade);
      box(i+1,y-bh-1,bw-3,2,shade);
      box(i,y-bh,2,bh,'#c6e1ec');
      if(bh>8)for(let k=2;k<bh-1;k+=3)box(i+1,y-bh+k,bw-2,1,'#9fc3d4');
      i+=bw+rand(3);
    }
    box(x,y-1,length,1,'#82acbe');
  }
  function tidepool(y,x=6,length=w-2*x,depth=14) {
    // Shallow waves break up all four edges to let the page show through.
    seed=107;
    for(let j=0;j<depth;j++){
      const end=Math.abs((j/depth)-.27);
      const cut=round(end*length*.36);
      const l=x+cut+rand(12),r=x+length-cut-rand(12);
      const color=j<2?'#b8deed':j<6?'#99d2e7':j<depth-3?'#80c2dc':'#a2d4e6';
      if(j<depth-2)box(l,y+j,r-l,1,color);
      for(let i=l-rand(14);i<r+4;i+=8+rand(18)){
        const a=rand(12)+3, tide=Math.sin(time*1.4+i+j*.8);
        box(i+round(tide*1.4),y+j,a,1,['#c5e6f3','#a4d7e8','#73b8d1','#99d1e5'][rand(4)]);
        if(tide>.64)box(i-4,y+j,round(tide*6),1,'#fefefa');
      }
    }
  }
  function buoy(x,y){
    const b=round(Math.sin(time*1.3+x)*.65);
    at(x,y+b,()=>{
      shape('#609fb5',[-5,1,11],[-1,3,5]);
      shape('#a3462d',[-3,-3,7,3],[-2,-5,5,2],[-1,-9,3,4]);
      shape('#ec7741',[-2,-3,5],[0,-8,1,3],[0,-11,1]);
      shape('#fff6cf',[-1,-6,3],[-5,0,3],[3,0,4]);
    });
  }
  function puff(x,y) {
    for(let i=0;i<4;i++) {
      const t=(i/4+time*.14)%1;
      const a=round(x-t*14), b=round(y-t*11),size=round(t*4+1);
      const color=t<.35?'#8caabd':t<.65?'#b4ccd9':'#dae9f1';
      shape(color,[a-size,b,size*2,2],[a-size+1,b-1,size+1],[a-1,b+2,size,1]);
    }
  }
  function tug() {
    shape(hull,[0,-7,32,3],[2,-4,28,3],[4,-1,24],[9,-17,4,10],[19,-24,1,10],[16,-22,7]);
    shape('#d4502c',[9,-15,4,5],[0,-8,32,2],[3,-3,26,2]);
    shape('#f6e8ca',[13,-13,12,5],[15,-18,8,5],[13,-18,12,2]);
    shape('#346177',[14,-16,4,2],[19,-16,4,2],[15,-11,3],[20,-11,3]);
    for(let x=5;x<31;x+=9)shape('#183348',[x,-7,3,5],[x-1,-6,5,3]);
    for(let x=5;x<31;x+=9)box(x,-6,2,2,'#557488');
    puff(10,-18);wake(27,5);
  }

  function harborCover() {
    const y=h-18;
    cloud(-5,21,.8);cloud(w-4,13,.68,true);
    flock(w*.61,11);
    distantTown(0,y,w,9);
    box(0,y,w,18,'#7cbfd9');
    for (let i=0;i<150;i++) {
      const x=rand(w),z=y+rand(18);
      box(x,z,3+rand(9),1,['#67adcb','#a2d5e5','#96cfe6'][rand(3)]);
      if(Math.sin(time*2+x)>.85)box(x+6,z-1,5,1,'#e0f6fa');
    }
    crane(w-35,y,32,true);crane(w-18,y,39,false);
    box(w-47,y-1,47,4,'#354f60');
    for(let i=w-46;i<w;i+=7)for(let j=0,n=rand(2);j<=n;j++)boxcar(i,y-5-j*4,rand(7),7,4);
    at(20,y+3,light,.65);
    at(w*.24+Math.min(time,5)*4,y+11,()=>liner(0),.76);
    buoy(w*.81,y+11);
  }
  function cypress(x,y,t){
    for(let j=0;j<t;j++){
      const r=round((j<t*.15?1.1:1.7)+Math.sin((j/t)*Math.PI)*2.1+rand(2)*.35);
      box(x-r,y-j,r*2,1,'#48553e');
      box(x-r,y-j,r+rand(2),1,'#757843');
      if(j%4<2)box(x-r,y-j,2,1,'#94904f');
    }
    box(x-1,y-t-2,2,4,'#70773b');
  }
  function temple(x,y) {
    const deep='#8a4b2e',stone='#ca8146',light='#ffe5ac',rim='#e5a963';
    box(x-1,y-29,62,28,deep);
    for(let i=0;i<7;i++){
      const a=x+i*9;
      box(a,y-28,6,27,stone);box(a,y-27,4,26,rim);box(a+1,y-27,1,26,light);
      box(a-1,y-27,8,3,rim);box(a-1,y-26,7,1,light);
      box(a-1,y-4,8,4,stone);box(a-1,y-4,7,1,light);
    }
    for(let i=0;i<4;i++){
      box(x-i*2-1,y+i*2,63+i*4,2,stone);
      box(x-i*2-1,y+i*2,63+i*4,1,light);
    }
    box(x-3,y-34,68,6,stone);box(x-3,y-34,68,2,light);box(x-3,y-29,68,1,rim);
    for(let j=0;j<13;j++) {
      const a=33-round(j*2.65);
      box(x+30-a,y-35-j,a*2+1,1,j<2?rim:'#ab5736');
      box(x+30-a,y-35-j,4,1,light);box(x+27+a,y-35-j,4,1,rim);
      if(a>5)box(x+34-a,y-35-j,a*2-8,1,j<3?'#b5703b':'#d9904c');
    }
    for(let i=0;i<15;i++)box(x+i*4,y-32,2,2,deep);
  }
  function rome() {
    const y=h-7;
    disc(w*.26,h-31,17,'#ffcd7c');
    ridge(y,[[0,18],[.06,22],[.23,9],[.44,18],[.65,9],[.84,19],[1,16]],'#f1c589');
    ridge(y,[[0,7],[.17,14],[.24,5],[.41,11],[.58,6],[.77,9],[1,6]],'#e2ac6a');
    for(let i=0;i<w;i+=7+rand(10)){
      const a=rand(9)+2;
      box(i,y-a,9,a,'#c58d52');box(i-1,y-a,11,1,'#ae6f45');box(i+5,y-a+1,4,a-1,'#dda36a');
    }
    // A double-course aqueduct, the arches cut into the countryside.
    for(let i=-8;i<w*.67;i+=19){
      box(i,y-24,19,5,'#bc7042');box(i,y-24,19,1,'#ffdf9b');
      box(i+1,y-19,4,21,'#a96238');box(i+1,y-19,2,21,'#e5a25f');
      for(let j=0;j<7;j++){
        const cut=[7,4,3,2,1,1,0][j];
        box(i+5,y-19+j,cut,1,'#85452e');box(i+20-cut,y-19+j,cut,1,'#c67f45');
      }
    }
    flock(w*.385,12,'#935a39');
    cypress(w*.55,y,26);cypress(w*.58,y,34);
    temple(round(w*.63),y-4);
    cypress(w-14,y,36);cypress(w-5,y,25);
    cypress(7,y,33);cypress(18,y,22);
    for(let i=-5;i<w;i+=5){
      const a=rand(5)+2;
      box(i,y-a+3,8,a+5,'#63663b');box(i,y-a+2,6,2,'#978841');box(i,y+1+rand(4),10,6,'#404e38');
    }
  }
  function elegy() {
    const m=round(w/2), edge=m-Math.min(66,round(w*.245));
    const cream='#fff0c9', stone='#edbe9f', shadow='#ac7682', dark='#674768';
    const leaf='#31565a', ivy='#57816c', mint='#92ab70', pink='#ee526a';
    const water='#65cbd0', pool='#348ea3', foam='#e1ffff';
    // Sunset over the far wall of the peristyle.
    shape('#f9d2d5',[0,22,w,15],[m-44,18,70,4],[m-52,21,99]);
    shape('#ffdfbb',[0,27,w,10],[m-54,24,79,3],[m-46,23,49]);
    disc(m-34,23,10,'#ffd2a5');disc(m-34,23,8,'#fff3bc');
    shape('#fff6ec',[m-55,14,24],[m-50,12,13,2],[m-47,11,6],[m-28,14,5],
      [m+17,17,35],[m+28,15,19,2],[m+32,14,9],[m+52,17,4]);
    ridge(36,[[0,11],[.18,14],[.29,10],[.35,8],[.51,5],[.6,11],[.69,9],[.8,14],[1,8]],'#d29db5');
    for(let x=-6;x<w;x+=5+rand(6)){
      const y=34-rand(6);
      shape('#b37c96',[x,y,13,10],[x+2,y-2,8,2]);
      shape('#ffd4af',[x,y,6,10],[x+1,y-1,4]);
      shape('#986b8e',[x+1,y+2,1,2],[x+4,y+2,1,2],[x-1,y,13]);
    }
    for(const [x,y] of [[-23,9],[-16,6],[30,10],[38,7],[43,11]]){
      shape('#855c83',[m+x-2,y,2],[m+x,y+1,1],[m+x+1,y,2]);
    }
    // Low garden wall, warm paving and a pool widening toward the viewer.
    shape(shadow,[0,38,w,22]);shape(stone,[0,37,w,2],[0,42,w,18]);
    shape(cream,[0,37,w],[0,42,w],[0,47,w],[0,55,w]);
    for(let x=-14;x<w;x+=14)box(x,39,2,3,stone);
    for(let j=-6;j<=6;j++)line(m+11*j,42,m+28*j,60,shadow);
    for(let y=44;y<60;y++){
      const r=37+round((y-44)*1.8);
      box(m-r-6,y,r*2+13,1,shadow);
      box(m-r-5,y,r*2+11,1,cream);
      box(m-r-2,y,r*2+5,1,dark);
      box(m-r,y,r*2+1,1,y<47?pool:water);
    }
    for(let i=0;i<90;i++){
      const y=46+rand(14),r=29+round((y-44)*1.8);
      box(m+rand(2*r)-r+Math.sin(i+time)*2,y,2+rand(6),1,[pool,'#4db1ba','#a4ebe0'][rand(3)]);
    }
    function rose(x,y){
      shape('#a63758',[x-2,y-1,5,3],[x-1,y+2,3]);
      shape(pink,[x-1,y-2,3,4],[x-2,y-1,2,2],[x+2,y,1]);
      shape('#ffa386',[x-1,y-2,3],[x-2,y-1,1,2],[x,y,1]);
      box(x+1,y-1,1,1,cream);
    }
    function leaves(x,y){
      shape(leaf,[x-3,y,7,3],[x-2,y+3,5],[x-2,y-2,4,2]);
      shape(ivy,[x-3,y-1,3,2],[x-1,y,2,2],[x+2,y-2,2,2]);
      shape(mint,[x-4,y-2,2],[x+1,y-1,2]);
    }
    for(const flip of [false,true])at(flip?w:0,0,()=>{
      for(const [x,size] of [[edge+6,24],[edge+13,16],[edge-17,20]]){
        for(let i=0;i<size;i++){
          const a=round(Math.sin(Math.PI*(i/size)**.62)*3);
          box(x-a,41-i,2*a+1,1,leaf);box(x,41-i,a+rand(2),1,ivy);
        }
      }
      for(let x=-2;x<edge+17;x+=3)leaves(x,40-rand(4));
      // Fluted columns and carved capitals under the flowering vines.
      const count=Math.max(2,1+round(edge/32)), gap=(edge-14)/(count-1);
      shape(dark,[0,6,edge+2,7]);shape(stone,[0,5,edge+4,2],[0,9,edge+2,2]);
      box(0,5,edge+4,1,cream);
      for(let i=0;i<count-1;i++){
        const x=round(edge-8-(i+.5)*gap);
        // Bronze lamps suspended from the lintel.
        shape(dark,[x,12,1,10],[x-4,22,9],[x-3,23,7],[x-1,24,3]);
        shape('#f5995a',[x-2,19,5,3],[x-1,17,3,2],[x-3,22,6]);
        shape(cream,[x,18,1,4],[x-1,20,3,2]);
      }
      for(let i=0;i<count;i++){
        const x=round(edge-8-i*gap);
        shape(dark,[x-6,13,13,33],[x-8,12,17,4],[x-9,45,19,3]);
        shape(shadow,[x-5,15,11,29],[x-7,13,15,2],[x-7,43,15,3]);
        shape(stone,[x-2,17,8,26],[x-7,12,15,2],[x-6,15,13],[x-6,43,14,2],[x-7,46,16]);
        shape(cream,[x+4,17,2,26],[x,17,1,26],[x-5,16,12],[x-5,43,13],[x,45,9]);
        for(let j=-4;j<4;j+=3)box(x+j,18,1,24,shadow);
        for(const dx of [-6,5]){
          box(x+dx-1,13,4,3,cream);box(x+dx,14,2,2,shadow);
        }
        const length=6+rand(12), vine=x+(i?-5:5);
        if(i===0||i===count-1){
          for(let j=0;j<length;j+=2)leaves(vine+round(Math.sin(j*.5)*2),10+j);
          rose(vine,13);if(length>12)rose(vine-1,21);
        }
      }
      for(let x=-2;x<=edge+2;x+=3)leaves(x,5+rand(5));
      for(let x=3;x<edge+1;x+=8+rand(5))rose(x,4+rand(6));
      // Flowerbeds spill over the corners of the pavement.
      for(let x=-3;x<edge;x+=3){
        const y=round(46+x*14/edge)+rand(3);
        box(x,y,5,15,leaf);leaves(x,y);
        if(!rand(3))rose(x,y);
      }
      for(let x=0;x<edge-10;x+=7)leaves(x,55+rand(5));
      for(let x=4;x<edge-8;x+=9+rand(5))rose(x,49+round(8*x/edge)+rand(3));
    },1,flip);
    // Marble basins with a ribbed underside and a turned pedestal.
    at(m,0,()=>{
      function basin(y,r){
        for(let i=0;i<7;i++){
          const a=r-round((r-4)*(i/6)**1.5);
          box(-a,y+i,2*a+1,1,dark);
          box(-a+1,y+i,2*a-2,1,i<3?stone:shadow);
          box(-a+1,y+i,a,1,i<3?cream:stone);
          if(i>2)for(let j=-3;j<=3;j++)box(j*a/4,y+i,1,1,j<0?cream:dark);
        }
        shape(dark,[-r-1,y-2,r*2+3,3],[-r+3,y-3,r*2-5]);
        shape(water,[-r,y-2,r*2+1],[-r+5,y-3,r*2-9]);
        shape(cream,[-r,y-1,r*2+1,2],[-r+2,y+2,r*2-5]);
        box(-r,y+1,2*r+1,1,shadow);
      }
      shape(dark,[-3,18,7,31],[-6,41,13,8],[-9,47,19,3],[-12,49,25,2]);
      shape(stone,[-2,19,5,29],[-5,41,11,7],[-8,47,17,2],[-11,49,23]);
      shape(cream,[-2,19,2,28],[-5,39,3,8],[-5,27,11,2],[-8,47,15],[-11,49,15]);
      shape(shadow,[2,19,1,26],[4,41,2,6],[-5,43,11],[-6,46,13]);
      basin(32,21);basin(17,11);
      shape(dark,[-5,14,11],[-3,12,7,2],[-2,10,5,2]);
      shape(stone,[-4,13,9],[-2,11,5,2]);
      shape(cream,[-4,13,4],[-2,11,2,2]);
      shape(shadow,[-5,28,11],[-5,42,11],[0,43,2,4]);
      shape(dark,[-3,23,1,4],[3,23,1,4],[-6,27,1,2],[5,27,1,2],[-6,39,1,7],[5,39,1,7]);
      shape(foam,[-10,51,14],[6,51,7]);
      function spill(x,y,depth,reach,phase){
        for(let i=0;i<depth;i++){
          const dx=round(reach*Math.sqrt(i/depth)),a=x+dx;
          const glint=(i+phase+12-Math.floor(time*13)%12)%6;
          box(a-1,y+i,3,1,pool);box(a,y+i,2,1,water);
          box(a,y+i,1,1,glint<3?foam:'#9fe6ed');
        }
        const a=x+reach,b=y+depth,t=round(Math.sin(phase+time*5)*2);
        shape(foam,[a-4,b,9],[a-1,b-1,4],[a+3,b-2+t,1],[a-3,b-3-t,1]);
        if(b>40)shape(foam,[a-6-t,b+2,4],[a+4+t,b+2,3]);
      }
      for(const side of [-1,1]){
        at(0,0,()=>{
          for(let i=0;i<9;i++){
            const y=round(7+(i-3)**2*.29);
            box(i,y,1,2,pool);box(i,y,1,1,water);
          }
          box(0,6,2,5,pool);box(0,6,1,5,foam);
          const drop=Math.floor(time*9+(side+1)*2)%7;
          box(4+drop,4+round(drop*drop*.24),1,1,drop<4?pool:water);
          spill(10,16,13,4,side+1);spill(20,31,19,6,side+3);spill(13,33,18,2,side+5);
        },1,side<0);
      }
    });
  }
  function office() {
    const y=h-7,edge=w-88;
    // Office window at left, with a city beyond it.
    box(0,2,round(w*.33),y-2,'#b8dccc');
    for(let i=0;i<w*.32;i+=8){
      const a=rand(22)+9;
      box(i,y-a,8,a,'#8ebcb0');box(i,y-a,3,a,'#78a59e');
      for(let j=3;j<a-4;j+=4)box(i+4,y-a+j,2,2,'#c6e2cf');
    }
    for(let j=0;j<4;j++)box(0,2+j*3,w*.33,2,'#9abeb0');
    for(let i=0;i<=3;i++)box(i*w*.11,2,3,y-2,'#66978c');
    box(0,28,w*.33,2,'#63978a');
    box(0,y-6,w*.34,6,'#93b6a2');box(0,y-6,w*.34,2,'#537973');
    const wood='#936447', shade='#604632';
    shape(wood,[0,y,w,7]);box(0,y,w,2,'#e4ad78');box(0,y+5,w,2,shade);
    for(let i=0;i<24;i++)box(rand(w),y+2+rand(3),rand(13),1,'#b37b4d');
    function books(x,n){
      for(let i=0;i<n;i++){
        const a=x+rand(5),b=y-6*(i+1);
        box(a,b,26,6,['#34575b','#b56043','#c89752','#435569'][i]);
        box(a+1,b+1,23,3,'#eddaac');box(a+1,b+4,20,1,'#c6af88');
      }
    }
    function plant(x){
      const leaf=(dx,dy,col)=>{
        line(x,y-7,x+dx,y-dy,col,2);
        line(x+dx,y-dy,x+dx+(dx>0?6:-6),y-dy-4,col,4);
        box(x+dx+(dx>0?7:-6),y-dy-5,3,3,col);
      };
      leaf(-6,28,'#467358');leaf(4,30,'#549565');leaf(-11,22,'#629b66');leaf(11,24,'#2c6859');leaf(-5,16,'#315d4b');leaf(7,16,'#5a8a53');
      box(x-8,y-12,17,12,'#a45237');box(x-6,y-11,9,10,'#ce7149');
      box(x-10,y-14,21,4,'#e19360');box(x-10,y-11,21,1,'#803e31');
    }
    books(9,2);plant(round(w*.24));
    const mx=round(w*.43);
    shape('#4f756b',[mx,y-14,17,12],[mx+17,y-11,4,8],[mx+1,y-2,15,2]);
    shape('#fff0cd',[mx+1,y-13,14,10],[mx+17,y-9,2,4]);
    box(mx+2,y-13,13,2,shade);
    for(let i=0;i<6;i++)box(mx+8+round(2*Math.sin(time*3-i)),y-17-i*2,2,2,'#fffdf0');
    // CRT, keyboard and the work in progress.
    box(edge-4,y-47,59,38,'#526f66');box(edge-2,y-49,55,42,'#53685d');
    box(edge-3,y-48,51,38,'#c0b795');box(edge-3,y-48,50,2,'#fff1cd');
    box(edge-1,y-46,48,35,'#e0d6ad');box(edge+2,y-44,42,26,'#988e74');
    box(edge+4,y-43,38,23,'#173b38');box(edge+5,y-42,36,21,'#214943');
    for (const [i,len] of [15,22,9,18].entries()){
      box(edge+8,y-39+4*i,len,1,'#7ad49e');box(edge+10+len,y-39+4*i,4,1,'#c8f0b5');
    }
    if(Math.floor(time*2)%2===0)box(edge+24,y-24,3,2,'#aff6b3');
    shape('#6b7969',[edge+4,y-16,11,2],[edge-2,y-10,55,7],[edge+35,y-16,7,2]);
    shape('#c0bc9f',[edge-2,y-10,47,6],[edge-8,y-6,42,6]);
    shape('#fff0c6',[edge-8,y-6,42,2],[edge-10,y-3,46,2],[edge-1,y-10,46,1]);
    for(let j=0;j<10;j++)box(edge-7+j*4,y-5,3,1,'#887e5a');
    box(edge+38,y-16,2,2,'#ef9452');
    books(w-24,3);
  }
  function pine(x,y,size,color) {
    box(x-1,y-size,2,size+1,color);
    for(let j=3;j<size;j+=3){
      const a=round(j*.23);
      box(x-a,y-size+j,a*2+1,2,color);
      box(x-a+1,y-size+j-1,a*2-1,1,color);
    }
  }
  function stars() {
    box(0,h-32,w,32,'#354677');box(0,h-22,w,22,'#545e90');
    for(let i=0;i<115;i++){
      const x=rand(w),y=rand(h-13),col=['#b0c9ee','#7584ac','#fff0b5'][rand(3)];
      box(x,y,1,1,col);
      if(i%14===0 && Math.sin(i+time*2)>.1)shape('#ffefd0',[x-1,y,3],[x,y-1,1,3]);
    }
    const x=w*.78,y=15;
    disc(x,y,10,'#fff0b5');disc(x+4,y-3,9,'#263458');
    if(time>.18 && time<2.1){
      const u=(time-.18)/1.92;
      for(let k=0;k<20;k++)box(.67*w-u*w*.34+k,2+u*25-round(k*.3),2,1,['#fffacd','#b8e4ed','#90abd5','#5e719c'][Math.floor(k/5)]);
    }
    ridge(h-3,[[0,16],[.08,21],[.14,15],[.28,29],[.36,19],[.4,22],[.5,12],[.63,26],[.68,21],[.75,27],[.91,16],[1,24]],'#384c76');
    ridge(h-3,[[0,19],[.13,13],[.21,19],[.33,10],[.54,22],[.65,13],[.76,9],[.9,18],[1,10]],'#253858');
    for(let j=0;j<w;j+=4)pine(j,h-1,4+rand(11),'#1a2c4b');
    for(let j=0;j<w;j+=9)pine(j,h-1,round(5+25*Math.pow(Math.abs(.5-j/w)*2,2))+rand(8),'#112138');
    pine(w-17,h,42,'#102035');pine(11,h,51,'#112138');
    box(0,h-5,w,6,'#112138');
  }

  // Scenes share the main harbor's pixels and color ramps. Water and sky end in
  // stepped silhouettes, so illustrations sit directly on the reading surface.
  // Ease each short crossing into its berth without reversing the vessel.
  const drift=(seconds,distance)=>round(distance*(1-Math.exp(-time/seconds)));
  function steamer(){
    // Break-bulk cargo vessel. Two tapered masts and booms over the open holds.
    const steel='#465c6b', buff='#dda055', cabin='#ffedcd';
    shape(steel,[0,-12,122,5],[2,-7,116,3],[5,-4,109,3],[109,-16,17,6],[0,-14,13,4]);
    shape('#203d54',[2,-9,117,5],[6,-4,107,2],[119,-10,4,2]);
    shape('#bc5436',[6,-4,109,2],[8,-2,105,2],[115,-5,3]);
    shape('#839899',[6,-11,103],[109,-16,17],[0,-14,13]);
    for(const x of [24,91]){
      box(x,-47,2,35,'#945833');box(x,-47,1,35,buff);
      box(x-5,-41,12,1,steel);box(x+2,-47,5,3,'#c55330');
      for(const dx of [-16,17]){
        line(x,-43,x+dx,-29,steel);
        line(x+dx,-29,x+dx,-16,'#607684');
        line(x,-14,x+dx,-29,buff,2);line(x,-13,x+dx,-28,'#a56838');
      }
    }
    shape('#8c6246',[14,-14,20,3],[82,-14,22,3]);
    shape('#b5c5c4',[42,-21,32,10],[53,-30,18,9]);
    shape(cabin,[48,-21,26,10],[55,-30,16,9],[50,-30,22,1],[46,-25,28,2],[40,-22,36,2],[40,-17,36,1]);
    shape('#bb5130',[39,-36,9,21],[47,-31,26]);
    shape(hull,[39,-39,9,6],[38,-39,11,2],[47,-32,26],[53,-29,17,3],[62,-38,1,6],[58,-35,9]);
    box(40,-33,7,4,'#ec994f');
    for(let i=56;i<70;i+=4)box(i,-29,1,3,cabin);
    for(let i=50;i<75;i+=5)box(i,-20,2,2,hull);
    for(let i=10;i<105;i+=9)box(i,-8,2,1,'#ece2ce');
    puff(42,-41);wake(113,8);
  }
  function sheds(x,y,count) {
    for(let i=0;i<count;i++){
      const a=x+27*i;
      box(a,y-15,27,15,'#ab6344');box(a,y-14,4,14,'#864934');
      for(let j=0;j<=7;j++){
        box(a+j*2-1,y-15-j,29-j*4,1,j===7?'#8d5435':'#d68a56');
        box(a+j*2-1,y-15-j,3,2,'#63473b');box(a+25-j*2,y-15-j,3,2,'#65473a');
      }
      box(a+11,y-17,6,3,'#f2c783');
      box(a+8,y-11,12,11,'#563f35');box(a+9,y-10,11,2,'#8c5439');
      for(let j=0;j<4;j++)box(a+9,y-6+j*2,10,1,'#76513e');
      box(a+21,y-11,4,5,'#eeba7b');
    }
  }
  function oldPort() {
    const y=59;
    cloud(17,36,.8);cloud(w-23,23,.9,true);
    distantTown(34,y,w-69,14);
    flock(w*(narrow?.50:.57),15);
    const quay=w-89;
    for(let i=0;i<2;i++){
      const x=quay+16+13*i;
      box(x,y-38,5,35,'#a96246');box(x,y-38,2,35,'#ce8458');
      box(x-1,y-40,7,3,'#6e493e');puff(x+2,y-40);
    }
    tidepool(y,7,w-14,19);
    sheds(quay,y,2);
    shape('#563f35',[quay-16,y,76,3],[quay-10,y+2,3,4],[quay+2,y+2,3,4],[quay+15,y+2,3,4],[quay+37,y+2,3,4],[quay+56,y+2,3,4]);
    box(quay-16,y,76,1,'#cf975d');
    for(let i=0;i<3;i++) {
      const x=quay-13+i*9;box(x,y-6,8,6,'#a77044');box(x,y-6,7,4,'#e5bd73');
      line(x,y-6,x+6,y-2,'#b58446');
    }
    const limit=quay-149,offset=drift(7,narrow?10:22);
    at(Math.min(limit,round(w*.20))+offset,y+11,steamer);
  }
  function engine(){
    shape('#a03d2b',[0,-15,44,12],[25,-22,14,10],[39,-11,8,7]);
    shape('#e47738',[1,-15,43,8],[27,-21,12,12],[40,-11,7,5]);
    shape('#ffca67',[0,-10,44,2],[42,-9,5,2],[1,-15,24],[26,-20,12]);
    shape(hull,[24,-23,16,2],[28,-19,10,5],[29,-11,1,6],[0,-5,47,3],[13,-19,4,4],[4,-16,14],[4,-13,12],[4,-11,12]);
    box(33,-19,1,5,'#f7b349');box(45,-10,2,2,'#fffad5');
    for(let x of [4,9,31,36]){box(x,-3,4,4,hull);box(x+1,-2,2,2,'#8da4b1')}
  }
  function rail() {
    const y=44;
    cloud(29,25,.8);cloud(w-21,37,.69,true);
    flock(w*.50,12);
    distantTown(38,y,w-80,10);
    tidepool(62,14,w-28,15);
    // Steel truss bridge, moving freight, and the channel below.
    for(let x=39;x<w-20;x+=48) {
      shape('#648999',[x-3,y+5,7,16],[x-6,y+17,13,4]);
      shape('#b9c1ad',[x-3,y+7,3,10],[x-6,y+17,10,2]);
      box(x-5,y+21,9,1,'#7ab4ce');
    }
    box(12,y+2,w-24,5,'#234c67');box(12,y+3,w-24,2,'#6191a3');
    box(16,y+1,w-32,1,'#a2784d');
    for(let x=22;x<w-27;x+=12)line(x,y+6,x+5,y+2,'#315c78');
    g.save();g.beginPath();g.rect(16,0,w-32,y+2);g.clip();
    const pos=round((w*.68+time*9)%(w+249))-12;
    for(let i=1;i<7;i++){
      const x=pos-36*i;
      box(x,y-3,36,2,'#54473e');
      box(x+3,y-2,5,3,hull);box(x+25,y-2,5,3,hull);
      boxcar(x,y-15,[0,1,3,2,0,6,4][i],34,12);
      if (i%3!==0)boxcar(x,y-26,[0,2,5,1,4,0,2][i],34,11);
    }
    at(pos,y,engine);
    g.restore();
    at(w*.71-drift(12,45),68,()=>feeder(1),.56,true);
    buoy(50,68);
  }
  function streetHouse(x,y,kind) {
    const [face,shadow,edge]=[['#cd7957','#99503d','#ffc39a'],['#fff0ca','#cfaa76','#fff6d9'],['#82a99e','#507c78','#abc7ae'],['#e4ad62','#ae6c42','#ffdc8d'],['#a9634e','#793e32','#eb976b']][kind];
    const a=24,b=25+rand(7);
    box(x,y-b,a,b,shadow);box(x+2,y-b,21,b,face);box(x+2,y-b,1,b,edge);
    box(x+17,y-b-9,4,10,shadow);box(x+16,y-b-10,6,2,face);
    for(let i=0;i<9;i++){
      const r=13-round(i*1.35);
      box(x+12-r,y-b-i,r*2+1,1,face);
      box(x+11-r,y-b-i,3,2,'#314d60');box(x+11+r,y-b-i,3,2,'#3c586a');
    }
    box(x+11,y-b-3,4,4,edge);box(x+12,y-b-2,2,2,hull);
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){
      const xx=x+5+i*10,yy=y-b+4+j*9;
      box(xx-1,yy-1,7,7,edge);box(xx,yy,5,6,'#385367');
      box(xx,yy+2,5,1,edge);box(xx+2,yy,1,6,edge);
      if(i===0&&j===2)box(xx,yy,5,b-22,'#7f453b');
    }
    box(x+1,y-1,22,1,'#765d49');
  }
  function elm(x,y,size=1){
    at(x,y,()=>{
      box(-1,-21,3,21,'#684e35');
      line(0,-7,-5,-14,'#684e35');
      disc(-4,-17,6,'#426e62');disc(5,-16,6,'#4b806b');disc(1,-23,7,'#668b57');
      disc(-4,-20,5,'#93aa64');disc(2,-25,5,'#adc26e');
      shape('#bed17e',[-6,-22,5,2],[0,-28,5,2]);
    },size);
  }
  function waterfront(){
    cloud(28,23,.8);cloud(w-21,15,.67,true);
    const y=57;
    distantTown(33,y,w-66,27);
    const start=round(w/2)-(narrow?82:109);
    for(let i=0;i<(narrow?6:8);i++)streetHouse(start+27*i,y,[2,0,1,4,3,0,2,3][i]);
    for(let x=start;x<w-30;x+=52)elm(x,y,.76+rand(3)*.14);
    elm(31,y,.95);elm(w-36,y,1.1);
    tidepool(60,3,w-6,18);
    box(20,y,w-40,5,'#50677a');box(19,y,w-38,1,'#b28e64');
    for(let x=26;x<w-24;x+=16)box(x,y+2,3,6,'#335168');
    at(w*.63-drift(13,78),70,tug,.95,true);
    flock(w*.32,10);
  }
  function loading(){
    const y=58;
    cloud(23,32,.72);cloud(w-21,19,.57,true);
    distantTown(39,y,w-73,13);
    tidepool(y,5,w-10,20);
    const x=round(w*.65),t=round(10+7*Math.sin(time*.71));
    crane(x+24,y,42,true);crane(x+51,y,46,false);
    crane(x,y,52,false,t);
    box(x-13,y-2,w-x-14,7,'#33516b');box(x-13,y-2,w-x-14,1,'#f9d393');
    for(let i=x-11;i<w-36;i+=10) {
      for(let j=0,n=rand(3)+1;j<n;j++)boxcar(i,y-7-j*5,rand(7));
      box(i,y+1,2,6,'#2e4756');
    }
    // Spreader and container share the crane's current hoist height.
    boxcar(x-24,y+round((-33+t)*52/60)+2,0,10,5);
    at(x-123,y+11,()=>liner(1));
    at(x+61-drift(9,37),y+13,tug,.68,true);
    flock(round(w*.24),13);
  }
  function headland(){
    cloud(14,30,.84);cloud(w-12,26,.68,true);
    const y=h-22;
    distantTown(73,y,w-117,8);
    tidepool(y,2,w-4,19);
    at(62,y+2,light);
    buoy(w-34,y+6);
    flock(w*.57,14,'#567c94');
    at(w*(narrow?.43:.49)+drift(10,narrow?12:24),y+12,()=>liner(0),.87);
  }
  function passage(kind) {
    const y=h-19;
    const compact=w<210;
    const spread=compact?2:34;
    tidepool(y,spread,w-2*spread,15);
    const dx=compact?drift(6,15)-8:drift(11,54)-27;
    if(kind==='beacon'){
      at(w*.42,y+3,light,.78);buoy(w*.77,y+7);
      flock(105,15);return;
    }
    const [ship,scale,length,left]=kind==='pilot'?[tug,1,32,false]:
         kind==='freight'?[()=>liner(0),.89,113,false]:[()=>feeder(1),1,66,true];
    const x=round((w+(left?1:-1)*length*scale)/2)+(left?-dx:dx);
    at(x,y+6,ship,scale,left);
    if(!compact){
      buoy(w*.22,y+7);
      flock(w*.72,12);cloud(w*.73,21,.56);
    } else {
      flock(kind==='pilot'?102:96,14);
      if(kind!=='freight')buoy(kind==='pilot'?120:27,y+9);
    }
  }
  const banks=document.createElement('canvas');
  function sunset(){
    // The same coastline seen from the opposite direction in the evening.
    const y=79, x=round(.60*w), shadow='#354662';
    const sky=['#e8f3fa','#e4edf6','#e6e8f3','#ebe6f2','#f3e2e7','#fbded8','#ffdac3','#ffd0a8','#ffbf8d','#f7aa7f'];
    const sea=['#a892aa','#8c86a0','#787a98','#646d8e','#536487','#465a7a','#394e6d'];
    for(let i=0;i<sky.length;i++){
      const a=i*8+2;
      box(0,a,w,9,sky[i]);
      for(let j=0;j<w;j+=20+rand(42))box(j,a-rand(2),rand(27)+4,2,sky[i]);
    }
    disc(x,y-16,17,'#fff3b6');
    for(let i=0;i<11;i++) {
      const px=rand(w),py=11+rand(44);
      shape('#ffedd8',[px,py,26],[px+9,py-2,21,2],[px+18,py-3,9],[px+28,py,16]);
      box(px+4,py+1,30,1,'#ebb9b0');
    }
    shape('#ffcb98',[x-25,y-10,34],[x,y-7,28],[x-18,y-3,40]);
    for(let i=0;i<w;i+=7+rand(5)){
      const bh=round(3+rand(20)*Math.min(1,Math.abs(x-i)/w*5));
      const bw=5+rand(9);
      box(i,y-bh,bw,bh,'#9c8393');box(i+1,y-bh-2,bw-3,2,'#af8a92');
      box(i,y-bh,2,bh,'#d99e8d');
    }
    seed=332;
    for(let i=0;i<w;i+=6+rand(7)){
      const a=2+rand(11),b=5+rand(9);
      if(Math.abs(x-i)<22)continue;
      box(i,y-a,b,a,'#62647e');
      for(let j=0;j<a-2;j+=4)if(rand(3))box(i+2,y-a+1+j,2,1,'#ffcb83');
    }
    box(0,y-2,w,3,'#505978');
    for(let j=0;j<h-y;j++) {
      const idx=Math.min(6,Math.floor(j/5));
      box(0,y+j,w,1,sea[idx]);
      for(let i=rand(5);i<w;i+=12+rand(24))box(i,y+j,4+rand(13),1,sea[Math.min(6,Math.max(0,idx+rand(3)-1))]);
      const tw=round(26-j*.46+Math.sin(j*.6+time*1.2)*2.2),c=x+round(Math.sin(j*.43+time)*5);
      if(j%5!==3)box(c-tw,y+j,tw*2,1,['#ecad85','#edb280','#d28b79','#cc857a'][rand(4)]);
      if(j%3!==1)box(c-tw+rand(7),y+j,rand(tw)+tw*.6,1,j<15?'#ffdf9d':'#f1ac7e');
    }
    for(let i=0;i<round(w*.32);i++){
      const px=rand(w),py=y+rand(36),length=rand(8)+1;
      if(Math.cos(px*.31+time*1.52)>.15)box(px,py,length,1,py>y+18?'#75819f':'#d8a19b');
    }
    flock(.36*w,31,'#865f68');flock(.72*w,50,'#6b5a6a');
    // Tint only the shore sprites. The horizon and sky stay uninterrupted.
    const seaView=g;
    if(banks.width!==w||banks.height!==h){banks.width=w;banks.height=h}
    g=banks.getContext('2d');g.clearRect(0,0,w,h);
    g.save();g.translate(w,0);g.scale(-1,1);
    seed=193;
    at(w<350?24:56,y+5,light,w<350?.87:1.12);
    tide=y+2;narrow=w<360;dock();
    g.globalCompositeOperation='source-atop';g.globalAlpha=.28;
    box(0,0,w,h,shadow);g.restore();
    g=seaView;g.drawImage(banks,0,0);
    const bx=w-(w<350?24:56);
    box(bx-2,w<350?45:33,5,5,Math.sin(time*1.5)>.4?'#fffbd2':'#ffd885');
    sail(113,100,.37,3.4,false,w<350?.8:1,liner);
    if(w>400)sail(66,87,.26,2.5,true,.78,feeder);
  }
  const journey={
    steam:oldPort, rail, houses:waterfront, channel:()=>passage('channel'), lift:loading,
    headland, pilot:()=>passage('pilot'), freight:()=>passage('freight'),
    shortsea:()=>passage('shortsea'), beacon:()=>passage('beacon'), sunset
  };

  // The blizzard in the opening paragraph. Keep the house in the center on narrow cards.
  function snowbound() {
    const mid=round(w/2);
    box(0,0,w,h,'#193449');
    for(const [y,color] of [[12,'#20405a'],[20,'#2a506d'],[30,'#406789'],[40,'#698eaa']]){
      box(0,y,w,h-y,color);
      for(let x=0;x<w;x+=8) box(x,y-rand(3),7+rand(20),4,color);
    }
    ridge(53,[[0,18],[.07,25],[.14,15],[.21,22],[.34,10],[.48,3],[.62,9],[.7,19],[.74,15],[.86,30],[.96,13],[1,15]],'#385775');
    ridge(58,[[0,25],[.11,18],[.19,16],[.27,8],[.52,1],[.71,7],[.88,16],[1,23]],'#294963');
    for(let x=0;x<w;x+=2+rand(3)){
      const top=52-15*Math.abs(2*x/w-1)-rand(12);
      for(let j=0;j<5;j++)box(x-j,top+j*3,j*2+1,12,'#213f56');
    }
    const snow='#dfedf5',shade='#92b8d5',blue='#b8d3e7';
    ridge(62,[[0,13],[.16,7],[.33,9],[.52,3],[.78,8],[.92,7],[1,13]],blue);
    ridge(68,[[0,12],[.22,6],[.46,9],[.57,8],[.83,2],[1,8]],snow);

    function fir(x,y,height,lit){
      const dark=lit?'#122e42':'#19394f', green=lit?'#1e4556':'#2c5366';
      box(x-1,y-height,3,height,dark);
      for(let i=1;i<=5;i++){
        const n=round(height*(.073+i*.038)),base=y-height+round(height*(i*.17+.035));
        for(let j=0;j<=n;j++) {
          const edge=base-n+j;
          box(x-j,edge,2*j+1,2,green);
          box(x,edge,j+1,2,dark);
          if(j<n*.84){
            box(x-j,edge,Math.max(2,round(j*.65)),2,lit?snow:blue);
            box(x+round(j*.34),edge,Math.max(1,round(j*.7)),2,shade);
          }
        }
        box(x-n+2,base,2*n-3,2,dark);
        box(x-round(n*.49),base+1,n,2,dark);
      }
      shape(lit?snow:blue,[x,y-height,1,3],[x-1,y-height+2,3,2]);
    }
    for(let x=-4;x<w;x+=8+rand(9)){
      const d=Math.abs(mid-x);
      if(d>32)fir(x,55+rand(7),20+rand(21),false);
    }
    // Lamplight, timber siding, a steep roof and a smoking chimney.
    at(mid,62,()=>{
      shape(shade,[-51,0,94,2],[-40,2,74,1],[-34,-1,79]);
      shape('#ffdda0',[-23,1,15,2],[-26,3,20],[4,0,10,2],[18,0,14,1]);
      for(let i=0;i<15;i++){
        const t=(i+time*1.4)%15;
        box(12+t*1.4+Math.sin(t)*1.5,-42-t,4+t*.43,2,t>11?'#304d65':'#50718b');
      }
      shape('#2e3041',[10,-41,7,15],[9,-42,9,2]);
      shape('#914e3d',[11,-40,4,11],[15,-39,1,3]);
      shape(snow,[9,-43,8],[10,-44,5]);
      box(-31,-21,62,21,'#3f2e36');
      for(let i=-19;i<0;i+=3){
        box(-30,i,31,2,'#a3583c');
        box(2,i,28,2,'#724039');
      }
      for(let i=0;i<19;i++){
        box(-15-i,-38+i,33+2*i,2,'#273e54');
        box(-15-i,-38+i,i*2+1,1,'#834535');
        box(-15+i,-38+i,33,2,i<14?snow:blue);
        box(-15-i,-38+i,3,2,snow);
        box(-14+i,-37+i,2,2,shade);
      }
      shape('#192e40',[-36,-19,6,2],[1,-19,35,3],[-32,-2,64,2],[-32,-18,2,17],[0,-19,2,19],[30,-18,2,17]);
      shape(blue,[6,-19,1,4],[14,-19,2,2],[26,-19,1,3],[30,-19,1,2],[-34,-19,1,3]);
      for(const [x,y,n] of [[-18,-27,5],[-26,-14,11],[6,-13,8],[19,-13,8]]){
        box(x-1,y-1,n+2,n+2,'#312734');
        box(x,y,n,n,'#ffb54e');
        box(x+1,y+1,n-2,n-2,'#ffec9b');
        box(x+Math.floor(n/2),y,1,n,'#9b4b2f');
        box(x,y+Math.floor(n/2),n,1,'#9b4b2f');
        box(x-1,y+n,n+2,1,snow);
      }
      shape('#302636',[-12,-15,9,15],[-13,-15,11,1]);
      box(-10,-13,5,13,'#754139');
      shape('#ffce76',[-10,-12,5,5],[-6,-5,1,1]);
      shape(snow,[-13,-16,11],[-33,-2,6,2],[-35,-1,9,2],[25,-1,9,2],[29,-2,3]);
    });
    for(let i=0;i<9;i++) {
      const x=mid-7+i*i*.45+(i%2?2:-2);
      box(x,64+i*2,2+i*.37,1,shade);
    }
    for(const d of [-1,1]){
      fir(mid+d*47,64,41,true);
      fir(mid+d*(w*.31),69,56,true);
      fir(mid+d*(w*.39),71,44,true);
      fir(mid+d*(w*.45),77,67,true);
    }
    ridge(84,[[0,15],[.11,10],[.26,6],[.39,1],[.56,0],[.69,6],[.88,8],[1,14]],blue);
    ridge(84,[[0,13],[.11,8],[.23,4],[.36,0],[.68,0],[.77,4],[.9,5],[1,12]],'#f3f9fa');
    for(let i=0;i<w*.96;i++){
      const speed=6+rand(10),y=(rand(h)+time*speed)%h;
      const x=(rand(w)+time*speed*.57+Math.sin(time+y*.2)*1.6)%w;
      box(x,y,i%17?1:2,1,i%3?snow:shade);
    }
  }

  const covers={snowbound,harbor:harborCover,office,rome,stars,elegy,actium:()=>window.drawActium(g,time,"essay")};
  // A single clock draws only visible scenes. Reconnect after the list is filtered.
  const scenes=new Map();
  const running=new Set();
  const progress=document.querySelector('.progress-lane span');
  let heroW,heroH,heroNarrow;
  function draw(s) {
    time=s.elapsed;
    seed=413;
    if(s.node===canvas) {
      w=heroW;h=heroH;tide=h-(heroNarrow?36:35);narrow=heroNarrow;
      frame();return;
    }
    w=s.node.width;h=s.node.height;g=s.ctx;
    narrow=w<290;
    g.clearRect(0,0,w,h);
    if(s.cover || s.opening)covers[s.key]();
    else journey[s.key]();
  }
  function layout(s) {
    const b=s.node.getBoundingClientRect();
    if(!b.width||!b.height)return;
    if(s.node===canvas) {
      narrow=heroNarrow=b.width<740;
      const px=narrow?Math.max(1.4,Math.min(2,b.width/237)):Math.min(3.1,Math.max(1.9,b.width/563));
      w=heroW=canvas.width=background.width=round(b.width/px);
      h=heroH=canvas.height=background.height=round(b.height/px);
      tide=h-(narrow?36:35);paintPort();
    } else if (s.key === 'elegy') {
      s.node.width=Math.max(186,round(b.width*60/b.height));
      s.node.height=60;
    } else if (s.key === 'snowbound') {
      s.node.width=Math.max(182,round(b.width*84/b.height));
      s.node.height=84;
    } else if (s.key === 'actium') {
      s.node.width=Math.max(220,round(b.width*100/b.height));
      s.node.height=100;
    } else {
      const v=s.node.classList;
      const small=matchMedia('(max-width:560px)').matches;
      s.node.width=s.opening ? 225 : s.cover?Math.max(220,round(b.width*60/b.height)):
        v.contains('vessel')?168:v.contains('passage')?(small?258:340):Math.max(274,round(b.width*115/b.height));
      s.node.height=s.opening || s.cover?60:v.contains('vessel')?68:v.contains('evening')?115:
        ['pilot','channel'].includes(s.key)?54:80;
    }
    draw(s);
  }
  function loop(){
    const now=performance.now();
    const dt=Math.min(.25,(now-last)/1000);
    last=now;
    for(const s of running){
      s.elapsed+=dt;
      if(s.cover && s.elapsed>=4.7)running.delete(s);
      draw(s);
    }
    if(!running.size){clearInterval(timer);timer=0}
  }
  function update() {
    running.clear();
    if(button){
      const label=(still?'Play ':'Pause ')+(canvas?'ships':'animation');
      button.title=label;button.setAttribute('aria-label',label);button.classList.toggle('paused',still);
    }
    if(!still&&!document.hidden&&!document.querySelector('dialog[open]')){
      for(const s of scenes.values()) {
        if(s.visible && (!s.cover || (s.hover||s.focus)&&s.elapsed<4.7))running.add(s);
      }
    }
    if(running.size && !timer){last=performance.now();timer=setInterval(loop,83)}
    if(!running.size && timer){clearInterval(timer);timer=0}
  }
  const sizes=new ResizeObserver(entries=>{
    for(const e of entries){const s=scenes.get(e.target);if(s)layout(s)}
  });
  const view=new IntersectionObserver(entries=>{
    for(const e of entries){const s=scenes.get(e.target);if(s)s.visible=e.isIntersecting}
    update();
  });
  function attach() {
    for(const node of scenes.keys()){
      if(!node.isConnected){view.unobserve(node);sizes.unobserve(node);scenes.delete(node)}
    }
    for(const node of document.querySelectorAll('#harbor,canvas[data-scene]')){
      if(scenes.has(node))continue;
      const s={node,ctx:node.getContext('2d'),key:node.dataset.scene,cover:node.classList.contains('cover'),opening:node.classList.contains('panorama'),elapsed:0,visible:false};
      scenes.set(node,s);
      if(s.cover){
        const row=node.closest('.writing-row');
        function set(key,value){
          if(value && !s.focus&&!s.hover && !still)s.elapsed=0;
          s[key]=value;update();
        }
        row.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')set('hover',true)});
        row.addEventListener('pointerleave',()=>set('hover',false));
        row.addEventListener('focusin',()=>set('focus',true));
        row.addEventListener('focusout',()=>set('focus',false));
      }
      layout(s);sizes.observe(node);view.observe(node);
    }
    update();
  }
  if(button){
    button.hidden=false;
    button.addEventListener('click',()=>{still=!still;update()});
  }
  if(button&&progress){
    new MutationObserver(update).observe(document.querySelector('dialog'),{attributes:true,attributeFilter:['open']});
    const prose=document.querySelector('.prose');
    const move=()=>{
      const b=prose.getBoundingClientRect();
      const total=Math.max(1,b.height-innerHeight+80);
      const pc=Math.max(0,Math.min(1,(80-b.top)/total));
      progress.style.left=(pc*100)+'%';
    };
    addEventListener('scroll',move,{passive:true});
    new ResizeObserver(move).observe(prose);
    move();
  }
  document.addEventListener('writingcovers',attach);
  document.addEventListener('visibilitychange',update);
  reduce.addEventListener('change',()=>{still=reduce.matches;update()});
  attach();
})();
