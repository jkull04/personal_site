(() => {
  const mobile=matchMedia('(max-width:1020px)');
  const jump=document.querySelector('#jump'), menu=document.querySelector('#sections');
  const links=[...menu.querySelectorAll('a')];
  const sections=links.map(a=>document.querySelector(a.hash));
  const toc=document.querySelector('.contents');
  let active=0;
  function update() {
    let n=0;
    for(const [i,s] of sections.entries()) if(s.getBoundingClientRect().top<=innerHeight*.24)n=i;
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)n=links.length-1;
    if(active!==n) {
      links[active].removeAttribute('aria-current');
      links[n].setAttribute('aria-current','location');
      active=n;
    }
  }
  function toggle(open) {
    jump.hidden=!mobile.matches;
    jump.setAttribute('aria-expanded',String(open));
    menu.hidden=mobile.matches&&!open;
    toc.scrollTop=0;
  }
  jump.addEventListener('click',()=>toggle(menu.hidden));
  mobile.addEventListener('change',()=>toggle(false));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && mobile.matches && !menu.hidden){toggle(false);jump.focus()}
  });
  document.addEventListener('click',e=>{
    if(mobile.matches && !menu.hidden && !toc.contains(e.target))toggle(false)
  });
  toc.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)});
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  toggle(false);update();
  // A reference keeps its original anchor, so Back restores the reading position.
  const returnLink=document.createElement('a');
  returnLink.className='return';returnLink.hidden=true;
  returnLink.append(document.querySelector('.endlinks svg').cloneNode(true),'Return to text');
  function placeReturn(){
    const slot=mobile.matches?document.querySelector('.toc-bar'):toc;
    slot.append(returnLink);
  }
  placeReturn();mobile.addEventListener('change',placeReturn);
  let source=null;
  document.querySelectorAll('.ref').forEach(link=>link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    source=link;
    const ref=document.querySelector(link.hash);
    ref.closest('details').open=true;
    returnLink.href='#'+link.closest('p').id;
    returnLink.hidden=false;
  }));
  returnLink.addEventListener('click',e=>{
    if(source && location.hash===source.hash) {e.preventDefault();history.back()}
    returnLink.hidden=true;
    if(source)source.focus({preventScroll:true});
  });
  function reveal() {
    const dest=document.getElementById(location.hash.slice(1));
    if(source && source.hash!==location.hash)returnLink.hidden=true;
    if(dest){
      const group=dest.closest('details');
      if(group){group.open=true;dest.scrollIntoView({block:'start'})}
    }
    update();
  }
  addEventListener('hashchange',reveal);
  reveal();
  document.querySelectorAll('.wide').forEach(scroller=>{
    const row=document.createElement('div');
    row.className='pan';
    row.append('Scroll across the table');
    const arrows=document.createElement('span');
    const [prev,next]=[-1,1].map(step=>{
      const btn=document.createElement('button');
      btn.type='button';
      btn.setAttribute('aria-label',step<0?'Previous columns':'Next columns');
      btn.setAttribute('aria-controls',scroller.id);
      btn.append(document.querySelector('.back svg').cloneNode(true));
      btn.addEventListener('click',()=>{
        scroller.scrollLeft+=step*Math.max(92,scroller.clientWidth-165);
      });
      arrows.append(btn);return btn;
    });
    row.append(arrows);scroller.before(row);
    function sync() {
      const limit=scroller.scrollWidth-scroller.clientWidth;
      row.hidden=limit<=1;
      prev.disabled=scroller.scrollLeft<1;
      next.disabled=scroller.scrollLeft>=limit-1;
    }
    scroller.addEventListener('scroll',sync,{passive:true});
    new ResizeObserver(sync).observe(scroller);
    sync();
  });
  const viewer=document.getElementById('viewer');
  const large=new Image();viewer.append(large);
  document.querySelectorAll('.enlarge').forEach(link=>link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!viewer.showModal)return;
    e.preventDefault();
    document.getElementById('viewer-title').textContent=link.parentElement.querySelector('figcaption').textContent;
    large.src=link.href;large.alt=link.querySelector('img').alt;
    large.classList.remove('zoom');
    viewer.showModal();
    viewer.scrollTo(0,0);
  }));
  large.addEventListener('click',e=>{
    const fx=e.offsetX/large.offsetWidth,fy=e.offsetY/large.offsetHeight;
    large.classList.toggle('zoom');
    viewer.scrollTo(fx*large.offsetWidth-viewer.clientWidth/2,fy*large.offsetHeight-viewer.clientHeight/2)
  });
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
  document.getElementById('close').addEventListener('click',()=>viewer.close());
})();
