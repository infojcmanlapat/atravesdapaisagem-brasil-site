(function(){
  var d=document;
  var toggle=d.querySelector('.nav-toggle');
  var nav=d.getElementById('nav');
  if(toggle && nav){
    toggle.addEventListener('click', function(){
      var open=nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded','false');
      });
    });
  }

  /* Home hero player: same playlist (_data/playlist.yml) and same rules as the Música player (player.js):
     next wraps to track 1; prev restarts if >3 s in; auto-advance on end; after the last track, stop at track 1. */
  var pill=d.getElementById('wave-player');
  var audio=d.getElementById('hero-audio');
  var wrap=d.getElementById('wave-wrap');
  var tracks=[];
  try{ tracks=JSON.parse((d.getElementById('hero-playlist')||{}).textContent||'[]')||[]; }catch(e){ tracks=[]; }
  tracks=tracks.filter(function(t){ return t && t.file; });
  if(pill && audio && wrap && tracks.length){
    var prevBtn=wrap.querySelector('.wave-prev'), nextBtn=wrap.querySelector('.wave-next');
    var nEl=wrap.querySelector('.wave-now-n'), tEl=wrap.querySelector('.wave-now-t');
    var index=0;
    function label(on){
      var t=tracks[index];
      return (on ? 'Pausar ' : 'Ouvir ')+t.title+', de '+(t.artist||'JCM Music');
    }
    function setState(on){
      pill.classList.toggle('is-playing', on);
      pill.setAttribute('aria-pressed', on ? 'true' : 'false');
      pill.setAttribute('aria-label', label(on));
    }
    function play(){
      var p=audio.play();
      if(p && p.catch) p.catch(function(){ setState(false); });
    }
    function load(i, autoplay){
      index=(i+tracks.length)%tracks.length;
      var t=tracks[index];
      if(audio.getAttribute('src')!==t.file){ audio.src=t.file; audio.load(); }
      pill.setAttribute('title', t.title+' — '+(t.artist||'JCM Music'));
      if(nEl) nEl.textContent=index+1;
      if(tEl) tEl.textContent=t.title;
      if(autoplay) play(); else setState(false);
    }
    pill.addEventListener('click', function(){ audio.paused ? play() : audio.pause(); });
    if(prevBtn) prevBtn.addEventListener('click', function(){
      if(audio.currentTime>3) audio.currentTime=0;
      else load(index-1, !audio.paused);
    });
    if(nextBtn) nextBtn.addEventListener('click', function(){ load(index+1, !audio.paused); });
    audio.addEventListener('play', function(){ setState(true); });
    audio.addEventListener('pause', function(){ setState(false); });
    audio.addEventListener('ended', function(){
      if(index<tracks.length-1) load(index+1, true);
      else load(0, false);  // end of playlist: stop, ready at track 1
    });
    if(tracks.length<2){ if(prevBtn) prevBtn.hidden=true; if(nextBtn) nextBtn.hidden=true; }
    load(0, false);
  }

  var form=d.getElementById('news-form');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var honey=form.querySelector('[name="_honey"]');
      if(honey && honey.value) return;
      var msg=form.querySelector('.form-msg');
      var btn=form.querySelector('.news-btn') || form.querySelector('button');
      var data=new FormData(form);
      btn.disabled=true;
      fetch('https://formsubmit.co/ajax/brasil@jcmsite.com',{
        method:'POST',
        headers:{'Accept':'application/json'},
        body:data
      }).then(function(r){
        return r.json().then(function(j){
          if(!r.ok) throw j;
          return j;
        }, function(){
          if(!r.ok) throw new Error('fail');
          return {};
        });
      }).then(function(){
        window.location.href='thanks/';
      }).catch(function(){
        if(msg){
          msg.textContent='Algo deu errado. Tente novamente ou escreva para brasil@jcmsite.com.';
          msg.className='form-msg err';
          msg.hidden=false;
        }
        btn.disabled=false;
      });
    });
  }
})();
