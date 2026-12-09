const localProfilePage = P.profile;
P.profile = (...args) => {
  const page = localProfilePage(...args);
  if (!['owner','builder','contractor'].includes(S.user?.role)) return page;
  const template = document.createElement('template');
  template.innerHTML = page.h;
  const links = template.content.querySelector('.ls');
  if (links && ['builder','contractor'].includes(S.user?.role)) links.insertAdjacentHTML('beforeend', `<button type="button" class="local-profile-action" onclick="go('activity')"><span>شهر و اطلاعات فعالیت</span><span aria-hidden="true">←</span></button>`);
  page.h = template.innerHTML;
  return page;
};

P.activity = () => ({
  n: 4,
  h: `${pageTop('اطلاعات فعالیت')}${contractorLocationForm()}<button type="button" class="btn o" onclick="go('profile')">بازگشت به پروفایل</button>`
});

P.settings = () => {
  const role = {owner:'مالک زمین', builder:'سازنده', contractor:'پیمانکار'}[S.user?.role] || 'انتخاب نشده';
  const count = Array.isArray(S.projects) ? S.projects.length : 0;
  const name = fullName() || 'کاربر بیلتو';
  const initial = Array.from(name.trim())[0] || 'ب';
  return {n:4,h:`${pageTop('تنظیمات')}<div class="account-overview"><section class="c account-identity"><div class="account-identity-main"><span class="account-initial" aria-hidden="true">${esc(initial)}</span><div><span class="account-eyebrow">حساب کاربری بیلتو</span><h2>${esc(name)}</h2><span class="account-role">${esc(role)}</span></div></div><div class="account-contact"><span>شماره موبایل</span><strong dir="ltr">${esc(S.user?.phone || 'ثبت نشده')}</strong></div></section><section class="c account-projects"><div><span class="account-eyebrow">پروژه‌های من</span><h3>${count ? 'پروژه‌های ثبت‌شده شما' : 'هنوز پروژه‌ای ثبت نکرده‌اید'}</h3><p>${count ? 'برای بررسی وضعیت پروژه‌ها، به فهرست پروژه‌های خود بروید.' : 'با ثبت اولین پروژه، مسیر ساخت خود را شروع کنید.'}</p></div><div class="account-project-count"><strong>${fa(count)}</strong><span>پروژه</span></div><button type="button" class="btn o account-action" onclick="go('${count ? 'projects' : 'new'}')">${count ? 'مشاهده پروژه‌ها' : 'ایجاد پروژه'} <span aria-hidden="true">←</span></button></section><button type="button" class="account-profile-link" onclick="go('profile')">بازگشت به پروفایل <span aria-hidden="true">←</span></button></div>`};
};

P.support = () => ({
  n: 4,
  h: `${pageTop('پشتیبانی')}<div class="local-support"><section class="c"><h2>چطور می‌توانیم کمکتان کنیم؟</h2><p>پاسخ پرسش‌های رایج درباره استفاده از بیلتو را ببینید.</p><button type="button" class="btn o" onclick="go('faq')">سؤالات متداول</button></section><section class="c"><h2>درخواست پشتیبانی</h2><p>ارسال درخواست هنوز فعال نشده است.</p><label for="support-subject">موضوع</label><input class="in" id="support-subject" placeholder="موضوع درخواست" disabled><label for="support-message">توضیحات</label><textarea class="in" id="support-message" rows="4" placeholder="توضیح درخواست" disabled></textarea><button type="button" class="btn" disabled>ارسال درخواست</button></section></div>`
});

const localAddProject = addP;
addP = () => {
  if (!['مسکونی','تجاری','صنعتی'].includes(S.type)) {
    toast('ابتدا نوع پروژه را انتخاب کنید');
    return go('new');
  }
  const stageValue = $('#project-stage')?.value.trim();
  const stageIndex = ST.indexOf(stageValue);
  const structure = $('#project-structure')?.value;
  const quality = $('#project-quality')?.value;
  if (!stageValue) return toast('مرحله فعلی پروژه را وارد کنید');
  if (!Object.hasOwn(RATE, structure)) return toast('نوع سازه را انتخاب کنید');
  if (!['economy','premium'].includes(quality)) return toast('اولویت ساخت پروژه را انتخاب کنید');
  const count = S.projects.length;
  localAddProject();
  if (S.projects.length > count) {
    const project = cur();
    project.stage = stageIndex;
    project.customStage = stageIndex < 0 ? stageValue : '';
    project.pct = stageIndex < 0 ? null : Math.round(project.stage / ST.length * 100);
    project.struct = structure;
    project.quality = quality;
    project.initialEstimate = project.area * RATE[structure];
    save();
    R(1);
  }
};

const localDashboard = P.dash;
P.dash = (...args) => {
  if (!cur()) {
    const projects = S.projects, current = S.cur;
    let page;
    try {
      S.projects = [{id:'empty-preview',name:'',city:'',type:'',area:0,floors:0,stage:0,pct:0,initialEstimate:0}];
      S.cur = 'empty-preview';
      page = localDashboard(...args);
    } finally {
      S.projects = projects;
      S.cur = current;
    }
    const template = document.createElement('template');
    template.innerHTML = page.h;
    const project = template.content.querySelector('.fresh-project');
    if (project) {
      project.querySelector('.fresh-badge').textContent = 'پروژه‌ای ثبت نشده است';
      project.querySelector('h2').textContent = '—';
      project.querySelector('.fresh-location').textContent = '—';
      project.querySelectorAll('.fresh-specs b').forEach(value => value.textContent = '—');
      const action = project.querySelector('button');
      action.textContent = 'ایجاد پروژه ←';
      action.setAttribute('onclick', "go('new')");
    }
    const stage = template.content.querySelector('.fresh-stage');
    if (stage) {
      stage.querySelector('.fresh-current').innerHTML = '<div><small>مرحله فعلی</small><strong>—</strong><span>—</span></div><div class="fresh-progress"><b>—</b><small>پیشرفت ثبت‌شده</small></div>';
      stage.querySelector('.fresh-progress-line span').style.width = '0%';
      stage.querySelectorAll('.fresh-stage-list > div').forEach(item => item.classList.remove('current', 'done'));
      stage.querySelector('.fresh-link').setAttribute('onclick', "go('new')");
    }
    const cost = template.content.querySelector('.fresh-cost');
    if (cost) {
      cost.querySelectorAll('.fresh-finance strong').forEach(value => value.textContent = '—');
      cost.querySelector('.fresh-link').setAttribute('onclick', "go('new')");
    }
    const tasks = template.content.querySelector('.fresh-tasks');
    if (tasks) {
      tasks.querySelector('.fresh-tasks-list').innerHTML = '<p>—</p>';
      tasks.querySelector('.fresh-link').setAttribute('onclick', "go('new')");
    }
    page.h = template.innerHTML;
    return page;
  }
  const page = localDashboard(...args);
  if (cur()?.customStage) {
    const template = document.createElement('template');
    template.innerHTML = page.h;
    const stage = template.content.querySelector('.fresh-stage');
    if (stage) {
      stage.querySelector('.fresh-current strong').textContent = cur().customStage;
      stage.querySelector('.fresh-current div span').textContent = '';
      stage.querySelector('.fresh-progress b').textContent = '—';
      stage.querySelector('.fresh-progress small').textContent = 'پیشرفت مشخص نشده';
      stage.querySelectorAll('.fresh-stage-list > div').forEach(item => item.classList.remove('current', 'done'));
    }
    page.h = template.innerHTML;
  }
  if (Number(cur()?.pct) === 0 && Number(cur()?.stage) === 0) page.h = page.h.replace('<b>در حال ساخت</b>', '<b>آماده شروع</b>');
  page.h = page.h.replace(/onclick="sc\('([^']+)'\);go\('prices'\)"/g, 'onclick="openMaterialCategory(\'$1\')"');
  if (cur()?.id !== 1 || cur()?.name !== 'خانه ویلایی') return page;
  const template = document.createElement('template');
  template.innerHTML = page.h;
  const badge = template.content.querySelector('.fresh-badge');
  if (badge) badge.insertAdjacentHTML('afterend', ' <span class="local-demo-badge">پروژه نمونه</span>');
  page.h = template.innerHTML;
  return page;
};

function emptyProjectCard() {
  return `<section class="c empty-project-card"><h2>هنوز پروژه‌ای ثبت نشده است</h2><button type="button" class="btn" onclick="go('new')">ایجاد پروژه</button></section>`;
}

const localProjectsPage = P.projects;
P.projects = (...args) => S.projects.length ? localProjectsPage(...args) : ({n:2,h:`${pageTop('پروژه‌های من')}${emptyProjectCard()}`});

const customStageProjectsPage = P.projects;
P.projects = (...args) => {
  const page = customStageProjectsPage(...args);
  S.projects.filter(project => project.customStage).forEach(project => {
    page.h = page.h.replace('undefined · ۰٪', `${esc(project.customStage)} · پیشرفت مشخص نشده`);
  });
  return page;
};

for (const route of ['project','tasks']) {
  const render = P[route];
  P[route] = (...args) => cur() ? render(...args) : ({n:0,h:`${pageTop(route === 'project' ? 'پروژه' : 'کارهای پیش رو')}${emptyProjectCard()}`});
}

const customStageInfoPage = P.info;
P.info = (...args) => {
  const page = customStageInfoPage(...args);
  page.h = page.h.replace(' list="project-stage-options"', '').replace(/<datalist id="project-stage-options">[\s\S]*?<\/datalist>/, '');
  return page;
};

const customStageProjectPage = P.project;
P.project = (...args) => {
  const page = customStageProjectPage(...args), project = cur();
  if (!project?.customStage || Number(S.tab) !== 0) return page;
  page.h = page.h.replace('مرحله فعلی: undefined', `مرحله فعلی: ${esc(project.customStage)}`)
    .replace('پیشرفت: ۰٪ · باقی‌مانده: ۱۰۰٪', 'پیشرفت مشخص نشده است')
    .replace('<b>۰٪</b></div>', '<b>—</b></div>')
    .replace(/<a[^>]*onclick="nextSt\(\)"[^>]*>[\s\S]*?<\/a>/, '');
  return page;
};

function openMaterialCategory(category) {
  if (!CATS.includes(category)) return;
  S.cat = category;
  S.q = '';
  S.materialFilterMin = null;
  S.materialFilterMax = null;
  go('prices');
}

document.addEventListener('click', event => {
  const dialog = document.querySelector('.role-overlay .role-dialog');
  if (dialog && !dialog.contains(event.target)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);

document.addEventListener('keydown', event => {
  const dialog = document.querySelector('.role-overlay .role-dialog');
  if (!dialog) return;
  if (event.key === 'Tab') {
    const controls = Array.from(dialog.querySelectorAll('button:not([disabled])'));
    if (!controls.length) return;
    const index = controls.indexOf(document.activeElement);
    if (index === -1 || (!event.shiftKey && index === controls.length - 1) || (event.shiftKey && index === 0)) {
      event.preventDefault();
      controls[event.shiftKey ? controls.length - 1 : 0].focus();
    }
  } else if (!dialog.contains(event.target) && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);

const dashboardWithRoleReminder = P.dash;
P.dash = (...args) => {
  const page = dashboardWithRoleReminder(...args);
  if (!S.user?.role) {
    const template = document.createElement('template');
    template.innerHTML = page.h;
    if (!template.content.querySelector('.role-overlay')) page.h += roleChoiceDialog();
  }
  return page;
};
