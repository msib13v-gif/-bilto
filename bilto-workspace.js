const workspaceDashboard = P.dash;
P.dash = () => {
  const page = workspaceDashboard();
  const project = cur();
  const progress = Math.max(0, Math.min(100, Number(project.pct) || 0));
  const original = page.h.indexOf('<div class="headbar">');
  if (original !== -1) page.h = page.h.slice(original);
  page.h = page.h.replace(/<div class="headbar">[\s\S]*?<\/div>/, '');
  page.h = `<header class="work-heading"><div><span class="work-kicker">فضای کاری / نمای پروژه</span><h1>مدیریت ساخت‌وساز</h1><p>همه جزئیات پروژه، یک‌جا و در دسترس شما</p></div><button type="button" class="work-create" onclick="go('new')"><span>＋</span> پروژه جدید</button></header><section class="work-overview" aria-label="خلاصه پروژه"><div class="work-overview-copy"><span class="work-overline">پروژه انتخاب‌شده</span><h2>${esc(project.name)}</h2><p>⌖ ${esc(project.city)} &nbsp; · &nbsp; ${fa(project.area)} مترمربع &nbsp; · &nbsp; ${fa(project.floors)} طبقه</p><button type="button" onclick="S.tab=0;go('project')">ورود به پروژه <span>←</span></button></div><div class="work-overview-progress"><span>پیشرفت ساخت</span><strong>${fa(progress)}٪</strong><div class="work-progress-track"><i style="width:${progress}%"></i></div><small>مرحله فعلی: ${esc(ST[project.stage] || 'در انتظار شروع')}</small></div></section><div class="work-section-heading"><div><span>نمای کلی</span><h2>پروژه در یک نگاه</h2></div><button type="button" onclick="go('projects')">همه پروژه‌ها ←</button></div>` + page.h;
  return page;
};

const biltoSidebarWithWorkspace = sidebar;
const builderMenuIcon = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 27h22M8 27V9l8-4 8 4v18M13 27v-6h6v6M12 12h2m4 0h2m-8 4h2m4 0h2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const contractorMenuIcon = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 18h20M8 18v-2a8 8 0 0 1 16 0v2M16 8v5M12 9v3m8-3v3M11 20v1a5 5 0 0 0 10 0v-1M6 28c1-3 4-4.5 7-5m6 0c3 .5 6 2 7 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
sidebar = function (activePage) {
  const html = biltoSidebarWithWorkspace(activePage);
  const contractorLink = /<a\b([^>]*)onclick="go\('contractors'\)"([^>]*)>[\s\S]*?پیمانکاران<\/a>/;
  const menu = S.user?.role === 'owner' ? html.replace(contractorLink, `<a class="${activePage === 'builders' ? 'active' : ''}" onclick="go('builders')"><span class="side-icon">${builderMenuIcon}</span>سازندگان</a><a$1onclick="go('contractors')"$2><span class="side-icon">${contractorMenuIcon}</span>پیمانکاران</a>`) : S.user?.role !== 'builder' ? html.replace(contractorLink, '') : html.replace(contractorLink, `<a$1onclick="go('contractors')"$2><span class="side-icon">${contractorMenuIcon}</span>پیمانکاران</a>`);
  return menu.replace('پروژه‌های من','پروژه های من')
    .replace(/<div class="side-logo">[\s\S]*?<\/div>/, '<div class="side-logo"><img src="bilto-logo-transparent.svg" alt="لوگوی بیلتو"></div>')
    .replace('<div class="side-caption">مدیریت آنلاین ساخت‌وساز</div>', '')
    .replace(/<a\b[^>]*onclick="go\('calc'\)"[^>]*>[\s\S]*?<\/a>/, '')
    .replace(/(<a\b[^>]*onclick="go\('prices'\)"[^>]*>[\s\S]*?<\/a>)/, `$1<a class="${activePage === 'new' || activePage === 'info' ? 'active' : ''}" onclick="go('new')"><span class="side-icon" aria-hidden="true">＋</span>پروژه جدید</a>`)
    .replace("<a onclick=\"go('settings')\"><span>⚙</span>تنظیمات</a>", '')
    .replace('<div class="side-bottom">', `<a class="${activePage === 'notif' ? 'active' : ''}" onclick="go('notif')"><span class="side-icon">♧</span>اعلان‌ها</a><a class="${activePage === 'profile' ? 'active' : ''}" onclick="go('profile')"><span class="side-icon"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M4 21c.5-4.4 3.4-7 8-7s7.5 2.6 8 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>پروفایل</a><div class="side-bottom">`)
    .replace('<a onclick="go(\'notif\')"><span>♧</span>اعلان‌ها</a>', '');
};

const dashboardBeforeDecluttering = P.dash;
P.dash = (...args) => {
  const page = dashboardBeforeDecluttering(...args);
  const template = document.createElement('template');
  template.innerHTML = page.h;
  const content = template.content;
  content.querySelector('.work-overview')?.remove();
  const projectShortcut = Array.from(content.querySelectorAll('.c.row')).find(element => element.textContent.includes('پروژه‌هایی که روی آن‌ها کار می‌کنم'));
  projectShortcut?.remove();
  content.querySelectorAll('.tasks-card .task').forEach((task, index) => { if (index >= 2) task.remove(); });
  content.querySelectorAll('.materials-card .material-row').forEach((material, index) => { if (index >= 3) material.remove(); });
  content.querySelectorAll('.activity-card .expert-row').forEach((contractor, index) => { if (index >= 1) contractor.remove(); });
  const project = cur();
  const nextStage = ST[Number(project.stage) + 1];
  const currentStage = content.querySelector('.current-stage');
  if (nextStage && currentStage) {
    const hint = document.createElement('p');
    hint.className = 'dashboard-next-stage';
    hint.textContent = `مرحله بعدی: ${nextStage}`;
    currentStage.insertAdjacentElement('afterend', hint);
  }
  page.h = template.innerHTML;
  return page;
};

const workspacePageLabels = {
  project:'پروژه', projects:'پروژه‌های من', new:'ایجاد پروژه', info:'اطلاعات پروژه',
  prices:'مصالح ساختمانی', dailyprices:'قیمت روز مصالح', calc:'برآورد هزینه ساخت',
  contractors:'پیمانکاران', builders:'سازندگان', chat:'گفت‌وگو با پیمانکار', guide:'راهنمای ساخت',
  tasks:'کارهای پیش رو', profile:'پروفایل', subscription:'اشتراک من',
  notif:'تنظیمات اعلان‌ها', support:'پشتیبانی', faq:'سؤالات متداول', settings:'تنظیمات حساب'
};

const publicBuilderGroups = [
  ['اصفهان','اصفهان','بهترین-شرکت-های-انبوه-سازی-در-اصفهان',['شرکت ساختمانی و راه سازی دقیق','شرکت ساختمانی ماندگار','شرکت ساختمانی برنا','شرکت ساختمانی ایثار سپاهان','مجموعه ملک التجار','گروه ساختمانی هومان','شرکت ملل آرمه','شرکت شهرک سازان']],
  ['البرز','کرج','بهترین-شرکت-های-انبوه-سازی-در-کرج',['شرکت خاک فراز','شرکت فیکاتو','شرکت ارم گستر نوین البرز','گروه ساختمانی دلوس','شرکت آپتوس ایران','شرکت مهندسی سیکا ارشا سها']],
  ['البرز','فردیس','بهترین-شرکت-های-انبوه-سازی-در-کرج',['گروه ساختمان سازی ماکان']],
  ['خراسان رضوی','مشهد','بهترین-شرکت-های-انبوه-سازی-در-مشهد',['شرکت اطلس پاژ','هلدینگ کندو','گروه معماری بانگاهی','مهندس زارع','گروه مهندسی نیازی']],
  ['آذربایجان شرقی','تبریز','بهترین-شرکت-های-انبوه-سازی-در-تبریز',['شرکت عمران و آبادی تبریز','هلدینگ شریفی','گروه ساختمانی و مهندسی تبریز مدرن','شرکت برین بناساز','شرکت ساختمان سازان معروف ستاره','شرکت مهندس مهدی فتحی']],
  ['فارس','شیراز','لیست-شرکت-های-انبوه-سازی-در-شیراز',['هلدینگ ساختمانی آتای','شرکت انبوه سازان آفتاب','شرکت بهین سازان','شرکت بهفرسازان فارس','شرکت ساختمانی اندیشه سازان سخت پویا']],
  ['فارس','شیراز','بهترین-شرکت-های-انبوه-سازی-در-شهرک-فرزانگان-شیراز',['شرکت انبوه سازان صافی']],
  ['کرمان','کرمان','بهترین-شرکت-های-انبوه-سازی-در-کرمان',['شرکت توسعه بهینه ابنیه','هلدینگ ساختمانی کاط','شرکت توسعه مسکن کویر','هلدینگ مدرن سازه']],
  ['زنجان','زنجان','بهترین-شرکت-های-انبوه-سازی-در-زنجان',['شرکت احرار','شرکت انبوه سازان پیشگام']],
  ['خوزستان','اهواز','بهترین-شرکت-های-انبوه-سازی-در-اهواز',['گروه ساختمانی مدرن سازان فرتاک','انبوه سازان رسا']],
  ['بوشهر','بوشهر','بهترین-شرکت-های-انبوه-سازی-در-بوشهر',['ساختمان هدیش، بازرگانی سرشار']]
];
const publicBuilders = publicBuilderGroups.flatMap(([province,city,slug,names]) => names.map(name => ({name,province,city,source:`https://payju.ir/content/${encodeURIComponent(slug)}`}))).concat([
  {name:'شرکت انبوه سازان مهرآفرین',province:'تهران',city:'تهران',source:'https://anboohsazanmehrafarin.com/'},
  {name:'ابنیه سازان مقاوم قربانی',province:'تهران',city:'تهران',source:'https://hajrahimghorbani.com/'},
  {name:'شرکت انبوه سازی آروند پی آریان',province:'خراسان رضوی',city:'مشهد',source:'https://paschain.ir/brands/apa_construction_co'},
  {name:'شرکت نودشه',province:'کرمانشاه',city:'کرمانشاه',source:'https://acco.ir/nodeshe'}
]);
function publicBuilderCards(city='') {
  return publicBuilders.filter(builder=>!city||normalizeCity(builder.city)===normalizeCity(city)).map(builder=>`<div class="c"><b>${esc(builder.name)}</b><p class="mu">استان ${esc(builder.province)}، شهر معرفی‌شده در منبع: ${esc(builder.city)}</p><p class="mu">محدوده فعالیت و امکان همکاری تأیید نشده است.</p><a href="${esc(builder.source)}" target="_blank" rel="noopener noreferrer">مشاهده منبع معرفی ←</a></div>`).join('');
}
function builderList(query = '') {
  const term = query.trim().toLocaleLowerCase('fa');
  const matches = item => `${item.name} ${item.city} ${item.province || ''}`.toLocaleLowerCase('fa').includes(term);
  const listed = publicBuilders.filter(matches).map(builder => `<div class="c it"><div class="th" aria-hidden="true">🏗</div><div class="g"><b>${esc(builder.name)}</b><div class="mu">${esc(builder.province)} · شهر مندرج در منبع: ${esc(builder.city)}</div></div><a class="btn o" style="width:auto;padding:5px 12px;font-size:11px" href="${esc(builder.source)}" target="_blank" rel="noopener noreferrer">مشاهده منبع</a></div>`).join('');
  const registered = localBuilders().filter(matches).map(builder => `<div class="c it"><div class="th" aria-hidden="true">🏗</div><div class="g"><b>${esc(builder.name)}</b><div class="mu">شهر فعالیت ثبت‌شده: ${esc(builder.city)} · در این مرورگر</div></div></div>`).join('');
  return listed + registered || '<p class="ctr mu">موردی پیدا نشد</p>';
}
function filterBuilders(input) {
  const list = document.getElementById('builder-list');
  if (list) list.innerHTML = builderList(input.value);
}
P.builders = () => S.user?.role === 'owner' ? ({n:3,h:`${pageTop('سازندگان')}<input class="sr" type="search" placeholder="🔍 جستجوی سازنده، شهر یا استان..." aria-label="جستجوی سازنده، شهر یا استان" oninput="filterBuilders(this)"><div id="builder-list">${builderList()}</div>`}) : ({n:0,h:`<h1 class="workspace-page-title">دسترسی به سازندگان</h1><p>این بخش برای مالکان زمین است.</p>`});

const roleScopedContractors = P.contractors;
P.contractors = (...args) => ['owner','builder'].includes(S.user?.role) ? roleScopedContractors(...args) : ({n:0,h:`<h1 class="workspace-page-title">دسترسی به پیمانکاران</h1><p>این بخش برای مالکان و سازندگان است.</p>`});
const roleScopedContractorProfile = P.cp;
P.cp = (...args) => ['owner','builder'].includes(S.user?.role) ? roleScopedContractorProfile(...args) : P.contractors();

P.guide = () => ({
  n: 0,
  h: `${pageTop('راهنمای مراحل ساخت')}<p class="mu">مراحل کلی ساخت را بررسی کنید؛ ترتیب و الزامات هر پروژه باید با متخصص و شرایط محلی تأیید شود.</p>${ST.map((stage, index) => `<details class="c"><summary>${fa(index + 1)}. ${esc(stage)}</summary><p>برای برنامه‌ریزی این مرحله، مدارک، زمان‌بندی و هزینه‌های موردنیاز را با مهندس ناظر و پیمانکار بررسی کنید.</p></details>`).join('')}`
});

for (const [pageName, pageTitle] of Object.entries(workspacePageLabels)) {
  if (typeof P[pageName] !== 'function') continue;
  const renderPage = P[pageName];
  P[pageName] = (...args) => {
    const page = renderPage(...args);
    const template = document.createElement('template');
    template.innerHTML = page.h;
    const content = template.content;
    const heading = content.querySelector('h1, h2');
    if (heading && heading.tagName === 'H2') {
      const title = document.createElement('h1');
      title.className = 'workspace-page-title';
      title.innerHTML = heading.innerHTML;
      heading.replaceWith(title);
    }
    content.querySelectorAll('a[onclick]:not([href])').forEach(element => {
      element.setAttribute('role', 'button');
      element.setAttribute('tabindex', '0');
    });
    content.querySelectorAll('input, select, textarea').forEach(element => {
      if (element.getAttribute('aria-label') || element.getAttribute('aria-labelledby')) return;
      const id = element.id;
      if (id && Array.from(content.querySelectorAll('label[for]')).some(label => label.htmlFor === id)) return;
      const label = element.previousElementSibling;
      const text = label?.tagName === 'LABEL' ? label.textContent.trim() : element.getAttribute('placeholder');
      if (text) element.setAttribute('aria-label', text.replace('🔍', '').trim());
    });
    if (pageName === 'calc') {
      const notice = document.createElement('p');
      notice.className = 'workspace-data-notice';
      notice.textContent = 'این برآورد بر پایه نرخ نمونه است و به قیمت روز متصل نیست؛ برای تصمیم‌گیری مالی قیمت‌ها را استعلام کنید.';
      const title = content.querySelector('h1');
      if (title) title.insertAdjacentElement('afterend', notice);
    }
    if (pageName === 'chat') {
      const notice = document.createElement('p');
      notice.className = 'workspace-data-notice';
      notice.textContent = 'پیام‌ها فقط در این مرورگر ذخیره می‌شوند و برای پیمانکار ارسال نمی‌شوند.';
      const title = content.querySelector('h1');
      if (title) title.insertAdjacentElement('afterend', notice);
    }
    page.h = template.innerHTML;
    return page;
  };
}

document.addEventListener('keydown', event => {
  const target = event.target;
  if ((event.key === 'Enter' || event.key === ' ') && target instanceof Element && target.matches('a[role="button"][onclick]')) {
    event.preventDefault();
    target.click();
  }
});

const renderWorkspaceBeforeNavigationFix = R;
R = function (...args) {
  renderWorkspaceBeforeNavigationFix(...args);
  const route = (location.hash || '#landing').slice(1);
  const active = ['prices','dailyprices','compare','compareitems'].includes(route) ? 'prices' :
    (route === 'contractors' || route === 'chat' || /^cp\d+$/.test(route)) ? 'contractors' :
    ['profile','subscription','notif','support','settings'].includes(route) ? 'profile' :
    ['dash','tasks'].includes(route) ? 'dash' : '';
  document.querySelectorAll('#nv a.on').forEach(link => link.classList.remove('on'));
  if (active) document.querySelector(`#nv a[onclick="go('${active}')"]`)?.classList.add('on');
  const pageTitle = workspacePageLabels[route] || (route === 'dash' ? 'داشبورد' : /^cp\d+$/.test(route) ? 'پروفایل پیمانکار' : 'مدیریت ساخت‌وساز');
  document.title = `بیلتو | ${pageTitle}`;
  const role=S.user?.role, bottomLink=document.querySelector('#nv a[onclick="go(\'contractors\')"]');
  const menuLink=document.querySelector('#menu-panel button[onclick="menuNavigate(\'contractors\')"],#menu-panel button[onclick="menuNavigate(\'builders\')"]');
  document.querySelector('#owner-contractor-menu')?.remove();
  if(role==='owner'){
    if(bottomLink){bottomLink.setAttribute('onclick',"go('builders')");bottomLink.lastChild.textContent='سازندگان';}
    if(menuLink){menuLink.hidden=false;menuLink.setAttribute('onclick',"menuNavigate('builders')");menuLink.lastChild.textContent='سازندگان';menuLink.querySelector('.menu-item-icon').innerHTML=builderMenuIcon;menuLink.insertAdjacentHTML('afterend', `<button id="owner-contractor-menu" onclick="menuNavigate('contractors')"><span class="menu-item-icon" aria-hidden="true">${contractorMenuIcon}</span>پیمانکاران</button>`);}
  }else if(role!=='builder'){
    bottomLink?.remove();if(menuLink)menuLink.hidden=true;
  }else if(menuLink){menuLink.hidden=false;menuLink.setAttribute('onclick',"menuNavigate('contractors')");menuLink.lastChild.textContent='پیمانکاران';menuLink.querySelector('.menu-item-icon').innerHTML=contractorMenuIcon;}
};

const dashboardBeforeFullRedesign = P.dash;
P.dash = () => {
  const previous = dashboardBeforeFullRedesign();
  const original = document.createElement('template');
  original.innerHTML = previous.h;
  const roleDialog = original.content.querySelector('.role-overlay')?.outerHTML || '';
  const project = cur();
  const stageIndex = Math.max(0, Math.min(ST.length - 1, Number(project.stage) || 0));
  const progress = Math.max(0, Math.min(100, Number(project.pct) || 0));
  const spent = spentFor(project);
  const estimate = total(project);
  const tasks = constructionTasks.map((task,index)=>({task,index})).filter(({index})=>!(project.constructionTasks||[]).includes(index)).slice(0,3);
  const categories = ['سیمان','میلگرد','آجر','بلوک سیمانی'];
  return { ...previous, h: `<div class="fresh-workspace"><header class="fresh-heading"><div><h1>خانه پروژه شما</h1></div></header>
  <section class="fresh-project"><div class="fresh-project-content"><span class="fresh-badge"><i></i> پروژه انتخاب‌شده</span><h2>${esc(project.name)}</h2><p class="fresh-location">${esc(project.city)} <span> / </span> ${esc(project.type)}</p><div class="fresh-specs"><div><span>مساحت</span><b>${fa(project.area)} مترمربع</b></div><div><span>تعداد طبقات</span><b>${fa(project.floors)} طبقه</b></div><div><span>وضعیت پروژه</span><b>${progress >= 100 ? 'تکمیل‌شده' : 'در حال ساخت'}</b></div></div><button type="button" class="fresh-light-button" onclick="S.tab=0;go('project')">مشاهده پروژه <span>←</span></button></div><div class="fresh-project-visual" aria-hidden="true"><span>از زمین تا خانه، قدم به قدم</span></div></section>
  <div class="fresh-section-title"><div><h2>مسیر ساخت شما</h2></div></div>
  <div class="fresh-layout"><section class="fresh-card fresh-stage"><div class="fresh-card-heading"><div><small>برنامه ساخت</small><h3>مراحل پروژه</h3></div><span class="fresh-card-icon">⌂</span></div><div class="fresh-current"><div><small>مرحله فعلی</small><strong>${esc(ST[stageIndex])}</strong><span>${ST[stageIndex+1] ? `مرحله بعدی: ${esc(ST[stageIndex+1])}` : 'آخرین مرحله ساخت'}</span></div><div class="fresh-progress"><b>${fa(progress)}٪</b><small>پیشرفت ثبت‌شده</small></div></div><div class="fresh-progress-line"><span style="width:${progress}%"></span></div><div class="fresh-stage-list">${ST.map((stage,index)=>`<div class="${index<stageIndex?'done':index===stageIndex?'current':''}"><i>${index<stageIndex?'✓':fa(index+1)}</i><span>${esc(stage)}</span></div>`).join('')}</div><button type="button" class="fresh-link" onclick="S.tab=0;go('project')">مشاهده مراحل پروژه ←</button></section>
  <section class="fresh-card fresh-cost"><div class="fresh-card-heading"><div><small>نمای مالی پروژه</small><h3>هزینه ساخت</h3></div><span class="fresh-card-icon">◫</span></div><div class="fresh-finance"><div><span>برآورد کل پروژه</span><strong>${fa(estimate)} <small>تومان</small></strong><em>برآورد نمونه</em></div><div><span>هزینه ثبت‌شده</span><strong>${fa(spent)} <small>تومان</small></strong></div></div><p class="fresh-note">برآورد به قیمت روز متصل نیست.</p><button type="button" class="fresh-link" onclick="S.tab=2;go('project')">ثبت و مشاهده هزینه‌ها ←</button></section>
  <section class="fresh-card fresh-tasks"><div class="fresh-card-heading"><div><small>قدم بعدی</small><h3>کارهای پیش رو</h3></div><span class="fresh-card-icon">✓</span></div><div class="fresh-tasks-list">${tasks.length?tasks.map(({task,index})=>`<label><input type="checkbox" onchange="toggleConstructionTask(${index})"><span>${esc(task)}</span></label>`).join(''):'<p>همه کارهای فهرست انجام شده‌اند.</p>'}</div><button type="button" class="fresh-link" onclick="S.tab=4;go('project')">همه کارها ←</button></section>
  <section class="fresh-card fresh-materials"><div class="fresh-card-heading"><div><small>برای پروژه شما</small><h3>مصالح ساختمانی</h3></div><span class="fresh-card-icon">▦</span></div><div class="fresh-material-list">${categories.map(category=>`<button type="button" onclick="sc('${category}');go('prices')"><span>▦</span>${category}<b>←</b></button>`).join('')}</div><button type="button" class="fresh-link" onclick="go('prices')">مشاهده همه مصالح ←</button></section>
  <section class="fresh-card fresh-contractors"><div class="fresh-card-heading"><div><small>همراهان ساخت</small><h3>پیمانکاران</h3></div><span class="fresh-card-icon">♙</span></div><p>پیمانکاران مسکونی، تجاری و صنعتی را برای پروژه خود بررسی کنید.</p><div class="fresh-contractor-types"><span>مسکونی</span><span>تجاری</span><span>صنعتی</span></div><button type="button" class="fresh-link" onclick="go('contractors')">مشاهده پیمانکاران ←</button></section></div></div>${roleDialog}` };
};

const dashboardBeforeRoleSections = P.dash;
P.dash = (...args) => {
  const page=dashboardBeforeRoleSections(...args), template=document.createElement('template');
  template.innerHTML=page.h;
  const card=template.content.querySelector('.fresh-contractors');
  if(card && S.user?.role==='owner') card.innerHTML='<div class="fresh-card-heading"><div><small>همراهان ساخت</small><h3>سازندگان</h3></div><span class="fresh-card-icon">♙</span></div><button type="button" class="fresh-link" onclick="go(\'builders\')">مشاهده سازندگان ←</button>';
  if(card && !['owner','builder'].includes(S.user?.role)) card.remove();
  page.h=template.innerHTML;return page;
};

const freshPageDescriptions = {
  projects:'', new:'نوع ساخت پروژه خود را انتخاب کنید', info:'مشخصات اصلی پروژه را وارد کنید',
  project:'وضعیت، هزینه‌ها و جزئیات ساخت', prices:'', dailyprices:'آخرین وضعیت دسترسی به قیمت مصالح',
  calc:'برآورد تقریبی هزینه بر اساس مشخصات پروژه', contractors:'', chat:'گفت‌وگوهای مرتبط با پروژه',
  profile:'', subscription:'مدیریت وضعیت اشتراک', notif:'',
  support:'', faq:'پاسخ به پرسش‌های متداول', guide:'مسیر کلی ساخت‌وساز', tasks:'کارهای مربوط به پروژه'
};
for (const [route, description] of Object.entries(freshPageDescriptions)) {
  if (typeof P[route] !== 'function') continue;
  const render = P[route];
  P[route] = (...args) => {
    const page = render(...args);
    const fragment = document.createElement('template');
    fragment.innerHTML = page.h;
    const title = fragment.content.querySelector('h1');
    if (title && route !== 'profile') {
      const header = document.createElement('header');
      header.className = 'fresh-inner-header';
      title.parentNode.insertBefore(header, title);
      header.append(title);
      if (description) {
        const subtitle = document.createElement('p');
        subtitle.textContent = description;
        header.append(subtitle);
      }
    }
    page.h = fragment.innerHTML;
    return page;
  };
}

const projectBeforeTabRedesign = P.project;
P.project = (...args) => {
  const selected = Number(S.tab) || 0;
  const previousTab = [0, 3, 1, 2, 0][selected] ?? 0;
  let page;
  try { S.tab = previousTab; page = projectBeforeTabRedesign(...args); }
  finally { S.tab = selected; }
  const fragment = document.createElement('template');
  fragment.innerHTML = page.h;
  const tabs = fragment.content.querySelector('.tabs');
  if (tabs) {
    tabs.innerHTML = ['خلاصه',S.user?.role==='owner'?'سازندگان':'پیمانکاران','هزینه‌ها','مصالح','کارهای پیش رو'].map((title,index)=>`<button type="button" class="${selected === index ? 'on' : ''}" onclick="stab(${index})">${title}</button>`).join('');
    if (!['owner','builder'].includes(S.user?.role)) {
      tabs.querySelector('button[onclick="stab(1)"]')?.remove();
      if (selected === 1) { let next=tabs.nextElementSibling; while(next && !next.classList.contains('tot')) { const item=next; next=next.nextElementSibling; item.remove(); } }
    }
    if (selected === 1 && S.user?.role === 'owner') {
      let next = tabs.nextElementSibling;
      while (next && !next.classList.contains('tot')) { const item = next; next = next.nextElementSibling; item.remove(); }
      tabs.insertAdjacentHTML('afterend', projectBuilders(cur()));
    }
    if (selected === 4) {
      let next = tabs.nextElementSibling;
      while (next && !next.classList.contains('tot')) { const item = next; next = next.nextElementSibling; item.remove(); }
      const tasks = document.createElement('section');
      tasks.className = 'c project-tasks';
      tasks.innerHTML = `<h2>کارهای پیش رو</h2><p class="mu">این فهرست عمومی است و ترتیب و ضرورت کارها با نقشه و شرایط پروژه تعیین می‌شود.</p>${constructionTasks.map((task,index)=>`<label class="task"><input type="checkbox" ${(cur().constructionTasks||[]).includes(index)?'checked':''} onchange="toggleConstructionTask(${index})"><span>${esc(task)}</span><small>${(cur().constructionTasks||[]).includes(index)?'انجام‌شده':'در انتظار انجام'}</small></label>`).join('')}`;
      tabs.insertAdjacentElement('afterend', tasks);
    }
  }
  if (selected === 0) fragment.content.querySelector('a[onclick="stab(1)"]')?.remove();
  page.h = fragment.innerHTML;
  return page;
};

function projectBuilders(project) {
  const candidates=localBuilders().filter(builder=>builder.city&&normalizeCity(builder.city)===normalizeCity(project.city));
  const publicCards=publicBuilderCards(project.city);
  return `<div class="c"><b>انتخاب سازنده پروژه</b><p class="mu">سازندگان در شهر ${esc(project.city)}</p><p>${project.builder?`سازنده انتخاب‌شده: <b>${esc(project.builder)}</b>`:'هنوز سازنده‌ای انتخاب نشده است.'}</p></div>${candidates.map(builder=>`<div class="c"><b>${esc(builder.name)}</b><p class="mu">شهر فعالیت: ${esc(builder.city)}</p><button type="button" class="btn o" data-builder-phone="${esc(builder.phone)}" onclick="selectProjectBuilder(this.dataset.builderPhone)">انتخاب برای پروژه</button></div>`).join('')}${publicCards?`<p class="mu">معرفی عمومی؛ فعالیت و آمادگی همکاری باید استعلام شود.</p>${publicCards}`:''}${!candidates.length&&!publicCards?'<div class="c">سازنده‌ای با شهر فعالیت ثبت‌شده برای این پروژه پیدا نشد.</div>':''}`;
}
function selectProjectBuilder(phone) {
  const project=cur(),builder=localBuilders().find(item=>item.phone===phone&&normalizeCity(item.city)===normalizeCity(project.city));
  if(!builder||S.user?.role!=='owner')return;
  project.builder=builder.name;project.builderPhone=builder.phone;save();toast('انتخاب در این مرورگر ثبت شد؛ درخواستی ارسال نشده است');R(1);
}

projectContractors = project => {
  const category = contractorCategory(project);
  const candidates = C.map((contractor,index)=>({contractor,index})).filter(({contractor})=>contractor[1] === category && normalizeCity(contractor[5]) && normalizeCity(contractor[5]) === normalizeCity(project.city));
  return `<div class="c"><b>انتخاب پیمانکار پروژه</b><p class="mu">${esc(category || 'نوع پروژه مشخص نشده')} · شهر پروژه: ${esc(project.city)}</p><p>${typeof project.contractor === 'string' ? `پیمانکار انتخاب‌شده: <b>${esc(project.contractor)}</b>` : 'هنوز پیمانکاری انتخاب نشده است.'}</p></div>${candidates.map(({contractor,index})=>`<div class="c"><b>${esc(contractor[0])}</b><p class="mu">${esc(contractor[1])} · شهر فعالیت: ${esc(contractor[5])}</p><div class="row"><button onclick="go('cp${index}')">مشاهده پروفایل</button><button onclick="selectProjectContractor(${index})">انتخاب برای پروژه</button></div></div>`).join('') || '<div class="c">پیمانکاری با شهر فعالیت ثبت‌شده برای این پروژه پیدا نشد.</div>'}`;
};
selectProjectContractor = index => {
  const contractor = C[index], project = cur();
  if (!contractor || contractor[1] !== contractorCategory(project) || !normalizeCity(contractor[5]) || normalizeCity(contractor[5]) !== normalizeCity(project.city)) return;
  if (S.user?.role !== 'builder') return;
  project.contractor = contractor[0]; save(); toast('انتخاب در این مرورگر ثبت شد؛ درخواستی ارسال نشده است'); R(1);
};
const addProjectBeforeTabRedesign = addP;
addP = () => {
  const name = $('#n').value.trim(), city = $('#c').value.trim(), area = num($('#a').value), floors = num($('#f').value);
  if (!name) return toast('نام پروژه را وارد کنید');
  if (!city || !/[\p{L}]/u.test(city)) return toast('نام شهر پروژه را درست وارد کنید');
  if (!Number.isFinite(area) || area <= 0 || area > 100000) return toast('متراژ معتبر پروژه را وارد کنید');
  if (!Number.isInteger(floors) || floors < 1 || floors > 100) return toast('تعداد طبقات را به‌صورت عدد معتبر وارد کنید');
  const count = S.projects.length; addProjectBeforeTabRedesign(); if (S.projects.length > count && S.user?.role === 'owner') { S.tab = 1; save(); R(1); }
};

const constructionTasks = ['بررسی مدارک مالکیت و شرایط زمین','بررسی ضوابط شهرسازی و دریافت مجوز ساخت','انتخاب طراح، مهندس ناظر و پیمانکار','تهیه نقشه‌های معماری، سازه و تأسیسات','تجهیز و ایمن‌سازی کارگاه','تخریب و پاک‌سازی زمین در صورت نیاز','پیاده‌سازی نقشه و تعیین محل ساختمان','گودبرداری و پایدارسازی در صورت نیاز','آماده‌سازی بستر و اجرای بتن مگر','قالب‌بندی و آرماتوربندی فونداسیون','بتن‌ریزی و عمل‌آوری فونداسیون','اجرای اسکلت و ستون‌ها','اجرای سقف و راه‌پله','دیوارچینی و تیغه‌بندی','اجرای تأسیسات آب و فاضلاب','اجرای تأسیسات برق و مخابرات','اجرای تأسیسات گرمایش و سرمایش','عایق‌کاری رطوبتی و حرارتی','نصب چهارچوب در و پنجره','اجرای زیرسازی و گچ‌کاری','اجرای نمای ساختمان','اجرای کف‌سازی، کاشی و سرامیک','نقاشی و پوشش‌های داخلی','نصب درها، پنجره‌ها و شیشه','نصب تجهیزات بهداشتی، روشنایی و کابینت','اجرای بام و محوطه در صورت نیاز','آزمایش تأسیسات و رفع نقص','دریافت تأییدیه‌ها و پایان‌کار','نظافت نهایی و تحویل پروژه'];
function toggleConstructionTask(index){
  const project=cur(); project.constructionTasks=project.constructionTasks||[];
  project.constructionTasks=project.constructionTasks.includes(index)?project.constructionTasks.filter(item=>item!==index):[...project.constructionTasks,index];
  save(); R(1);
}

P.new = () => ({n:1,h:`<div class="tb">${L()}</div><header class="fresh-inner-header"><h1 class="workspace-page-title">ایجاد پروژه</h1></header><div class="project-type-options">${[['مسکونی','خانه مسکونی','⌂'],['تجاری','ساختمان تجاری','▦'],['صنعتی','پروژه صنعتی','⚙']].map(([type,title,icon])=>`<button type="button" class="sel ${S.type===type?'on':''}" aria-pressed="${S.type===type}" onclick="S.type='${type}';R(1)"><span>${title}</span><i aria-hidden="true">${icon}</i></button>`).join('')}</div><button type="button" class="btn" onclick="continueProjectType()">ادامه</button>`});
function continueProjectType(){if(!['مسکونی','تجاری','صنعتی'].includes(S.type))return toast('ابتدا نوع پروژه را انتخاب کنید');go('info')}
let previousProjectTypeRoute = '';
const renderBeforeProjectTypeReset = R;
R = function (...args) {
  const route = (location.hash || '#landing').slice(1);
  if (route === 'new' && previousProjectTypeRoute !== 'new') S.type = '';
  previousProjectTypeRoute = route;
  return renderBeforeProjectTypeReset(...args);
};
P.info = () => ({n:1,h:`${pageTop('اطلاعات پروژه')}<form class="project-info-form" novalidate onsubmit="event.preventDefault();addP()"><label for="n">نام پروژه</label><input class="in" id="n" placeholder="ریسمان" autocomplete="off"><label for="c">شهر پروژه</label><input class="in" id="c" placeholder="تهران" autocomplete="address-level2"><label for="a">زیربنای کل پروژه (مترمربع)</label><input class="in" id="a" inputmode="decimal" placeholder="۲۰۰"><label for="f">تعداد طبقات</label><input class="in" id="f" inputmode="numeric" placeholder="۰"><label for="project-stage">پروژه در چه مرحله‌ای است؟</label><input class="in" id="project-stage" list="project-stage-options" placeholder="مرحله فعلی پروژه" autocomplete="off"><datalist id="project-stage-options">${ST.map(stage=>`<option value="${esc(stage)}"></option>`).join('')}</datalist><label for="project-structure">نوع سازه</label><select class="in" id="project-structure"><option value="" disabled selected hidden>نوع سازه را انتخاب کنید</option>${Object.keys(RATE).map(type=>`<option value="${esc(type)}">${esc(type)}</option>`).join('')}</select><label for="project-quality">اولویت ساخت پروژه</label><select class="in" id="project-quality"><option value="" disabled selected hidden>اولویت خود را انتخاب کنید</option><option value="economy">اقتصادی؛ کنترل هزینه با رعایت الزامات ساخت</option><option value="premium">کیفیت بالاتر؛ اولویت با مصالح و اجرای باکیفیت</option></select><button class="btn" type="submit">ادامه و ثبت</button></form>`});

const renderBeforePageFooter = R;
R = function (...args) {
  renderBeforePageFooter(...args);
  const page = document.querySelector('#pg');
  document.body.querySelector(':scope > .landing-fixed-logo')?.remove();
  document.querySelectorAll('#app a[onclick]:not([href])').forEach(element => {
    element.setAttribute('role', 'button');
    element.setAttribute('tabindex', '0');
  });
};
