(function(){
  // Bola dunia: meridian berputar pelan
  var g=document.getElementById('globe'),NS='http://www.w3.org/2000/svg',R=205,cx=300,cy=300,M=[],reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);g.appendChild(e);return e}
  if(g){
    [-60,-30,0,30,60].forEach(function(l){
      var s=Math.sin(l*Math.PI/180),c=Math.cos(l*Math.PI/180),rx=R*c,y=cy+R*s*0.42,ry=rx*0.2;
      el('path',{d:'M'+(cx-rx)+' '+y+' A'+rx+' '+ry+' 0 0 0 '+(cx+rx)+' '+y});
    });
    for(var i=0;i<6;i++)M.push(el('ellipse',{cx:cx,cy:cy,rx:R,ry:R}));
    var t0=performance.now();
    function draw(t){
      var th=((t-t0)/1000)*0.18;
      M.forEach(function(e,i){var a=th+i*Math.PI/6;e.setAttribute('rx',Math.abs(R*Math.sin(a)).toFixed(2));});
      if(!reduce)requestAnimationFrame(draw);
    }
    draw(t0);
    if(!reduce)requestAnimationFrame(draw);
  }
  // Tab kelas
  var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
  function pick(t){tabs.forEach(function(b){var on=b===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;document.getElementById(b.getAttribute('aria-controls')).hidden=!on;});t.focus();}
  tabs.forEach(function(b,i){
    b.addEventListener('click',function(){pick(b)});
    b.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight')pick(tabs[(i+1)%tabs.length]);
      if(e.key==='ArrowLeft')pick(tabs[(i+tabs.length-1)%tabs.length]);
    });
  });
  // Menu seluler
  var mb=document.querySelector('.menu-btn'),nav=document.getElementById('menu');
  mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);});
  nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');}});
  // WhatsApp
  var base='https://wa.me/6285862814767?text=';
  document.querySelectorAll('[data-wa]').forEach(function(a){
    if(a.classList.contains('btn'))a.href=base+encodeURIComponent('Assalamu\u2019alaikum, saya ingin menanyakan pendaftaran murid baru di SMK IT Al-Kasyaf.');
  });
  var f=document.getElementById('wa-form');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var d=new FormData(f),msg='Assalamu\u2019alaikum, saya '+d.get('nama').trim()+'.\n\n'+d.get('pesan').trim();
    window.open(base+encodeURIComponent(msg),'_blank','noopener');
  });
  // Penanda menu aktif
  var links=[].slice.call(document.querySelectorAll('nav a')),secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){links.forEach(function(a){a.removeAttribute('aria-current')});var i=secs.indexOf(en.target);if(i>-1)links[i].setAttribute('aria-current','true');}})},{rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(s){s&&io.observe(s)});
  }
  document.getElementById('yr').textContent=new Date().getFullYear();
})();
