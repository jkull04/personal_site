(() => {
  const trigger = document.getElementById('menu');
  const nav = document.getElementById('primary-list');
  const mobile = matchMedia('(max-width: 800px)');
  function toggle(open) {
    trigger.hidden=!mobile.matches;
    trigger.setAttribute('aria-expanded',String(open));
    nav.hidden=mobile.matches&&!open;
  }
  trigger.addEventListener('click',()=>toggle(nav.hidden));
  mobile.addEventListener('change',()=>toggle(false));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !nav.hidden && mobile.matches){toggle(false);trigger.focus()}
  });
  nav.addEventListener('click',()=>toggle(false));
  toggle(false);
})();
