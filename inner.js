(function(){
  var d=document;
  /* click-to-load YouTube player on vlog pages (no YouTube cookies until a click) */
  d.querySelectorAll('.yt[data-yt]').forEach(function(v){
    var b=v.querySelector('.yt-play'); if(!b) return;
    b.addEventListener('click',function(){
      var f=d.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(v.dataset.yt)+'?autoplay=1&rel=0';
      f.title=v.dataset.title||'Vídeo do YouTube';
      f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen=true;
      v.innerHTML=''; v.appendChild(f);
    });
  });
  /* Paisagens lightbox */
  var lb=d.getElementById('lb');
  var items=[].slice.call(d.querySelectorAll('[data-lb]'));
  if(lb && items.length){
    var img=lb.querySelector('.lb-img'), cur=0, last=null;
    var set=function(sel,t){ lb.querySelector(sel).textContent=t||''; };
    var show=function(i){
      cur=(i+items.length)%items.length; var b=items[cur].dataset;
      img.src=b.src; img.alt=b.title||b.place||'';
      set('.lb-k',b.place); set('.lb-t',b.title); set('.lb-d',b.date); set('.lb-c',b.caption);
    };
    var open=function(i){
      last=d.activeElement; show(i);
      lb.classList.toggle('single',items.length<2);
      if(lb.showModal) lb.showModal(); else lb.setAttribute('open','');
      d.body.style.overflow='hidden';
    };
    var close=function(){ if(lb.close) lb.close(); else lb.removeAttribute('open'); };
    lb.addEventListener('close',function(){ d.body.style.overflow=''; if(last) last.focus(); });
    items.forEach(function(b,i){ b.addEventListener('click',function(){ open(i); }); });
    lb.querySelector('.lb-x').addEventListener('click',close);
    lb.querySelector('.lb-prev').addEventListener('click',function(){ show(cur-1); });
    lb.querySelector('.lb-next').addEventListener('click',function(){ show(cur+1); });
    lb.addEventListener('click',function(e){ if(e.target===lb||e.target.classList.contains('lb-in')) close(); });
    lb.addEventListener('keydown',function(e){
      if(e.key==='ArrowLeft') show(cur-1);
      else if(e.key==='ArrowRight') show(cur+1);
    });
    var x0=null;
    lb.addEventListener('touchstart',function(e){ x0=e.touches[0].clientX; },{passive:true});
    lb.addEventListener('touchend',function(e){ if(x0===null) return; var dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>50) show(cur+(dx<0?1:-1)); x0=null; });
  }
})();
