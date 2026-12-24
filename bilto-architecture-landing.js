(() => {
  const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const icons = {
    materials: icon('<path d="M3 6h18v12H3zM3 10h18M3 14h18M9 6v4m6-4v4M6 10v4m6-4v4m6-4v4M9 14v4m6-4v4"/>'),
    estimate: icon('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2m4 0h2m-8 4h2m4 0h2M8 18h8"/>'),
    people: icon('<circle cx="10" cy="9" r="3"/><path d="M4 20v-1a6 6 0 0 1 10-4.5M15 15l2-2 3 3-2 2M17 17l-3 3M6 6h8M7 6a3 3 0 0 1 6 0"/>'),
    project: icon('<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 4.5V3h6v2H9zM7.5 10l1 1 2-2M13 10h4m-9.5 5 1 1 2-2M13 15h4"/>'),
    progress: icon('<path d="M4 19h16M6 16v-4h3v4m2 0V9h3v7m2 0V5h3v11M5 8l4-3 4 1 6-3"/>'),
    check: icon('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
    insight: icon('<circle cx="11" cy="11" r="7"/><path d="m16 16 4 4M8 13l2-2 2 1 3-4M13 8h2v2"/>'),
    organized: icon('<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 3h6v3H9zM8 10l1 1 2-2m2 1h4m-9 5 1 1 2-2m2 1h4"/>'),
    access: icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 10.5h5m-2.5-2.5v5"/>'),
    connect: icon('<path d="m3 12 4-4 3 1 2-1 4 1 5 4-3 3-2-1-2 2-2-1-2 1-2-2-2 1-3-3Zm4-4 2-3 3 1m4 3 2-3 3 3m-9 0-3 3c1 1 2 1 3 0l2-1 4 4"/>')
  };
  const tools = [['مصالح','بررسی دسته‌بندی مصالح','materials','prices'],['برآورد هزینه','بررسی هزینه‌های ساخت','estimate','calc'],['پیدا کردن پیمانکار','بررسی فهرست پیمانکاران','people','contractors'],['مدیریت پروژه‌ها','پیگیری کارها و مراحل','project','projects']];
  const steps = [['ثبت پروژه','مشخصات پروژه را وارد کنید.','project'],['برآورد و برنامه‌ریزی','هزینه‌ها و مراحل را بررسی کنید.','estimate'],['پیگیری اجرا','پیشرفت پروژه را دنبال کنید.','progress'],['تحویل نهایی','کارها را تا پایان پیگیری کنید.','check']];
  const benefits = [['تصمیم‌گیری آگاهانه','','insight'],['مدیریت منظم','','organized'],['دسترسی آسان','','access'],['ارتباط ساده‌تر','','connect']];
  document.addEventListener('click', event => {
    const menu = event.target.closest('#nl-menu');
    if (!menu || !event.target.closest('a, button')) return;
    menu.classList.remove('is-open');
    document.querySelector('.nl-menu-toggle')?.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const toggle = document.querySelector('.nl-menu-toggle[aria-expanded="true"]');
    if (!toggle) return;
    document.querySelector('#nl-menu')?.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  });
  document.addEventListener('click', event => {
    const homeLink = event.target.closest('.nl-build-brand, .nl-build-nav nav a.is-active');
    const page = document.querySelector('#pg[data-page="landing"]');
    if (!homeLink || !page) return;
    if (page.scrollTop > 10 || window.scrollY > 10 || !S.in) {
      event.preventDefault();
      page.scrollTo({top: 0, behavior: 'smooth'});
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  });
  P.landing = () => ({full:1,h:`<div class="nl nl-build" dir="rtl">
    <header class="nl-build-header"><div class="nl-build-nav"><a class="nl-build-brand" href="#${S.in ? 'dash' : 'landing'}" aria-label="بیلتو، صفحه اصلی"><img src="bilto-logo-transparent.svg" alt="لوگوی بیلتو"></a><button type="button" class="nl-menu-toggle" aria-expanded="false" aria-controls="nl-menu" aria-label="باز کردن منو" onclick="this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')==='true'?'false':'true');document.getElementById('nl-menu').classList.toggle('is-open')"><span></span><span></span><span></span></button><nav id="nl-menu" aria-label="منوی اصلی"><button type="button" onclick="go('prices')">قیمت مصالح</button><button type="button" onclick="go('calc')">برآورد هزینه</button><button type="button" onclick="go('contractors')">پیمانکاران</button><button type="button" onclick="go('support')">پشتیبانی</button></nav><button type="button" class="nl-theme-toggle" onclick="biltoToggleTheme()" aria-label="تغییر حالت روشن و تیره">حالت تیره</button></div></header>
    <main><section class="nl-build-hero"><div class="nl-build-hero-content"><h1><span>مدیریت هوشمند</span><br>ساخت‌وساز <em>از برآورد تا اجرا</em></h1><div class="nl-hero-cta"><button class="nl-login" type="button" onclick="go('login')">ورود</button><button class="nl-orange" type="button" onclick="go('signup')">ثبت‌نام</button></div></div></section>
    <section id="nl-tools" class="nl-tool-strip" aria-label="امکانات اصلی">${tools.map(t=>`<button type="button" class="nl-tool" onclick="go('${t[3]}')"><span class="nl-tool-icon">${icons[t[2]]}</span><span><b>${t[0]}</b></span><span class="nl-tool-arrow">←</span></button>`).join('')}</section>
    <section class="nl-intro nl-build-wrap"><div class="nl-intro-copy"><h2>پروژه‌ات را آسان‌تر مدیریت کن</h2><ol><li>پیگیری مراحل پروژه در یک محیط</li><li>ثبت و بررسی هزینه‌های پروژه</li><li>دسترسی آسان به فهرست مصالح</li><li>پیدا کردن سازندگان و پیمانکاران</li></ol></div><div class="nl-video"><video muted loop playsinline preload="metadata" poster="bilto-video-poster.jpg" aria-label="ویدیوی معرفی بیلتو"><source src="bilto-intro.mp4" type="video/mp4">مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.</video></div></section>
    <section id="nl-steps" class="nl-process nl-build-wrap"><div class="nl-center-title"><h2>مراحل پروژه</h2></div><div class="nl-process-grid">${steps.map(s=>`<article><div class="nl-process-icon">${icons[s[2]]}</div><h3>${s[0]}</h3></article>`).join('')}</div></section>
    <section class="nl-why"><div class="nl-build-wrap"><div class="nl-why-heading"><h2>چرا بیلتو را انتخاب کنیم؟</h2></div><div class="nl-why-grid"><div class="nl-benefits"><svg class="nl-benefit-path" viewBox="0 0 100 592" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="nl-path-clip" clipPathUnits="userSpaceOnUse"><rect class="nl-path-reveal" x="0" y="0" width="100" height="0"/></clipPath></defs><path class="nl-path-dashes" clip-path="url(#nl-path-clip)" d="M83 65 C83 142 17 142 17 219 S83 296 83 373 S17 450 17 527" pathLength="100"/></svg>${benefits.map(b=>`<article><span>${icons[b[2]]}</span><div><b>${b[0]}</b></div></article>`).join('')}</div><div class="nl-why-image" data-active="0" role="img" aria-label="تصمیم‌گیری آگاهانه">${benefits.map((benefit,index)=>`<div class="nl-benefit-visual" data-index="${index}" aria-hidden="true"><img src="benefit-${index}.jpg" alt="" loading="lazy"></div>`).join('')}</div></div></div></section></main>
    <footer class="bilto-footer-new" dir="rtl"><div class="bilto-footer-content"><section class="bilto-footer-column"><h2>خدمات</h2><a href="#projects">مدیریت پروژه</a><a href="#calc">برآورد هزینه ساخت</a><a href="#dailyprices">قیمت روز مصالح</a><a href="#builders">پیدا کردن سازندگان</a></section><section class="bilto-footer-column"><h2>درباره ما</h2><a href="#landing">معرفی بیلتو</a><a href="#guide">نحوه استفاده</a><a href="#faq">سؤالات متداول</a></section><section class="bilto-footer-column"><h2>تماس با ما</h2><a class="bilto-footer-phone" href="tel:09030126954" dir="ltr">۰۹۰۳۰۱۲۶۹۵۴</a><div class="bilto-footer-social"><a href="https://www.instagram.com/mtr._.bilto/" target="_blank" rel="noopener noreferrer" aria-label="اینستاگرام بیلتو"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg><span>اینستاگرام</span></a><span class="bilto-social-pending"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.4 3.4 2.9 10.5c-1.3.5-1.3 1.2-.2 1.6l4.8 1.5 1.8 5.5c.2.6.1.8.8.8.5 0 .7-.2 1-.5l2.4-2.3 4.9 3.6c.9.5 1.5.2 1.7-.9l3.1-14.8c.3-1.3-.5-1.9-1.8-1.4ZM9 13.2l9.3-5.9c.5-.3.9-.1.6.2l-7.7 7-.3 3.1-1.9-4.4Z"/></svg><span>تلگرام</span></span><span class="bilto-social-pending"><span class="bilto-bale-icon" aria-hidden="true">بله</span><span>بله</span></span></div><small class="bilto-instagram-note">اگر اینستاگرام باز نشد، اتصال خود را بررسی کنید.</small></section><div class="bilto-footer-brand"><div class="bilto-footer-brand-mark"><img src="footer-logo-mark.svg" alt=""><div class="bilto-footer-wordmark"><strong>بیلتو</strong><span lang="en" dir="ltr">BILTO</span></div></div></div></div><div class="bilto-footer-copyright">تمامی حقوق برای بیلتو محفوظ است.</div></footer>
  </div>`});
  const applyTheme = mode => {
    document.documentElement.dataset.theme = mode;
    document.querySelectorAll('.nl-theme-toggle, .bilto-theme-floating').forEach(button => {
      button.innerHTML = mode === 'dark' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.1A8.5 8.5 0 0 1 8.9 3.5 8.5 8.5 0 1 0 20.5 15.1Z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
      button.setAttribute('aria-label', mode === 'dark' ? 'فعال کردن حالت روشن' : 'فعال کردن حالت تیره');
      button.setAttribute('aria-pressed', String(mode === 'dark'));
    });
  };
  let initialTheme = 'light';
  try { initialTheme = localStorage.getItem('bilto-color-theme') === 'dark' ? 'dark' : 'light'; } catch (_) {}
  window.biltoToggleTheme = () => {
    const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('bilto-color-theme', mode); } catch (_) {}
    applyTheme(mode);
  };
  const floatingTheme = document.createElement('button');
  floatingTheme.type = 'button';
  floatingTheme.className = 'bilto-theme-floating';
  floatingTheme.setAttribute('aria-label', 'تغییر حالت روشن و تیره');
  floatingTheme.addEventListener('click', window.biltoToggleTheme);
  document.body.appendChild(floatingTheme);
  applyTheme(initialTheme);
  new MutationObserver(() => {
    const button = document.querySelector('.nl-theme-toggle');
    if (button && !button.hasAttribute('aria-pressed')) applyTheme(document.documentElement.dataset.theme || 'light');
  }).observe(document.body, {childList: true, subtree: true});
  if ('IntersectionObserver' in window) {
    const observed = new WeakSet();
    const videoObserver = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => {
        if (isIntersecting) target.play().catch(() => {});
        else { target.pause(); try { target.currentTime = 0; } catch (_) {} }
      });
    }, {threshold: 0});
    const observeVideos = () => document.querySelectorAll('.nl-video video').forEach(video => {
      if (!observed.has(video)) { observed.add(video); videoObserver.observe(video); }
    });
    new MutationObserver(observeVideos).observe(document.body, {childList: true, subtree: true});
    observeVideos();
  }
  let pathFrame = 0;
  let displayedProgress = 0;
  let lastPathTime = 0;
  const updatePath = () => {
    pathFrame = 0;
    const benefitsPath = document.querySelector('.nl-benefits');
    const revealPath = benefitsPath && benefitsPath.querySelector('.nl-path-reveal');
    if (!revealPath) { displayedProgress = 0; lastPathTime = 0; return; }
    const bounds = benefitsPath.getBoundingClientRect();
    const firstPoint = bounds.top + bounds.height * 65 / 592;
    const pathLength = bounds.height * 462 / 592;
    const target = Math.max(0, Math.min(1, (window.innerHeight * 0.65 - firstPoint) / pathLength));
    const now = performance.now();
    const elapsed = lastPathTime ? Math.min(now - lastPathTime, 64) : 16;
    lastPathTime = now;
    displayedProgress = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? target : displayedProgress + (target - displayedProgress) * (1 - Math.exp(-elapsed / 120));
    if (Math.abs(target - displayedProgress) < 0.001) displayedProgress = target;
    const progress = displayedProgress;
    revealPath.setAttribute('height', String(65 + progress * 462));
    const visual = document.querySelector('.nl-why-image');
    const active = progress >= 0.98 ? 3 : Math.min(2, Math.floor(progress * 3 + 0.001));
    if (visual && visual.dataset.active !== String(active)) {
      visual.dataset.active = String(active);
      visual.setAttribute('aria-label', benefits[active][0]);
    }
    if (progress !== target) pathFrame = requestAnimationFrame(updatePath);
    else lastPathTime = 0;
  };
  const schedulePath = () => { if (!pathFrame) pathFrame = requestAnimationFrame(updatePath); };
  window.addEventListener('scroll', schedulePath, {passive: true, capture: true});
  window.addEventListener('resize', schedulePath, {passive: true});
  new MutationObserver(schedulePath).observe(document.body, {childList: true, subtree: true});
  schedulePath();
})();
