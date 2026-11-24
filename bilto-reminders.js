const originalNotificationsPage = P.notif;
const reminderDigits = value => String(value).replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)).replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
const reminderFa = value => String(value).replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit]);
const reminderYear = 1405;

function reminderDate(year, month, day, hour, minute) {
  if (!validJalali(year, month, day)) return null;
  for (let date = new Date(Date.UTC(year + 621, 0, 1)); date.getUTCFullYear() <= year + 622; date.setUTCDate(date.getUTCDate() + 1)) {
    const parts = Object.fromEntries(jalaliFormatter.formatToParts(date).map(part => [part.type, part.value]));
    if (+parts.year === year && +parts.month === month && +parts.day === day) {
      const result = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), hour, minute);
      return result.getHours() === hour && result.getMinutes() === minute ? result : null;
    }
  }
  return null;
}

function addReminder(event) {
  event.preventDefault();
  const message = $('#reminder-message').value.trim();
  const day = Number(reminderDigits($('#reminder-day').value));
  const month = Number(reminderDigits($('#reminder-month').value));
  const year = reminderYear;
  const hour = Number(reminderDigits($('#reminder-hour').value));
  const minute = Number(reminderDigits($('#reminder-minute').value));
  if (!message) return toast('متن یادآوری را وارد کنید');
  if (!day || !month) return toast('روز و ماه یادآوری را وارد کنید');
  if ($('#reminder-hour').value === '' || $('#reminder-minute').value === '' || !Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) return toast('ساعت و دقیقه معتبر وارد کنید');
  const date = reminderDate(year, month, day, hour, minute);
  if (!date) return toast('تاریخ و ساعت معتبر وارد کنید');
  if (date.getTime() <= Date.now()) return toast('زمان یادآوری باید در آینده باشد');
  if (window.matchMedia('(max-width: 767px)').matches && 'Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
  S.reminders = Array.isArray(S.reminders) ? S.reminders : [];
  S.reminders.push({id: Date.now() + Math.random(), message, at: date.getTime(), delivered: false});
  save();
  toast('یادآوری ثبت شد');
  R(1);
}

function removeReminder(id) {
  S.reminders = (S.reminders || []).filter(reminder => reminder.id !== id);
  save();
  R(1);
}

function acknowledgeReminder(id) {
  const reminder = (S.reminders || []).find(item => item.id === id);
  if (reminder) reminder.delivered = true;
  const alert = document.getElementById('reminder-alert');
  if (alert) alert.remove();
  save();
  if (location.hash === '#notif') R(1);
  showDueReminder();
}

function showDueReminder() {
  if (!S.in || document.getElementById('reminder-alert')) return;
  const reminder = (S.reminders || []).find(item => !item.delivered && item.at <= Date.now());
  if (!reminder) return;
  const alert = document.createElement('div');
  alert.id = 'reminder-alert';
  alert.className = 'reminder-overlay';
  alert.setAttribute('role', 'alertdialog');
  alert.setAttribute('aria-modal', 'true');
  alert.setAttribute('aria-label', 'یادآوری شما');
  alert.innerHTML = `<div class="reminder-dialog"><div class="reminder-dialog-icon" aria-hidden="true">🔔</div><b>یادآوری شما</b><p>${esc(reminder.message)}</p><button type="button" class="btn" onclick="acknowledgeReminder(${Number(reminder.id)})">فهمیدم</button></div>`;
  document.body.appendChild(alert);
  if (window.matchMedia('(max-width: 767px)').matches && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification('یادآوری بیلتو', {body: reminder.message, tag: 'bilto-' + reminder.id}); } catch (error) {}
  }
}

function formatReminderInput(input, padMinute = false) {
  const digits = reminderDigits(input.value).replace(/[^0-9]/g, '').slice(0, 2);
  input.value = digits ? reminderFa(padMinute ? digits.padStart(2, '0') : String(Number(digits))) : '';
}

P.notif = () => {
  const page = originalNotificationsPage();
  const reminders = (S.reminders || []).slice().sort((first, second) => first.at - second.at);
  const items = reminders.map(reminder => {
    const date = new Date(reminder.at);
    const label = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {year:'numeric', month:'long', day:'numeric'}).format(date);
    const time = reminderFa(`${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`);
    return `<div class="reminder-item"><div><b>${esc(reminder.message)}</b><div class="mu">${label}، ساعت ${time} · ${reminder.delivered ? 'انجام‌شده' : 'در انتظار'}</div></div><button type="button" class="reminder-remove" onclick="removeReminder(${Number(reminder.id)})">حذف</button></div>`;
  }).join('');
  const content = `<section class="c reminder-card"><div class="reminder-heading"><span class="reminder-icon" aria-hidden="true">🔔</span><div><h3>یادآوری جدید</h3></div></div><form onsubmit="addReminder(event)"><label for="reminder-message">متن یادآوری</label><textarea id="reminder-message" maxlength="200" required placeholder="مثلاً بتن‌ریزی پروژه" rows="2"></textarea><label for="reminder-month">تاریخ یادآوری</label><div class="reminder-date-fields" dir="ltr"><span aria-label="سال ۱۴۰۵">۱۴۰۵</span><span>/</span><input id="reminder-month" type="text" inputmode="numeric" maxlength="2" placeholder="ماه" aria-label="ماه" onblur="formatReminderInput(this)" required><span>/</span><input id="reminder-day" type="text" inputmode="numeric" maxlength="2" placeholder="روز" aria-label="روز" onblur="formatReminderInput(this)" required></div><label>ساعت یادآوری</label><div class="reminder-time-fields" dir="ltr"><input id="reminder-hour" type="text" inputmode="numeric" maxlength="2" placeholder="ساعت" aria-label="ساعت" onblur="formatReminderInput(this)" required><span>:</span><input id="reminder-minute" type="text" inputmode="numeric" maxlength="2" placeholder="دقیقه" aria-label="دقیقه" onblur="formatReminderInput(this,true)" required></div><button class="btn" type="submit">ثبت یادآوری</button></form></section><section class="c reminder-list"><h3>یادآوری‌های من</h3>${items || '<p class="mu">هنوز یادآوری‌ای ثبت نکرده‌اید.</p>'}</section>`;
  page.h = page.h.replace(pageTop('اعلان‌ها'), pageTop('تنظیمات اعلان‌ها') + content);
  return page;
};

setTimeout(showDueReminder, 1000);
setInterval(showDueReminder, 15000);
