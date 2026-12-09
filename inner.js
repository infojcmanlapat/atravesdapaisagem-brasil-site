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
  /* Justified rows (Flickr / Google Photos style) for Paisagens albums.
     Each photo keeps its aspect ratio; rows are filled edge to edge with even gutters.
     Without JS the CSS flex fallback shows fixed-height rows that keep each ratio. */
  var gal=d.getElementById('gal');
  if(gal){
    var cells=[].slice.call(gal.querySelectorAll('.gal-i'));
    var ratios=cells.map(function(){ return 1.5; });
    var readRatio=function(i){
      var im=cells[i].querySelector('img');
      if(im && im.naturalWidth && im.naturalHeight) ratios[i]=im.naturalWidth/im.naturalHeight;
    };
    var layout=function(){
      var W=gal.clientWidth; if(!W) return;
      var gap=parseFloat(getComputedStyle(gal).columnGap)||6;
      var rowRaw=(getComputedStyle(gal).getPropertyValue('--row')||'').trim();
      var target=parseFloat(rowRaw)||200;
      if(/rem$/.test(rowRaw)) target*=parseFloat(getComputedStyle(d.documentElement).fontSize)||16;
      /* mobile: aim for rows that fit about 2 photos */
      if(W<560) target=Math.max(target, W/1.9); /* phones: about 2 photos per row */
      var rows=[], row=[], sum=0;
      cells.forEach(function(c,i){
        row.push(i); sum+=ratios[i];
        var w=sum*target+gap*(row.length-1);
        if(w>=W){ rows.push({idx:row,sum:sum,full:true}); row=[]; sum=0; }
      });
      if(row.length) rows.push({idx:row,sum:sum,full:false});
      rows.forEach(function(r){
        var avail=W-gap*(r.idx.length-1);
        var h=avail/r.sum;
        if(!r.full) h=Math.min(h,target*1.15);
        h=Math.floor(h);
        var used=0;
        r.idx.forEach(function(i,k){
          var w=Math.floor(ratios[i]*h);
          if(r.full && k===r.idx.length-1) w=avail-used; /* absorb rounding on the right edge */
          used+=w;
          cells[i].style.setProperty('--gw',w+'px');
          cells[i].style.setProperty('--gh',h+'px');
        });
      });
      gal.classList.add('is-justified');
    };
    var relayout=function(){ cells.forEach(function(c,i){ readRatio(i); }); layout(); };
    cells.forEach(function(c,i){
      var im=c.querySelector('img'); if(!im) return;
      if(im.complete && im.naturalWidth) readRatio(i);
      else im.addEventListener('load',function(){ readRatio(i); layout(); });
    });
    layout();
    var t; window.addEventListener('resize',function(){ clearTimeout(t); t=setTimeout(layout,80); });
    if(window.ResizeObserver){ new ResizeObserver(function(){ layout(); }).observe(gal); }
    if(d.fonts && d.fonts.ready) d.fonts.ready.then(relayout);
  }

  /* Diário posts: inline images go full width; a Markdown title (or an image that is the
     only thing in a <figure>) becomes a caption. Clicking opens the lightbox. */
  var jb=d.querySelector('.jbody');
  if(jb){
    var n=0;
    jb.querySelectorAll('img').forEach(function(im){
      var p=im.parentNode;
      var only = p && p.children.length===1 && (p.tagName==='P' || p.tagName==='FIGURE');
      if(!only) return;
      var cap=(im.getAttribute('title')||'').trim();
      var fig=d.createElement('figure'); fig.className='jfig';
      var btn=d.createElement('button'); btn.type='button'; btn.className='jfig-b';
      btn.setAttribute('data-lb', n++);
      btn.setAttribute('data-src', im.getAttribute('src'));
      btn.setAttribute('data-caption', cap);
      btn.setAttribute('aria-label', 'Ampliar foto' + (cap ? ': ' + cap : ''));
      im.setAttribute('loading','lazy'); im.setAttribute('decoding','async');
      p.parentNode.insertBefore(fig,p);
      btn.appendChild(im); fig.appendChild(btn);
      if(cap){ var fc=d.createElement('figcaption'); fc.textContent=cap; fig.appendChild(fc); }
      p.parentNode.removeChild(p);
    });
  }
  /* Lightbox: Paisagens album photos and inline images in Diário posts */
  var lb=d.getElementById('lb');
  var items=[].slice.call(d.querySelectorAll('[data-lb]'));
  if(lb && items.length){
    var img=lb.querySelector('.lb-img'), cur=0, last=null;
    var set=function(sel,t){ var e=lb.querySelector(sel); if(e) e.textContent=t||''; };
    var show=function(i){
      cur=(i+items.length)%items.length; var b=items[cur].dataset;
      img.src=b.src; img.alt=b.alt||b.caption||b.title||'';
      if(b.place!==undefined) set('.lb-k',b.place);
      set('.lb-t',b.title); set('.lb-d',b.date); set('.lb-c',b.caption);
      set('.lb-n', items.length>1 ? (cur+1)+' / '+items.length : '');
    };
    var open=function(i){
      last=d.activeElement; show(i);
      lb.classList.toggle('single',items.length<2);
      if(lb.showModal) lb.showModal(); else lb.setAttribute('open','');
      d.body.style.overflow='hidden';
    };
    var close=function(){ if(lb.close) lb.close(); else lb.removeAttribute('open'); };
    lb.addEventListener('close',function(){ d.body.style.overflow=''; if(last) last.focus(); });
    items.forEach(function(b,i){ b.addEventListener('click',function(e){ e.preventDefault(); open(i); }); });
    lb.querySelector('.lb-x').addEventListener('click',close);
    var pv=lb.querySelector('.lb-prev'), nx=lb.querySelector('.lb-next');
    if(pv) pv.addEventListener('click',function(){ show(cur-1); });
    if(nx) nx.addEventListener('click',function(){ show(cur+1); });
    lb.addEventListener('click',function(e){ if(e.target===lb||e.target.classList.contains('lb-in')) close(); });
    d.addEventListener('keydown',function(e){
      if(!lb.open) return;
      if(e.key==='ArrowLeft'){ e.preventDefault(); show(cur-1); }
      else if(e.key==='ArrowRight'){ e.preventDefault(); show(cur+1); }
    });
    var x0=null,y0=null;
    lb.addEventListener('touchstart',function(e){ x0=e.touches[0].clientX; y0=e.touches[0].clientY; },{passive:true});
    lb.addEventListener('touchend',function(e){
      if(x0===null) return;
      var dx=e.changedTouches[0].clientX-x0, dy=e.changedTouches[0].clientY-y0;
      if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)) show(cur+(dx<0?1:-1));
      x0=null; y0=null;
    });
  }

})();
