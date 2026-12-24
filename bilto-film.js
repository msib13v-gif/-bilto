(() => {
  const isFilmForm = new URLSearchParams(location.search).has('film-form') || !!window.frameElement?.hasAttribute('data-bilto-film-form');
  if (isFilmForm) {
    document.documentElement.classList.add('film-form-document');
    if (!location.hash) location.hash = 'signup';
    const checkForm = chk;
    chk = function (step) {
      if (step !== 'otp') return checkForm(step);
      S.in = 1;
      S.user = { ...(S.user || {}), registered: true };
      save();
      parent.postMessage({ type: 'bilto-film-verified' }, location.origin);
    };
    return;
  }

  let film;
  let video;
  let formFrame;
  let phase = 'idle';
  let formReady = false;
  let formRequested = false;
  const seenKey = 'bilto-intro-seen';
  const landingBeforeFilm = P.landing;
  P.landing = () => {
    const page = landingBeforeFilm();
    let seen = false;
    try { seen = localStorage.getItem(seenKey) === '1'; } catch (error) {}
    if (seen) page.h = page.h.replace(/<button class="bl-button bl-start-button"[^>]*>[\s\S]*?<\/button>/, '<div class="bilto-film-choices" dir="rtl"><button class="bl-button bilto-replay-film" type="button">از زمین تا خانه</button><button class="bl-button bilto-direct-start" type="button">شروع</button></div>');
    return page;
  };
  const checkBeforeFilm = chk;
  chk = function (step) {
    if (step !== 'otp') return checkBeforeFilm(step);
    S.in = 1;
    S.user = { ...(S.user || {}), registered: true };
    save();
    go('dash');
  };
  function showForm(skipWait = false) {
    if (phase !== 'intro') return;
    phase = 'form';
    video.pause();
    const activeFilm = film;
    setTimeout(() => {
      if (film !== activeFilm || phase !== 'form') return;
      formRequested = true;
      if (formReady) requestAnimationFrame(() => film?.classList.add('show-form'));
    }, skipWait ? 0 : 2500);
  }
  function showFinish() {
    if (!film) return;
    phase = 'finished';
    film.classList.add('film-finished');
    try { localStorage.setItem(seenKey, '1'); } catch (error) {}
  }
  function finish() {
    if (!film || phase === 'leaving') return;
    try { localStorage.setItem(seenKey, '1'); } catch (error) {}
    video.pause();
    phase = 'leaving';
    const leavingFilm = film;
    try {
      const saved = JSON.parse(localStorage.getItem('bilto-demo-v1') || '{}');
      Object.assign(S, saved);
    } catch (error) {}
    go(S.in ? 'dash' : 'login');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (film !== leavingFilm) return;
      leavingFilm.classList.add('film-leaving');
      setTimeout(() => {
        leavingFilm.remove();
        if (film === leavingFilm) {
          film = null;
          phase = 'idle';
        }
      }, 700);
    }));
  }
  function startFilm(replay = false) {
    if (film) return;
    phase = replay ? 'replay' : 'intro';
    film = document.createElement('section');
    film.className = 'bilto-film';
    film.setAttribute('aria-label', 'ویدیوی معرفی بیلتو');
    formReady = false;
    formRequested = false;
    film.innerHTML = '<video playsinline preload="auto" src="bilto-intro.mp4"></video>' + (replay ? '' : '<iframe data-bilto-film-form title="ثبت‌نام و تأیید شماره" tabindex="-1"></iframe>') + '<button class="bilto-film-skip" type="button">رد کردن فیلم</button><button class="bilto-film-enter" type="button">ورود به بیلتو ←</button>';
    document.body.appendChild(film);
    video = film.querySelector('video');
    formFrame = film.querySelector('iframe');
    if (formFrame) {
      formFrame.addEventListener('load', () => {
        if (!formFrame?.contentDocument?.documentElement.classList.contains('film-form-document')) return;
        formReady = true;
        if (formRequested) requestAnimationFrame(() => film?.classList.add('show-form'));
      });
      const activeFrame = formFrame;
      fetch('index.html').then(response => {
        if (!response.ok) throw new Error('Form could not be loaded');
        return response.text();
      }).then(html => {
        if (formFrame === activeFrame && film) activeFrame.srcdoc = html;
      }).catch(() => {
        if (formFrame === activeFrame && film) activeFrame.src = 'index.html?film-form=1#signup';
      });
    }
    film.querySelector('.bilto-film-skip').addEventListener('click', () => {
      if (phase === 'intro') showForm(true);
      else if (phase === 'replay' || phase === 'outro') {
        video.pause();
        if (Number.isFinite(video.duration) && video.duration > 0) video.currentTime = Math.max(0, video.duration - 0.1);
        showFinish();
      }
    });
    film.querySelector('.bilto-film-enter').addEventListener('click', finish);
    video.addEventListener('timeupdate', () => {
      if (phase === 'intro' && video.currentTime >= Math.min(5, video.duration * 0.35)) showForm();
    });
    video.addEventListener('ended', () => phase === 'intro' ? showForm() : (phase === 'replay' || phase === 'outro') && showFinish());
    video.addEventListener('error', () => phase === 'intro' ? showForm(true) : phase === 'replay' ? replayError() : phase === 'outro' && showFinish());
    video.play().catch(() => {
      if (phase === 'intro') showForm(true);
      else if (phase === 'replay') {
        video.muted = true;
        video.play().catch(replayError);
      }
    });
  }
  function closeReplay() {
    if (!film) return;
    video.pause();
    film.remove();
    film = null;
    phase = 'idle';
  }
  function replayError() {
    closeReplay();
    toast('پخش ویدیو ممکن نشد؛ لطفاً دوباره تلاش کنید.');
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('.bl-start-button, .bilto-replay-film, .bilto-direct-start');
    if (!button || document.body.dataset.page !== 'landing') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (button.classList.contains('bilto-direct-start')) go('signup');
    else startFilm(button.classList.contains('bilto-replay-film'));
  }, true);
  addEventListener('message', event => {
    if (!film || !formFrame || event.origin !== location.origin || event.source !== formFrame.contentWindow || event.data?.type !== 'bilto-film-verified') return;
    phase = 'outro';
    const activeFilm = film;
    film.classList.remove('show-form');
    const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1500;
    setTimeout(() => {
      if (film !== activeFilm || phase !== 'outro') return;
      video.play().catch(showFinish);
    }, delay);
  });
})();
