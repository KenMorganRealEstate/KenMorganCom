(() => {
  // Mobile menu toggle
  const toggle = document.querySelector('[data-mobile-toggle]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Footer copyright year
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Format seconds as M:SS
  const fmt = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  // Custom HTML5 Audio Player(s)
  document.querySelectorAll('[data-audio-player]').forEach((player) => {
    const audio = player.querySelector('audio');
    const playBtn = player.querySelector('[data-play]');
    const seek = player.querySelector('[data-seek]');
    const curEl = player.querySelector('[data-current]');
    const durEl = player.querySelector('[data-duration]');
    const wave = player.querySelector('[data-wave]');
    if (!audio || !playBtn || !seek) return;

    const setPlayingUI = (playing) => {
      playBtn.textContent = playing ? '❚❚' : '▶';
      playBtn.setAttribute('aria-label', playing ? 'Pause audio' : 'Play audio');
      if (wave) wave.classList.toggle('paused', !playing);
    };

    playBtn.addEventListener('click', async () => {
      try {
        if (audio.paused) {
          await audio.play();
        } else {
          audio.pause();
        }
      } catch (e) {
        console.warn('Audio playback error:', e);
      }
    });

    audio.addEventListener('play', () => setPlayingUI(true));
    audio.addEventListener('pause', () => setPlayingUI(false));
    audio.addEventListener('ended', () => {
      setPlayingUI(false);
      seek.value = '0';
      if (curEl) curEl.textContent = '0:00';
    });

    audio.addEventListener('loadedmetadata', () => {
      if (durEl) durEl.textContent = fmt(audio.duration);
    });

    audio.addEventListener('timeupdate', () => {
      if (audio.duration > 0) {
        seek.value = String((audio.currentTime / audio.duration) * 100);
      }
      if (curEl) curEl.textContent = fmt(audio.currentTime);
    });

    seek.addEventListener('input', () => {
      if (audio.duration > 0) {
        audio.currentTime = (Number(seek.value) / 100) * audio.duration;
      }
    });
  });
})();
