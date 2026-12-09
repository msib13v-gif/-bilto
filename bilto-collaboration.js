const collaborationKey = 'bilto-local-collaboration-v1';
let notificationTab = 'messages';
let collaborationId = '';

function collaborationData() {
  try {
    const data = JSON.parse(localStorage.getItem(collaborationKey) || '{}');
    return { requests: Array.isArray(data.requests) ? data.requests : [], alerts: Array.isArray(data.alerts) ? data.alerts : [] };
  } catch (_) { return { requests: [], alerts: [] }; }
}
function saveCollaboration(data) {
  try { localStorage.setItem(collaborationKey, JSON.stringify(data)); return true; }
  catch (_) { toast('ذخیره اطلاعات در مرورگر ممکن نیست'); return false; }
}
function myPhone() { return normalizePhone(S.user?.phone || ''); }
function collaborationAlert(data, phone, text, requestId, kind = 'requests') {
  data.alerts.push({ id: `${Date.now()}-${Math.random()}`, phone, text, requestId, kind, read: false });
}
function requestFor(id, data = collaborationData()) {
  const request = data.requests.find(item => item.id === id);
  return request && [request.from, request.to].includes(myPhone()) ? request : null;
}
function requestCollaboration(phone, projectId, ownerPhone = '') {
  const from = myPhone(), to = normalizePhone(phone), role = S.user?.role;
  if (!from || !to || from === to) return toast('حساب همکار معتبر نیست');
  let project, target;
  if (role === 'owner') {
    project = S.projects.find(item => String(item.id) === String(projectId));
    target = localBuilders().find(item => normalizePhone(item.phone) === to);
    if (!project || !target || normalizeCity(project.city) !== normalizeCity(target.city)) return toast('سازنده مناسب این پروژه یافت نشد');
    ownerPhone = from;
  } else if (role === 'builder') {
    const parent = collaborationData().requests.find(item => item.id === projectId && item.to === from && item.status === 'accepted' && item.shared && item.kind === 'owner-builder');
    target = localContractors().find(item => normalizePhone(item.phone) === to);
    project = parent?.project;
    if (!project || !target || normalizeCity(project.city) !== normalizeCity(target.city) || target.category !== contractorCategory(project)) return toast('پیمانکار مناسب این پروژه یافت نشد');
    ownerPhone = parent.from;
  } else return;
  const data = collaborationData();
  if (data.requests.some(item => item.from === from && item.to === to && item.project.id === project.id && item.ownerPhone === ownerPhone && item.status !== 'rejected')) return toast('درخواست این همکاری قبلاً ثبت شده است');
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const snapshot = {id: project.id, name: project.name, city: project.city, type: project.type, area: project.area, floors: project.floors};
  data.requests.push({id, from, to, fromName: fullName(), toName: target.name, ownerPhone, kind: role === 'owner' ? 'owner-builder' : 'builder-contractor', project: snapshot, status: 'pending', shared: false, messages: [], offer: null});
  collaborationAlert(data, to, `درخواست همکاری جدید از ${fullName()}`, id);
  if (saveCollaboration(data)) { toast('درخواست آزمایشی ثبت شد'); R(1); }
}
function answerCollaboration(id, answer) {
  const data = collaborationData(), request = requestFor(id, data);
  if (!request || request.to !== myPhone() || request.status !== 'pending' || !['accepted','rejected'].includes(answer)) return;
  request.status = answer;
  collaborationAlert(data, request.from, `${request.toName} درخواست همکاری را ${answer === 'accepted' ? 'پذیرفت' : 'رد کرد'}`, id);
  if (saveCollaboration(data)) R(1);
}
function shareCollaborationProject(id) {
  const data = collaborationData(), request = requestFor(id, data);
  if (!request || request.from !== myPhone() || request.status !== 'accepted' || request.shared) return;
  if (request.kind === 'owner-builder') {
    const project = S.projects.find(item => String(item.id) === String(request.project.id));
    if (!project) return toast('پروژه پیدا نشد');
    request.project = {id:project.id,name:project.name,city:project.city,type:project.type,area:project.area,floors:project.floors};
  }
  request.shared = true;
  collaborationAlert(data, request.to, 'مشخصات پروژه برای شما به اشتراک گذاشته شد', id);
  if (request.kind === 'builder-contractor') collaborationAlert(data, request.ownerPhone, 'سازنده، مشخصات پروژه را با پیمانکار به اشتراک گذاشت', id);
  if (saveCollaboration(data)) { toast('مشخصات پروژه به اشتراک گذاشته شد'); R(1); }
}
function sendCollaborationMessage(event) {
  event.preventDefault();
  const data = collaborationData(), request = requestFor(collaborationId, data), text = $('#collaboration-message').value.trim();
  if (!request || request.status !== 'accepted' || !text) return;
  request.messages.push({from:myPhone(), name:fullName(), text:text.slice(0,2000)});
  collaborationAlert(data, request.from === myPhone() ? request.to : request.from, `پیام جدید از ${fullName()}`, request.id, 'messages');
  if (saveCollaboration(data)) R(1);
}
function saveCollaborationOffer(event) {
  event.preventDefault();
  const data = collaborationData(), request = requestFor(collaborationId, data), amount = materialFilterNumber($('#collaboration-amount').value), description = $('#collaboration-terms').value.trim();
  if (!request || request.status !== 'accepted') return;
  if (!Number.isSafeInteger(amount) || amount <= 0) return toast('مبلغ پیشنهادی معتبر وارد کنید');
  request.offer = {amount, description:description.slice(0,500), by:fullName()};
  collaborationAlert(data, request.from === myPhone() ? request.to : request.from, `مبلغ پیشنهادی توسط ${fullName()} ثبت شد`, request.id, 'messages');
  if (saveCollaboration(data)) { toast('مبلغ پیشنهادی ثبت شد'); R(1); }
}
function saveAgreementDraft(event) {
  event.preventDefault();
  const data = collaborationData(), request = requestFor(collaborationId, data);
  if (!request || request.status !== 'accepted') return;
  const amount = materialFilterNumber($('#agreement-amount').value);
  const scope = $('#agreement-scope').value.trim();
  const duration = $('#agreement-duration').value.trim();
  const payments = $('#agreement-payments').value.trim();
  const responsibilities = $('#agreement-responsibilities').value.trim();
  if (!scope || !duration || !payments || !responsibilities || !Number.isSafeInteger(amount) || amount <= 0) return toast('همه شرایط و مبلغ معتبر را وارد کنید');
  request.agreementDraft = {scope:scope.slice(0,1000), amount, duration:duration.slice(0,200), payments:payments.slice(0,1000), responsibilities:responsibilities.slice(0,1000), by:fullName()};
  if (saveCollaboration(data)) { toast('پیش‌نویس در این مرورگر ذخیره شد'); R(1); }
}
function agreementSection(request) {
  const draft = request.agreementDraft || {};
  const value = key => esc(draft[key] || '');
  return `<section class="c"><h3>پیش‌نویس توافق همکاری</h3><p>شرایط و مبلغ را طرفین با هم تعیین می‌کنند. این متن فقط پیش‌نویس است و تأیید، امضا یا قرارداد نهایی محسوب نمی‌شود. پیش از استفاده، متن را با متخصص حقوقی بررسی کنید.</p><form onsubmit="saveAgreementDraft(event)"><label for="agreement-scope">شرح کار و محدوده مسئولیت</label><textarea class="in" id="agreement-scope" maxlength="1000" required>${value('scope')}</textarea><label for="agreement-amount">مبلغ مورد مذاکره (تومان)</label><input class="in" id="agreement-amount" inputmode="numeric" value="${draft.amount ? esc(String(draft.amount)) : ''}" required><label for="agreement-duration">زمان شروع و مدت انجام کار</label><input class="in" id="agreement-duration" maxlength="200" value="${value('duration')}" required><label for="agreement-payments">مراحل و شرایط پرداخت</label><textarea class="in" id="agreement-payments" maxlength="1000" required>${value('payments')}</textarea><label for="agreement-responsibilities">تعهدات طرفین و سایر شرایط</label><textarea class="in" id="agreement-responsibilities" maxlength="1000" required>${value('responsibilities')}</textarea><button class="btn o" type="submit">ذخیره پیش‌نویس</button></form>${draft.scope ? `<div class="c"><h3>خلاصه پیش‌نویس</h3><p>پروژه: ${esc(request.project.name)} · ${esc(request.project.city)}</p><p>طرفین: ${esc(request.fromName)} و ${esc(request.toName)}</p><p>شرح کار: ${value('scope')}</p><p>مبلغ: ${fa(draft.amount)} تومان</p><p>زمان: ${value('duration')}</p><p>پرداخت: ${value('payments')}</p><p>تعهدات و شرایط: ${value('responsibilities')}</p><p>محل امضای طرف اول: ....................</p><p>محل امضای طرف دوم: ....................</p><p class="mu">آخرین ویرایش: ${value('by')} · صرفاً پیش‌نویس</p></div>` : ''}</section>`;
}
function openCollaboration(id) {
  if (!requestFor(id)) return;
  collaborationId = id;
  go('collaboration');
  if (location.hash === '#collaboration') R();
}

P.collaboration = () => {
  const request = requestFor(collaborationId);
  if (!request) return {n:4,h:`${pageTop('همکاری')}<div class="c">درخواست یافت نشد.</div>`};
  const recipient = request.to === myPhone(), other = recipient ? request.fromName : request.toName;
  const status = {pending:'در انتظار پاسخ',accepted:'پذیرفته‌شده',rejected:'ردشده'}[request.status] || 'نامشخص';
  const actions = recipient && request.status === 'pending' ? `<div class="collab-actions"><button class="btn" onclick="answerCollaboration('${esc(request.id)}','accepted')">قبول درخواست</button><button class="btn o" onclick="answerCollaboration('${esc(request.id)}','rejected')">رد درخواست</button></div>` : '';
  const shared = request.shared ? `<section class="c"><h3>مشخصات به‌اشتراک‌گذاشته‌شده پروژه</h3><p>${esc(request.project.name)} · ${esc(request.project.city)} · ${esc(request.project.type)}</p><p>${fa(request.project.area)} مترمربع · ${fa(request.project.floors)} طبقه</p>${recipient && request.kind === 'owner-builder' ? `<button class="btn o" onclick="openSharedProject('${esc(request.id)}')">انتخاب پیمانکار برای پروژه</button>` : ''}</section>` : '';
  const shareButton = request.status === 'accepted' && !recipient && !request.shared ? `<button class="btn o" onclick="shareCollaborationProject('${esc(request.id)}')">اشتراک مشخصات پروژه</button>` : '';
  const chat = request.status !== 'accepted' ? '' : `<section class="c"><h3>گفت‌وگو با ${esc(other)}</h3><div class="collab-messages">${request.messages.map(message=>`<p><b>${esc(message.name)}:</b> ${esc(message.text)}</p>`).join('') || '<p class="mu">هنوز پیامی ثبت نشده است.</p>'}</div><form onsubmit="sendCollaborationMessage(event)"><label for="collaboration-message">پیام</label><textarea class="in" id="collaboration-message" maxlength="2000" required></textarea><button class="btn" type="submit">ارسال پیام آزمایشی</button></form></section><section class="c"><h3>هزینه پیشنهادی همکاری</h3>${request.offer ? `<p>${fa(request.offer.amount)} تومان · پیشنهاد ${esc(request.offer.by)}</p><p>${esc(request.offer.description || '')}</p>` : '<p>هنوز مبلغی پیشنهاد نشده است.</p>'}<p class="mu">این مبلغ پیشنهاد است و به معنی قرارداد، توافق نهایی یا پرداخت نیست.</p><form onsubmit="saveCollaborationOffer(event)"><label for="collaboration-amount">مبلغ پیشنهادی (تومان)</label><input class="in" id="collaboration-amount" inputmode="numeric" required><label for="collaboration-terms">توضیحات و شرایط</label><textarea class="in" id="collaboration-terms" maxlength="500"></textarea><button class="btn o" type="submit">ثبت پیشنهاد</button></form></section>`;
  const paymentLabel = request.kind === 'owner-builder' ? 'پیشنهاد هزینه مالک به سازنده' : 'پیشنهاد هزینه سازنده به پیمانکار';
  return {n:4,h:`${pageTop('همکاری')}<p class="workspace-data-notice">نمونه محلی: درخواست‌ها و پیام‌ها فقط در همین مرورگر دیده می‌شوند و ارتباط واقعی برقرار نمی‌شود.</p><section class="c"><h3>${esc(other)}</h3><p>وضعیت: ${status}</p>${actions}${shareButton}</section>${shared}${chat.replace('هزینه پیشنهادی همکاری', paymentLabel)}${request.status === 'accepted' ? agreementSection(request) : ''}`};
};
let sharedProjectId = '';
function openSharedProject(id) { sharedProjectId = id; go('sharedproject'); if (location.hash === '#sharedproject') R(); }
P.sharedproject = () => {
  const request = requestFor(sharedProjectId);
  if (!request || request.to !== myPhone() || request.kind !== 'owner-builder' || !request.shared || request.status !== 'accepted') return {n:4,h:`${pageTop('پروژه')}<div class="c">پروژه در دسترس نیست.</div>`};
  const project = request.project, candidates = localContractors().filter(item => normalizeCity(item.city) === normalizeCity(project.city) && item.category === contractorCategory(project));
  return {n:4,h:`${pageTop('پیمانکاران پروژه')}<div class="c"><b>${esc(project.name)}</b><p>${esc(project.city)} · ${esc(project.type)}</p></div>${candidates.map(item=>`<div class="c"><b>${esc(item.name)}</b><p>${esc(item.city)}</p><button class="btn o" data-phone="${esc(item.phone)}" onclick="requestCollaboration(this.dataset.phone,'${esc(request.id)}')">درخواست همکاری</button></div>`).join('') || '<div class="c">پیمانکار ثبت‌شده‌ای برای این شهر و نوع پروژه در این مرورگر پیدا نشد.</div>'}`};
};

projectBuilders = project => {
  const candidates = localBuilders().filter(item => normalizeCity(item.city) === normalizeCity(project.city));
  return `<div class="c"><b>سازندگان شهر ${esc(project.city)}</b><p class="mu">درخواست‌ها در این نسخه فقط در همین مرورگر آزمایش می‌شوند.</p></div>${candidates.map(item=>`<div class="c"><b>${esc(item.name)}</b><p>${esc(item.city)}</p><button class="btn o" data-phone="${esc(item.phone)}" onclick="requestCollaboration(this.dataset.phone,'${esc(project.id)}')">درخواست همکاری</button></div>`).join('') || '<div class="c">سازنده ثبت‌شده‌ای برای این شهر در این مرورگر پیدا نشد.</div>'}`;
};

projectContractors = project => {
  const candidates = localContractors().filter(item => normalizeCity(item.city) === normalizeCity(project.city) && item.category === contractorCategory(project));
  return `<div class="c"><b>پیمانکاران شهر ${esc(project.city)}</b><p class="mu">درخواست همکاری برای پروژه‌ای که مالک آن را با شما به اشتراک گذاشته است، از بخش اعلان‌ها در دسترس است.</p></div>${candidates.map(item=>`<div class="c"><b>${esc(item.name)}</b><p>${esc(item.city)}</p></div>`).join('') || '<div class="c">پیمانکار ثبت‌شده‌ای برای این شهر و نوع پروژه در این مرورگر پیدا نشد.</div>'}`;
};

P.support = () => ({n:4,h:`${pageTop('پشتیبانی')}<section class="c"><h2>چطور می‌توانیم کمکتان کنیم؟</h2><label for="support-search">جست‌وجو در سؤال‌های متداول</label><input class="in" id="support-search" type="search" placeholder="سؤال خود را بنویسید" oninput="filterSupportQuestions(this.value)"><div id="support-questions">${supportQuestions('')}</div><button class="btn o" onclick="go('faq')">مشاهده همه سؤال‌ها</button></section><section class="c"><h2>درخواست پشتیبانی</h2><p>ثبت و پیگیری درخواست پس از راه‌اندازی پشتیبانی فعال می‌شود.</p><button class="btn" disabled>ارسال درخواست پشتیبانی</button></section>`});
function supportQuestions(query) {
  const text = query.trim();
  return FAQ.filter(item=>!text || item[0].includes(text) || item[1].includes(text)).slice(0,4).map(item=>`<details><summary>${esc(item[0])}</summary><p>${esc(item[1])}</p></details>`).join('') || '<p>سؤالی با این عبارت پیدا نشد.</p>';
}
function filterSupportQuestions(query) { $('#support-questions').innerHTML = supportQuestions(query); }

const pricesBeforeFilterLabel = P.prices;
P.prices = (...args) => {
  const page = pricesBeforeFilterLabel(...args), template = document.createElement('template');
  template.innerHTML = page.h;
  const summary = template.content.querySelector('.material-filters summary');
  if (summary) {
    const label = summary.querySelector('span:last-child');
    if (label) label.textContent = 'فیلترها';
    const count = Number(S.cat !== 'همه') + Number(S.materialFilterMin != null) + Number(S.materialFilterMax != null);
    if (count) summary.insertAdjacentHTML('beforeend', `<span class="collab-count" aria-label="${fa(count)} فیلتر فعال">${fa(count)}</span>`);
  }
  page.h = template.innerHTML;
  return page;
};

const notificationReminderPage = P.notif;
P.notif = () => {
  const reminderPage = notificationReminderPage(), data = collaborationData(), phone = myPhone();
  const alerts = data.alerts.filter(item => item.phone === phone && (item.kind === 'requests' || item.kind === 'messages')).reverse();
  const tabs = [['messages','پیام‌ها'],['reminders','یادآوری پروژه']].map(([key,title])=>`<button type="button" class="${notificationTab===key?'on':''}" onclick="setNotificationTab('${key}')">${title}</button>`).join('');
  const items = alerts.map(item=>`<button class="c collab-alert" onclick="readCollaborationAlert('${esc(item.id)}')">${item.read?'':'<span class="collab-dot" aria-label="خوانده‌نشده"></span>'}${esc(item.text)} <span>←</span></button>`).join('');
  const reminderTemplate = document.createElement('template');
  reminderTemplate.innerHTML = reminderPage.h;
  const reminderContent = notificationTab === 'reminders' ? Array.from(reminderTemplate.content.querySelectorAll('.reminder-card, .reminder-list')).map(item => item.outerHTML).join('') : '';
  return {n:4,h:`${pageTop('اعلان‌ها')}<div class="collab-tabs">${tabs}</div>${notificationTab === 'reminders' ? reminderContent : items || '<p class="c">هنوز پیامی دریافت نکرده‌اید.</p>'}`};
};
function setNotificationTab(tab) { notificationTab = tab; R(1); }
function readCollaborationAlert(id) {
  const data = collaborationData(), alert = data.alerts.find(item => item.id === id && item.phone === myPhone());
  if (!alert) return;
  alert.read = true;
  if (saveCollaboration(data)) openCollaboration(alert.requestId);
}
const renderBeforeCollaborationBadges = R;
R = function (...args) {
  renderBeforeCollaborationBadges(...args);
  const count = collaborationData().alerts.filter(item => item.phone === myPhone() && !item.read).length;
  if (!count) return;
  document.querySelectorAll("#sidebar a[onclick=\"go('notif')\"], #menu-panel button[onclick=\"menuNavigate('notif')\"], #pg[data-page='profile'] a[onclick=\"go('notif')\"]").forEach(element => {
    const badge = document.createElement('span'); badge.className = 'collab-count'; badge.textContent = fa(count); badge.setAttribute('aria-label', `${fa(count)} اعلان خوانده‌نشده`); element.append(badge);
  });
};

for (const [route, label] of Object.entries({projects:'پروژه‌های من',builders:'سازندگان',support:'پشتیبانی',notif:'اعلان‌ها'})) {
  const renderPage = P[route];
  P[route] = (...args) => {
    const page = renderPage(...args);
    const template = document.createElement('template');
    template.innerHTML = page.h;
    const title = Array.from(template.content.querySelectorAll('h1,h2')).find(element => element.textContent.trim() === label);
    if (title && !title.closest('.fresh-inner-header')) {
      const header = document.createElement('header');
      header.className = 'fresh-inner-header';
      const heading = document.createElement('h1');
      heading.className = 'workspace-page-title';
      heading.textContent = label;
      header.append(heading);
      title.replaceWith(header);
    }
    page.h = template.innerHTML;
    return page;
  };
}
