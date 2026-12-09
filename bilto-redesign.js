const redesignLanding = P.landing;
P.landing = () => {
  const page = redesignLanding();
  page.h = page.h.replace('<div><h1>', '<div class="redesign-hero-copy"><h1>')
    .replace('<div class="bl-visual house-image" role="img" aria-label="ساختمان مسکونی مدرن">', '<div class="bl-visual house-image" role="img" aria-label="ساختمان مسکونی مدرن"><div class="redesign-image-label"><span>ساختن، قدم به قدم</span><strong>ایده امروز، خانه فردا</strong></div>')
    .replace(/<div class="bl-wrap bl-trust">[\s\S]*?<section class="bl-section"/, '<section class="redesign-benefits"><div><b>۰۱</b><span>برنامه‌ریزی پروژه</span></div><div><b>۰۲</b><span>قیمت روز مصالح</span></div><div><b>۰۳</b><span>انتخاب پیمانکار</span></div></section><section class="bl-section"')
    .replace('<div class="bl-card-icon">💰</div><h3>برآورد هوشمند هزینه</h3>', '<div class="bl-card-icon">◫</div><h3>برآورد هزینه ساخت</h3><p>بودجه تقریبی پروژه را بر اساس مشخصات آن بررسی کنید.</p>')
    .replace('<div class="bl-card-icon">🧱</div><h3>قیمت و مقایسه مصالح</h3>', '<div class="bl-card-icon">▦</div><h3>مصالح ساختمانی</h3><p>دسته‌بندی مصالح را ببینید و گزینه‌های مورد نیازتان را پیدا کنید.</p>')
    .replace('<div class="bl-card-icon">👷</div><h3>پیمانکاران ساختمانی</h3>', '<div class="bl-card-icon">⌂</div><h3>پیمانکاران ساختمانی</h3><p>با شرکت‌ها و پیمانکاران فعال در حوزه ساخت آشنا شوید.</p>');
  return page;
};

const redesignDashboard = P.dash;
P.dash = () => {
  const page = redesignDashboard();
  const project = cur();
  const estimate = total(project);
  const spent = spentFor(project);
  page.h = `<div class="build-dashboard-header"><div><span class="build-overline">فضای کاری بیلتو / داشبورد</span><h1>داشبورد ساخت‌وساز</h1><p>پروژه‌تان را قدم‌به‌قدم مدیریت کنید.</p></div><button class="redesign-create" onclick="go('new')">+ پروژه جدید</button></div><div class="build-dashboard-summary"><article class="build-summary-card"><span class="build-summary-icon">⌂</span><div><small>پروژه انتخاب‌شده</small><strong>${esc(project.name)}</strong><span>${esc(project.city)}</span></div></article><article class="build-summary-card"><span class="build-summary-icon">▤</span><div><small>مرحله فعلی</small><strong>${esc(ST[project.stage] || 'در انتظار شروع')}</strong><span>مسیر ساخت پروژه</span></div></article><article class="build-summary-card"><span class="build-summary-icon">◷</span><div><small>هزینه ثبت‌شده</small><strong>${fa(spent)} تومان</strong><span>برآورد نمایشی: ${fa(estimate)} تومان</span></div></article></div><nav class="build-quick-nav" aria-label="دسترسی سریع"><span>دسترسی سریع</span><button onclick="go('projects')">پروژه‌های من <b>←</b></button><button onclick="go('prices')">مصالح <b>←</b></button><button onclick="go('contractors')">پیمانکاران <b>←</b></button></nav><p class="build-demo-note">برآوردها و اطلاعات این نسخه نمایشی هستند.</p>` + page.h;
  return page;
};

const redesignSignup = P.signup;
P.signup = () => {
  const page = redesignSignup();
  page.h = page.h.replace('<div class="bl-wrap bl-signup-content">', '<div class="bl-wrap bl-signup-content"><div class="build-auth-brand"><img src="bilto-logo-transparent.svg" alt="بیلتو"></div>');
  return page;
};
const redesignLogin = P.login;
P.login = () => {
  const page = redesignLogin();
  page.h = page.h.replace('<div class="bl-wrap bl-signup-content">', '<div class="bl-wrap bl-signup-content"><div class="build-auth-brand"><img src="bilto-logo-transparent.svg" alt="بیلتو"></div>');
  return page;
};
const redesignOtp = P.otp;
P.otp = () => {
  const page = redesignOtp();
  page.h = page.h.replace('<div class="ctr">', '<div class="ctr build-otp-layout"><div class="build-auth-brand"><img src="bilto-logo-transparent.svg" alt="بیلتو"></div>')
    .replace('<h2 style="margin-top:18px">', '<div class="build-otp-card"><h2 style="margin-top:18px">') + '</div>';
  return page;
};
P.onboard = () => {
  const step = Math.max(0, Math.min(3, Number(S.ob) || 0));
  const slides = [
    {label:'۰۱',title:'پروژه خود را مدیریت کنید',description:'',icon:'⌂',lines:['پروژه‌های من','مراحل ساخت','وضعیت پروژه'],route:'project'},
    {label:'۰۲',title:'مصالح مورد نیاز را بشناسید',description:'',icon:'▦',lines:['سیمان','میلگرد','آجر و بلوک'],route:'prices'},
    {label:'۰۳',title:'هزینه ساخت را برآورد کنید',description:'',icon:'◷',lines:['مشخصات پروژه','برآورد کل','هزینه‌های ثبت‌شده'],route:'calc'},
    {label:'۰۴',title:'پیمانکاران را بررسی کنید',description:'',icon:'♙',lines:['پیمانکار مسکونی','پیمانکار تجاری','پیمانکار صنعتی'],route:'contractors'}
  ];
  const slide=slides[step];
  return {full:1,h:`<div class="build-onboard"><div class="build-onboard-header"><img src="bilto-logo-transparent.svg" alt="بیلتو">${signupSlogan}</div><div class="build-onboard-grid"><section class="build-onboard-content"><h1>${slide.title}</h1>${slide.description?`<p>${slide.description}</p>`:''}<div class="build-onboard-indicators">${slides.map((item,index)=>`<span class="${index===step?'active':''}"></span>`).join('')}</div><button class="btn build-onboard-next" onclick="${step===3?"S.ob=0;S.in=1;go('dash')":'S.ob++;R()'}">${step===3?'شروع':'بعدی'} ←</button><button type="button" class="build-skip" onclick="S.ob=0;S.in=1;go('dash')">رد کردن ←</button></section><section class="build-onboard-preview" aria-label="پیش‌نمایش ${slide.title}"><div class="build-preview-body"><div class="build-preview-icon">${slide.icon}</div><div><h2>${slide.title}</h2></div></div><div class="build-preview-list">${slide.lines.map(line=>`<div><span>✓</span>${line}<b>←</b></div>`).join('')}</div></section></div></div>`};
};
