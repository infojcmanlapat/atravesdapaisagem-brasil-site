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

  var pill=d.getElementById('wave-player');
  var audio=d.getElementById('hero-audio');
  if(pill && audio){
    var source=audio.querySelector('source');
    var src=(source && source.getAttribute('src')) || audio.getAttribute('src') || '';
    if(src){
      var playingLabel='Pausar Em Bons Lençóis, de JCM Music';
      var pausedLabel='Ouvir Em Bons Lençóis, de JCM Music';
      function setState(on){
        pill.classList.toggle('is-playing', on);
        pill.setAttribute('aria-pressed', on ? 'true' : 'false');
        pill.setAttribute('aria-label', on ? playingLabel : pausedLabel);
      }
      pill.addEventListener('click', function(){
        if(audio.paused){
          var play=audio.play();
          if(play && play.catch) play.catch(function(){ setState(false); });
        } else {
          audio.pause();
        }
      });
      audio.addEventListener('play', function(){ setState(true); });
      audio.addEventListener('pause', function(){ setState(false); });
      audio.addEventListener('ended', function(){ setState(false); audio.currentTime=0; });
    }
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
