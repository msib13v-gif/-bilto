function selectAccountRole(role) {
  if (!['owner', 'builder', 'contractor'].includes(role)) return;
  S.user = { ...(S.user || {}), role };
  save();
  if (location.hash === '#rolewelcome') R();
  else go('rolewelcome');
}

const dashboardBeforeRoleChoice = P.dash;
function roleChoiceDialog() {
  return `<div class="role-overlay" role="dialog" aria-modal="true" aria-labelledby="role-question"><div class="role-dialog"><button type="button" class="role-close" aria-label="بستن" onclick="this.closest('.role-overlay').remove()">×</button><h2 id="role-question">نقش خود را انتخاب کنید</h2><p>برای ادامه، یکی از گزینه‌ها را انتخاب کن.</p>${accountRoleOptions()}</div></div>`;
}
P.dash = (...args) => {
  const page = dashboardBeforeRoleChoice(...args);
  if (!S.user?.role) page.h += roleChoiceDialog();
  return page;
};

function accountRoleOptions() {
  return [['owner','مالک زمین'],['builder','سازنده'],['contractor','پیمانکار']].map(([role,label])=>`<button type="button" class="role-option" onclick="selectAccountRole('${role}')">${label} <span aria-hidden="true">←</span></button>`).join('');
}

function accountRoleContent(welcome = false) {
  const role = S.user?.role;
  const name = esc(userName());
  let roleContent;
  if (role === 'owner') {
    roleContent = `<span class="role-badge">مالک زمین</span><h3>${name}، تبریک می‌گم!</h3><p>شما مالک زمین هستید. پروژه‌تون را ثبت کنید و سپس سازنده مناسب شهرتان را انتخاب کنید.</p><button type="button" class="btn" onclick="go('new')">پروژه‌تون رو ثبت کنید ←</button>`;
  } else if (role === 'builder') {
    roleContent = `<span class="role-badge">سازنده</span><h3>${name}، خوش آمدید!</h3><p>شما به عنوان سازنده وارد شدید. شهر فعالیت خود را ثبت کنید.</p>${welcome ? '<button type="button" class="btn" onclick="go(\'contractors\')">مشاهده پیمانکاران ←</button>' : ''}`;
  } else if (role === 'contractor') {
    roleContent = `<span class="role-badge">پیمانکار</span><h3>${name}، تبریک می‌گم!</h3><p>الان شما پیمانکار هستید.</p>${welcome ? '<button type="button" class="btn" onclick="go(\'dash\')">ادامه به صفحه اصلی ←</button>' : ''}`;
  } else {
    roleContent = `<h3>نقش خود را انتخاب کنید</h3><p>برای ادامه، نقش خود را مشخص کنید.</p><div class="role-options">${accountRoleOptions()}</div>`;
  }
  return roleContent;
}

P.rolewelcome = () => ({n: 4, h: `${pageTop('')}<div class="c role-card">${accountRoleContent(true)}</div>${contractorLocationForm()}`});

P.subscription = () => {
  const roleContent = accountRoleContent();
  const page = originalSubscription();
  page.h = page.h.replace('طرح‌های اشتراک', 'اشتراک من').replace(/<div class="c">[\s\S]*?<\/div>/, `<div class="c role-card">${roleContent}</div>`);
  return page;
};
