/* Música page player: one <audio>, playlist from _data/playlist.yml (rendered in musica/index.html).
   After the last track ends, playback stops (no loop). */
(function(){
  var root = document.getElementById('mp');
  if(!root) return;
  var audio = root.querySelector('.mp-audio');
  var items = [].slice.call(root.querySelectorAll('.mp-item'));
  if(!audio || !items.length) return;
  var $ = function(s){ return root.querySelector(s); };
  var playBtn = $('.mp-play'), prevBtn = $('.mp-prev'), nextBtn = $('.mp-next');
  var muteBtn = $('.mp-mute'), volR = $('.mp-volr'), pos = $('.mp-pos');
  var cur = $('.mp-cur'), dur = $('.mp-dur'), idxEl = $('.mp-idx'), titleEl = $('.mp-title'), artistEl = $('.mp-artist');
  var index = 0, seeking = false;

  function fmt(s){
    if(!isFinite(s) || s < 0) s = 0;
    s = Math.floor(s);
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }
  function fill(r){
    var max = parseFloat(r.max) || 0;
    r.style.setProperty('--p', (max ? (parseFloat(r.value) / max) * 100 : 0) + '%');
  }
  function fmtTotal(s){ return fmt(Math.round(s)); }
  function setPlaying(on){
    root.classList.toggle('is-playing', on);
    playBtn.setAttribute('aria-label', on ? 'Pausar' : 'Tocar');
  }
  function syncTime(){
    var d = audio.duration;
    if(isFinite(d) && d > 0){
      pos.max = d;
      dur.textContent = fmtTotal(d);
      var cell = items[index].querySelector('.mp-item-d');
      if(cell) cell.textContent = fmtTotal(d);
    }
    if(!seeking){ pos.value = audio.currentTime || 0; }
    cur.textContent = fmt(seeking ? pos.value : audio.currentTime);
    pos.setAttribute('aria-valuetext', fmt(pos.value) + ' de ' + fmt(pos.max));
    fill(pos);
  }

  function load(i, autoplay){
    index = (i + items.length) % items.length;
    items.forEach(function(b, k){
      var on = k === index;
      b.classList.toggle('is-active', on);
      if(on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    var b = items[index];
    if(audio.getAttribute('src') !== b.dataset.src){
      audio.src = b.dataset.src;
      audio.load();
    }
    idxEl.textContent = index + 1;
    titleEl.textContent = b.dataset.title;
    artistEl.textContent = b.dataset.artist;
    var known = b.querySelector('.mp-item-d').textContent.trim();
    dur.textContent = known || '0:00';
    pos.max = 0; pos.value = 0; cur.textContent = '0:00'; fill(pos);
    if(autoplay) play(); else setPlaying(false);
  }
  function play(){
    var p = audio.play();
    if(p && p.catch) p.catch(function(){ setPlaying(false); });
  }

  playBtn.addEventListener('click', function(){ audio.paused ? play() : audio.pause(); });
  prevBtn.addEventListener('click', function(){
    if(audio.currentTime > 3){ audio.currentTime = 0; syncTime(); }
    else load(index - 1, !audio.paused);
  });
  nextBtn.addEventListener('click', function(){ load(index + 1, !audio.paused); });
  items.forEach(function(b, k){
    b.addEventListener('click', function(){
      if(k === index){ audio.paused ? play() : audio.pause(); }
      else load(k, true);
    });
  });

  audio.addEventListener('play', function(){ setPlaying(true); });
  audio.addEventListener('pause', function(){ setPlaying(false); });
  audio.addEventListener('timeupdate', syncTime);
  audio.addEventListener('loadedmetadata', syncTime);
  audio.addEventListener('durationchange', syncTime);
  audio.addEventListener('ended', function(){
    if(index < items.length - 1) load(index + 1, true);
    else { load(0, false); }  // end of playlist: stop, ready at track 1
  });

  pos.addEventListener('input', function(){ seeking = true; cur.textContent = fmt(pos.value); fill(pos); });
  pos.addEventListener('change', function(){
    seeking = false;
    if(isFinite(audio.duration)) audio.currentTime = parseFloat(pos.value);
    syncTime();
  });

  function syncVol(){
    var muted = audio.muted || audio.volume === 0;
    root.classList.toggle('is-muted', muted);
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', muted ? 'Ativar som' : 'Silenciar');
    volR.value = audio.muted ? 0 : audio.volume;
    volR.setAttribute('aria-valuetext', Math.round(volR.value * 100) + '%');
    fill(volR);
  }
  muteBtn.addEventListener('click', function(){
    if(audio.muted || audio.volume === 0){ audio.muted = false; if(audio.volume === 0) audio.volume = 1; }
    else audio.muted = true;
  });
  volR.addEventListener('input', function(){
    audio.volume = parseFloat(volR.value);
    audio.muted = audio.volume === 0;
  });
  audio.addEventListener('volumechange', syncVol);

  // Fill in unknown durations from each file's metadata (only if the list cell is empty).
  items.forEach(function(b){
    var cell = b.querySelector('.mp-item-d');
    if(cell.textContent.trim()) return;
    var a = new Audio();
    a.preload = 'metadata';
    a.addEventListener('loadedmetadata', function(){ if(isFinite(a.duration)) cell.textContent = fmtTotal(a.duration); a.removeAttribute('src'); });
    a.src = b.dataset.src;
  });

  syncVol();
  syncTime();
})();
