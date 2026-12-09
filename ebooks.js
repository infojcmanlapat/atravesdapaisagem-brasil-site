/* E-books band (home) and related e-book card (Português, Diário).
   Reads the shop's public feed (CORS *). On any failure the static «Em breve» state stays. */
(function(){
  var d=document;
  var cache={};
  function feed(url){
    if(!cache[url]) cache[url]=fetch(url,{mode:'cors'}).then(function(r){ if(!r.ok) throw 0; return r.json(); });
    return cache[url];
  }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function money(j,n){ var c=j.currency||{}; return (c.symbol||'R$')+'\u00a0'+Number(n).toLocaleString(c.locale||'pt-BR',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}); }
  function priceText(j,b){ return b.price>0 ? money(j,b.price) : 'Em breve'; }

  var strip=d.getElementById('ebooks');
  if(strip){
    feed(strip.dataset.feed).then(function(j){
      var all=(j.ebooks||[]).slice();
      if(!all.length) return;
      all.sort(function(a,b){ return (b.featured?1:0)-(a.featured?1:0) || (a.order-b.order); });
      var max=parseInt(strip.dataset.max,10)||6, pick=all.slice(0,max);
      var row=strip.querySelector('.ebs-row');
      row.innerHTML=pick.map(function(b){
        return '<li><a href="'+esc(b.url)+'" aria-label="'+esc(b.title)+'">'+
          (b.cover?'<img class="'+(b.cover_fit==='contain'?'fit-contain':'')+'" src="'+esc(b.cover)+'" width="600" height="800" alt="Capa do e-book '+esc(b.title)+'" loading="lazy" decoding="async">':'<span class="ebs-ph">'+esc(b.title)+'</span>')+
          '<span class="ebs-n">'+esc(b.title)+'</span><span class="ebs-p'+(b.price>0?'':' soon')+'">'+esc(priceText(j,b))+'</span></a></li>';
      }).join('');
      row.hidden=false;
      var soon=strip.querySelector('.ebs-soon'); if(soon) soon.hidden=true;
      var n=j.count||all.length;
      strip.querySelector('.ebs-t').textContent=(strip.dataset.heading||'E-books: {n}').replace('{n}',n);
      strip.classList.add('has-books');
    }).catch(function(){});
  }

  d.querySelectorAll('.reb[data-ebook]').forEach(function(el){
    feed(el.dataset.feed).then(function(j){
      var b=(j.ebooks||[]).filter(function(x){ return x.slug===el.dataset.ebook; })[0];
      if(!b) return;
      el.innerHTML=(b.cover?'<a class="reb-c" href="'+esc(b.url)+'" tabindex="-1" aria-hidden="true"><img class="'+(b.cover_fit==='contain'?'fit-contain':'')+'" src="'+esc(b.cover)+'" width="600" height="800" alt="" loading="lazy" decoding="async"></a>':'')+
        '<div class="reb-b"><span class="reb-k">E-book relacionado</span><h2 class="reb-t"><a href="'+esc(b.url)+'">'+esc(b.title)+'</a></h2>'+
        (b.short?'<p class="reb-s">'+esc(b.short)+'</p>':'')+
        '<p class="reb-f"><span class="reb-p'+(b.price>0?'':' soon')+'">'+esc(priceText(j,b))+'</span><a class="reb-a" href="'+esc(b.url)+'">Ver e-book <span aria-hidden="true">\u2192</span></a></p></div>';
      el.hidden=false;
    }).catch(function(){});
  });
})();
