const copyChanges={
  landing:[
    ['ثبت‌نام آزمایشی است و پیامک واقعی ارسال نمی‌شود.','پیامک تأیید فعلاً ارسال نمی‌شود.'],
    ['نسخه اولیه نمایشی است؛ برآوردها قطعی نیستند، قیمت زنده و پنل مستقل پیمانکار هنوز فعال نشده‌اند.','قیمت روز و پنل مستقل پیمانکار هنوز فعال نیستند.'],
    ['انواع سیمان، میلگرد و مصالح دیگر را ببینید و با هم مقایسه کنید. اتصال قیمت روز هنوز فعال نیست.','انواع سیمان، میلگرد و مصالح دیگر را ببینید و با هم مقایسه کنید.'],
    ['فهرست پیمانکاران مسکونی، تجاری و صنعتی را ببینید. صلاحیت و سوابق فهرست هنوز تأیید نشده‌اند.','فهرست پیمانکاران مسکونی، تجاری و صنعتی را بررسی کنید.']
  ],
  signup:[['نسخه نمایشی است؛ پیامک واقعی ارسال نمی‌شود.','پیامک تأیید فعلاً ارسال نمی‌شود.']],
  profile:[['درباره بیلتو','سوالات متداول']],
  dash:[
    ['<h3>مصالح منتخب</h3>','<h3>مصالح</h3>'],
    ['<h3>بودجه پروژه</h3>','<h3>برآورد هزینه کل پروژه</h3>'],
    ['<h3>پیمانکاران و متخصصان</h3>','<h3>پیمانکاران</h3>'],
    ['<button class="secondary-small" onclick="go(\'guide\')">راهنمای این مسیر ←</button>','<button class="linkbtn dashboard-action" onclick="S.tab=0;go(\'project\')">مشاهده همه ←</button>'],
    ['<button class="linkbtn" onclick="go(\'guide\')">مشاهده راهنمای ساخت ←</button>','<button class="linkbtn dashboard-action" onclick="go(\'tasks\')">مشاهده کارهای در حال انجام ←</button>'],
    ['<button class="linkbtn" onclick="go(\'projects\')">تغییر پروژه ←</button>',''],
    ['<div class="demo-note">این نسخه آزمایشی است؛ قیمت روز در دسترس نیست و اطلاعات پیمانکاران تأیید نشده است.</div>',''],
    ['<p>متخصصان نمونه را بررسی کنید و با روند انتخاب پیمانکار آشنا شوید.</p>',''],
    ['فهرست و اطلاعات نمایشی','بررسی سابقه و صلاحیت'],
    ['<small>نمای کلی پروژه و آخرین وضعیت ساخت</small>',''],
    ['<div class="mu">مشاهده و انتخاب پروژه‌های من</div>',''],
    ['<span class="eyebrow">مسیر ساخت شما</span>',''],
    ['<span class="eyebrow">برای شروع آماده شوید</span>',''],
    ['<span class="eyebrow">برآورد نمایشی</span>',''],
    ['<span class="eyebrow">قیمت‌ها فقط برای نمایش</span>',''],
    ['<span class="eyebrow">همراهان پروژه</span>',''],
    ['<em>نمایشی</em>','']
  ],
  onboard:[['index.html#guide','index.html#project'],['راهنمای قدم‌به‌قدم ساخت','مراحل ساخت']],
  prices:[['<p class="mu">فهرست پیشنهادی مصالح از مراحل اولیه تا پایان ساخت است؛ بسته به نوع پروژه همه این اقلام لازم نیستند. قیمت‌های موجود نمونه‌اند و قیمت روز محسوب نمی‌شوند.</p>',''],['<p class="mu" style="margin:0 0 4px">برای دیدن دسته‌های بیشتر، نوار را به چپ یا راست بکشید.</p>',''],['<button class="btn" onclick="S.compareFirst=\'\';S.compareSecond=\'\';S.compareError=\'\';S.compareResult=false;go(\'compareitems\')">مقایسه دو مصالح</button>','']],
  contractors:[['<p class="mu">نام‌ها و دسته‌بندی‌ها بر اساس فهرست ارائه‌شده‌اند و صلاحیت و سوابق شرکت‌ها تأیید نشده‌اند.</p>','']],
  cp:[['<p class="mu">نام و دسته‌بندی توسط کاربر ارائه شده و هویت، صلاحیت، سابقه و امتیاز این پیمانکار هنوز بررسی نشده است.</p>',''],['<p class="mu">پیام‌رسانی فقط نمایشی است و پیامی برای پیمانکار ارسال نمی‌شود.</p>','']],
  dailyprices:[['<p class="mu">اتصال به منبع معتبر قیمت هنوز راه‌اندازی نشده است؛ در حال حاضر قیمتی به عنوان قیمت روز نمایش داده نمی‌شود.</p>','']],
  subscription:[['نسخه آزمایشی مدل اشتراک','وضعیت اشتراک'],['قیمت، مدت استفاده رایگان و مزایای دقیق هنوز تعیین نشده‌اند. انتخاب و انقضای زیر فقط برای آزمایش در همین مرورگر است؛ پرداخت، خرید و فعال‌سازی واقعی انجام نمی‌شود.','پرداخت و فعال‌سازی واقعی اشتراک هنوز در دسترس نیست.']]
};
for(const [pageName,replacements] of Object.entries(copyChanges)){
  const originalPage=P[pageName];
  P[pageName]=(...args)=>{
    const page=originalPage(...args);
    for(const [before,after] of replacements)page.h=page.h.replaceAll(before,after);
    return page;
  };
}
P.guide = () => P.dash();
const dashboardBeforeBudgetRing = P.dash;
P.dash = (...args) => {
  const page = dashboardBeforeBudgetRing(...args);
  const project = cur(), estimate = total(project);
  const percent = estimate > 0 ? Math.max(0, Math.min(100, spentFor(project) / estimate * 100)) : 0;
  page.h = page.h.replace('class="budget-ring"', `class="budget-ring" style="background:conic-gradient(#1261f3 ${percent}%,#e3ebf7 0)"`);
  return page;
};
const contractorsBeforeCategoryDescriptions = P.contractors;
P.contractors = (...args) => {
  const page = contractorsBeforeCategoryDescriptions(...args);
  for (const description of Object.values(contractorDescriptions)) page.h = page.h.replace(`<p class="c">${description}</p>`, '');
  return page;
};
const contractorFoundingYears = {
  'عمران آذرستان': {year:1367,source:'https://omran.azarestan.com/'},
  'شرکت فراب': {year:1371,source:'https://www.farab.com/'}
};
const showContractorExperienceAndRating = false;
const contractorProfileBeforeDetails = P.cp;
P.cp = index => {
  const page = contractorProfileBeforeDetails(index);
  if (!C[index]) return page;
  const founding = contractorFoundingYears[C[index][0]];
  const currentYear = Number(new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric'}).formatToParts(new Date()).find(part=>part.type==='year')?.value);
  const experience = founding && currentYear >= founding.year ? `حدود ${fa(currentYear-founding.year)} سال از شروع فعالیت <small>از سال ${fa(founding.year)}</small>` : 'نامشخص';
  const source = founding ? `<a class="contractor-source" href="${esc(founding.source)}" target="_blank" rel="noopener noreferrer">منبع سال شروع فعالیت</a>` : '';
  const details = `<section class="c contractor-details"><div class="contractor-detail"><span>سابقه</span><b>${experience}</b>${source}</div><div class="contractor-detail"><span>امتیاز</span><b>ثبت نشده <span class="contractor-stars" aria-label="امتیازی ثبت نشده">★</span></b></div></section>`;
  if (showContractorExperienceAndRating) page.h = page.h.replace('<button class="btn" onclick="openChat(', details + '<button class="btn" onclick="openChat(');
  if (S.user?.role !== 'builder') page.h = page.h.replace(/<button class="btn" onclick="openChat\(\d+\)">پیام به پیمانکار<\/button>/, '');
  return page;
};
const dashboardTasks = ['بررسی مدارک و مجوز ساخت','دریافت پیشنهاد از پیمانکاران','بررسی و مقایسه قیمت مصالح','بررسی برنامه زمان‌بندی پروژه'];
P.tasks = () => ({n:0,h:`${pageTop('کارهای پیش رو')}<div class="c">${dashboardTasks.map((task,index)=>`<label class="task"><input type="checkbox" ${(cur().tasks||[]).includes(index)?'checked':''} onchange="toggleTask(${index});R(1)"><span>${task}</span><small>${(cur().tasks||[]).includes(index)?'انجام‌شده':'در انتظار انجام'}</small></label>`).join('')}</div>`});
const sidebarWithGuide = sidebar;
sidebar = (...args) => sidebarWithGuide(...args).replace(/<a class="[^"]*" onclick="go\('guide'\)">[\s\S]*?<\/a>/, '');
document.querySelector('#menu-panel button[onclick="menuNavigate(\'guide\')"]')?.remove();
document.querySelector('#menu-panel button[onclick="menuNavigate(\'settings\')"]')?.remove();
const dashboardWithoutComparison=P.dash;
P.dash=(...args)=>{
  const page=dashboardWithoutComparison(...args);
  page.h=page.h.replace(/onclick="S\.compareFirst=\d+;S\.compareSecond='';S\.compareError='';S\.compareResult=false;go\('compareitems'\)"/g,"onclick=\"go('prices')\"");
  page.h=page.h.replace(/(<section class="card stage-card">[\s\S]*?)<button class="linkbtn" onclick="S\.tab=0;go\('project'\)">مشاهده همه ←<\/button>/, '$1');
  page.h=page.h.replace(/(<section class="card materials-card">)([\s\S]*?)(<\/section>)/, (_,start,content,end)=>start+content.replace('<button class="linkbtn" onclick="go(\'prices\')">همه مصالح ←</button>','<span class="card-icon material-card-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><rect x="4" y="6" width="24" height="20" rx="2" stroke="currentColor" stroke-width="2.2"/><path d="M4 12.7h24M4 19.3h24M12 6v6.7M21 12.7v6.6M12 19.3V26" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>')+'<button class="linkbtn dashboard-action" onclick="go(\'prices\')">همه مصالح ←</button>'+end);
  page.h=page.h.replace('<button class="linkbtn" onclick="go(\'contractors\')">مشاهده ←</button></div></section>','</div><button class="linkbtn dashboard-action" onclick="go(\'contractors\')">مشاهده همه پیمانکاران ←</button></section>');
  const extraTask = `<label class="task"><input type="checkbox" ${(cur().tasks||[]).includes(3)?'checked':''} onchange="toggleTask(3)"><span>${dashboardTasks[3]}</span><small>پیشنهادی</small></label>`;
  page.h=page.h.replace('</div><button class="linkbtn dashboard-action" onclick="go(\'tasks\')">',extraTask+'</div><button class="linkbtn dashboard-action" onclick="go(\'tasks\')">');
  const additionalContractors = C.slice(0,2).map(contractor=>`<div class="expert-row"><span aria-hidden="true">🏗</span><div><b>${esc(contractor[0])}</b><small>${esc(contractor[1])}</small></div></div>`).join('');
  page.h=page.h.replace('<button class="linkbtn dashboard-action" onclick="go(\'contractors\')">',additionalContractors+'<button class="linkbtn dashboard-action" onclick="go(\'contractors\')">');
  return page;
};
