(function(){
  var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
  function show(i){
    tabs.forEach(function(t,k){
      var on=k===i;
      t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;
      document.getElementById('p'+k).hidden=!on;
    });
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){show(i)});
    t.addEventListener('keydown',function(e){
      var n=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:null;
      if(n===null)return;n=(n+tabs.length)%tabs.length;show(n);tabs[n].focus();
    });
  });
  document.getElementById('theme').addEventListener('click',function(){
    var r=document.documentElement,cur=r.getAttribute('data-theme');
    if(!cur)cur=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
    r.setAttribute('data-theme',cur==='dark'?'light':'dark');
  });

  // phone screens
  var screens=[].slice.call(document.querySelectorAll('.screen')),
      dots=[].slice.call(document.querySelectorAll('.dots button')),
      cur=0,timer=null,phone=document.querySelector('.phone');
  function go(n){
    if(n===cur)return;
    screens[cur].classList.remove('on');screens[cur].classList.add('out');
    var prev=screens[cur];setTimeout(function(){prev.classList.remove('out')},500);
    cur=n;screens[cur].classList.remove('out');screens[cur].classList.add('on');
    dots.forEach(function(d,k){d.setAttribute('aria-current',k===cur)});
  }
  function play(){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    stop();timer=setInterval(function(){go((cur+1)%screens.length)},4000);
  }
  function stop(){clearInterval(timer)}
  dots.forEach(function(d,i){d.addEventListener('click',function(){go(i);play()})});
  phone.addEventListener('mouseenter',stop);phone.addEventListener('mouseleave',play);
  play();

  // scroll reveal
  var items=[].slice.call(document.querySelectorAll('.head,.tabs,.panel,.how li,.feat div,.faq details,.cta,.rform'));
  items.forEach(function(el){
    el.classList.add('reveal');
    var i=[].indexOf.call(el.parentNode.children,el);
    el.style.setProperty('--d',(i%4)*90+'ms');
  });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
      });
    },{threshold:.15,rootMargin:'0px 0px -40px 0px'});
    items.forEach(function(el){io.observe(el)});
  }else{
    items.forEach(function(el){el.classList.add('in')});
  }
})();
