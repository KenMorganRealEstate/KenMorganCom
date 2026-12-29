(() => {
  // Sticky header glass deepen on scroll
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  // Mobile menu toggle
  const toggle = document.querySelector('[data-mobile-toggle]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '✕' : '☰';
    });
  }

  // Footer copyright year
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Scroll-reveal animations
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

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

// Custom Web3Forms submission handler
(() => {
  document.querySelectorAll('[data-web3form]').forEach((form) => {
    const status = form.querySelector('[data-form-status]');
    const btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const keyInput = form.querySelector('input[name="access_key"]');
      const keyVal = keyInput ? keyInput.value.trim() : '';
      if (!keyVal || keyVal === 'YOUR_WEB3FORMS_ACCESS_KEY_HERE') {
        if (status) {
          status.className = 'form-status err';
          status.textContent = 'Form preview mode — add your free Web3Forms key to enable live sending (or email ken@kenmorgan.com directly!).';
        }
        return;
      }
      if (btn) btn.disabled = true;
      if (status) {
        status.className = 'form-status';
        status.textContent = 'Sending your project inquiry…';
      }
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: new FormData(form),
        });
        const data = await res.json();
        if (data.success) {
          if (status) {
            status.className = 'form-status ok';
            status.textContent = 'Got it! Your message went straight to Ken Morgan — expect a reply soon.';
          }
          form.reset();
        } else {
          throw new Error(data.message || 'Submission failed.');
        }
      } catch (err) {
        if (status) {
          status.className = 'form-status err';
          status.textContent = 'Oops — could not send right now. Please email ken@kenmorgan.com or call 905-630-1225.';
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  });
})();

// Copy email 1-click button
(() => {
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const email = btn.getAttribute('data-copy-email') || 'ken@kenmorgan.com';
    const orig = btn.textContent;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        btn.textContent = '✓ Copied ' + email;
        setTimeout(() => { btn.textContent = orig; }, 2200);
      } catch {
        btn.textContent = email;
      }
    });
  });
})();

// Fun "Spin the Casting Booth" Voice Direction Roulette
(() => {
  const promptEl = document.querySelector('[data-roulette-prompt]');
  const btn = document.querySelector('[data-roulette-btn]');
  if (!promptEl || !btn) return;
  const prompts = [
    '“Read this like a caffeinated raccoon trying to sell a minivan.”',
    '“Give me classic movie-trailer gravel… with a cheeky raised eyebrow.”',
    '“Yosemite Sam discovers artisanal oat-milk lattes.”',
    '“Warm, trustworthy neighbor who definitely knows how to fix your deck.”',
    '“Video game villain who monologues for 90 seconds before losing.”',
    '“Sunday afternoon hardware-store sale — BIG energy, zero screaming.”',
    '“Fast-talking 1940s radio announcer reading a modern Wi-Fi password.”',
    '“Deadpan corporate narrator who secretly suspects the slides are upside down.”',
    '“Friendly golden-retriever energy for a 15-second pre-roll spot.”',
    '“Epic fantasy tavern keeper warning adventurers about the chili.”',
  ];
  let last = -1;
  btn.addEventListener('click', () => {
    let idx = Math.floor(Math.random() * prompts.length);
    if (idx === last) idx = (idx + 1) % prompts.length;
    last = idx;
    promptEl.classList.add('swap');
    setTimeout(() => {
      promptEl.textContent = prompts[idx];
      promptEl.classList.remove('swap');
    }, 180);
  });
})();
