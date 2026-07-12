(() => {
  const SRC = 'chapter-wall-assets/bgm.mp4';
  const STATE_KEY = 'to-xm-bgm-state-v2';
  if (window.__toXmMusicLoaded) return;
  window.__toXmMusicLoaded = true;

  const readSaved = () => {
    try { return JSON.parse(localStorage.getItem(STATE_KEY) || '{}'); }
    catch { return {}; }
  };
  const saved = readSaved();
  const audio = document.createElement('audio');
  audio.src = SRC;
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = typeof saved.volume === 'number' ? saved.volume : 0.38;
  audio.style.display = 'none';
  document.body.appendChild(audio);

  const resumeTime = Number.isFinite(saved.time) ? Math.max(0, saved.time) : 0;
  audio.addEventListener('loadedmetadata', () => {
    if (resumeTime > 0 && Number.isFinite(audio.duration) && audio.duration > 0) {
      try { audio.currentTime = resumeTime % audio.duration; } catch {}
    }
    if (saved.playing !== false) start();
  }, {once:true});

  const style = document.createElement('style');
  style.textContent = `
    .toxm-music-toggle{
      position:fixed;z-index:2147483000;left:18px;bottom:16px;
      width:42px;height:42px;border:0;border-radius:999px;
      background:rgba(246,241,232,.78);color:#5b3434;
      box-shadow:0 5px 16px rgba(38,20,16,.18),inset 0 0 0 1px rgba(90,60,48,.14);
      font:22px/1 "KaiTi","STKaiti","Segoe Print",serif;
      cursor:pointer;backdrop-filter:blur(5px);
      transition:transform .18s ease,opacity .18s ease,background .18s ease;
      opacity:.72;
    }
    .toxm-music-toggle:hover{opacity:1;transform:translateY(-2px) rotate(-4deg);background:rgba(255,250,241,.92)}
    .toxm-music-toggle.off{opacity:.46}
  `;
  document.head.appendChild(style);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'toxm-music-toggle';
  btn.setAttribute('aria-label', '背景音乐开关');
  document.body.appendChild(btn);

  let wantedPlaying = saved.playing !== false;
  let hasUserGesture = false;

  function persist() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify({
        playing: wantedPlaying,
        time: Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
        volume: audio.volume
      }));
    } catch {}
  }

  function render() {
    btn.textContent = wantedPlaying ? '♫' : '×';
    btn.classList.toggle('off', !wantedPlaying);
    btn.setAttribute('aria-pressed', String(wantedPlaying));
  }

  async function start() {
    if (!wantedPlaying) return;
    try {
      await audio.play();
      window.__toXmMusicError = '';
    } catch (error) {
      window.__toXmMusicError = `${error?.name || 'Error'}: ${error?.message || 'playback blocked'}`;
    }
  }

  window.__toXmStartMusic = () => {
    hasUserGesture = true;
    wantedPlaying = true;
    render();
    start();
    persist();
  };

  function firstGesture() {
    hasUserGesture = true;
    start();
  }

  btn.addEventListener('click', event => {
    event.stopPropagation();
    hasUserGesture = true;
    wantedPlaying = !wantedPlaying;
    render();
    if (wantedPlaying) start(); else audio.pause();
    persist();
  });

  document.addEventListener('pointerdown', firstGesture, {once:true,capture:true});
  document.addEventListener('keydown', firstGesture, {once:true,capture:true});
  window.addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persist();
    else if (wantedPlaying && hasUserGesture) start();
  });
  setInterval(persist, 1000);
  render();
  start();
})();
