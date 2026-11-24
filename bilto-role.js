function selectAccountRole(role) {
  if (!['owner', 'contractor'].includes(role)) return;
  S.user = { ...(S.user || {}), role };
  save();
  if (location.hash === '#rolewelcome') R();
  else go('rolewelcome');
}

const dashboardBeforeRoleChoice = P.dash;
P.dash = (...args) => {
  const page = dashboardBeforeRoleChoice(...args);
  if (!S.user?.role) page.h += `<div class="role-overlay" role="dialog" aria-modal="true" aria-labelledby="role-question"><div class="role-dialog"><button type="button" class="role-close" aria-label="بستن" onclick="this.closest('.role-overlay').remove()">×</button><h2 id="role-question">مالک زمین هستی یا پیمانکار؟</h2><p>برای ادامه، یکی از گزینه‌ها را انتخاب کن.</p><button type="button" class="role-option" onclick="selectAccountRole('owner')">مالک زمین <span aria-hidden="true">←</span></button><button type="button" class="role-option" onclick="selectAccountRole('contractor')">پیمانکار <span aria-hidden="true">←</span></button></div></div>`;
  return page;
};

function accountRoleContent(welcome = false) {
  const role = S.user?.role;
  const name = esc(userName());
  let roleContent;
  if (role === 'owner') {
    roleContent = `<span class="role-badge">مالک زمین</span><h3>${name}، تبریک می‌گم!</h3><p>شما مالک زمین هستید. حالا پروژه‌تون رو ثبت کنید و در مرحله بعد پیمانکار مناسب را انتخاب کنید.</p><button type="button" class="btn" onclick="go('new')">پروژه‌تون رو ثبت کنید ←</button>`;
  } else if (role === 'contractor') {
    roleContent = `<span class="role-badge">پیمانکار</span><h3>${name}، تبریک می‌گم!</h3><p>الان شما پیمانکار هستید.</p>${welcome ? '<button type="button" class="btn" onclick="go(\'dash\')">ادامه به صفحه اصلی ←</button>' : ''}`;
  } else {
    roleContent = `<h3>نقش خود را انتخاب کنید</h3><p>برای ادامه، مشخص کنید مالک زمین هستید یا پیمانکار.</p><div class="role-options"><button type="button" class="role-option" onclick="selectAccountRole('owner')">مالک زمین <span aria-hidden="true">←</span></button><button type="button" class="role-option" onclick="selectAccountRole('contractor')">پیمانکار <span aria-hidden="true">←</span></button></div>`;
  }
  return roleContent;
}

P.rolewelcome = () => ({n: 4, h: `${pageTop('')}<div class="c role-card">${accountRoleContent(true)}</div>${contractorLocationForm()}`});

const profileBeforeContractorLocation = P.profile;
P.profile = (...args) => {
  const page = profileBeforeContractorLocation(...args);
  page.h += contractorLocationForm();
  return page;
};

P.subscription = () => {
  const roleContent = accountRoleContent();
  const page = originalSubscription();
  page.h = page.h.replace('طرح‌های اشتراک', 'اشتراک من').replace(/<div class="c">[\s\S]*?<\/div>/, `<div class="c role-card">${roleContent}</div>`);
  return page;
};
