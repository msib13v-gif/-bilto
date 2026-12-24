P.landing=()=>({full:1,h:`
<div class="bl" dir="rtl">
  <header class="bl-header"><div class="bl-wrap bl-nav"><a class="bl-logo" onclick="go('landing')" aria-label="بیلتو"><img src="bilto-logo-transparent.svg" alt="لوگوی بیلتو"></a></div></header>
  <section class="bl-hero"><div class="bl-wrap bl-hero-grid"><div><h1>از زمین تا خانه،<br><span>با خیال راحت بساز!</span> 🏗️✨</h1><p class="bl-lead">برآورد هزینه، بررسی مصالح و آشنایی با پیمانکاران ساختمانی؛ همه‌چیز در یک پلتفرم برای مدیریت ساده‌تر پروژه.</p><form class="bl-form bl-signup" id="start" onsubmit="startLandingSignup(event)"><h2>شروع با بیلتو</h2><input id="landing-name" name="name" autocomplete="name" placeholder="نام و نام خانوادگی" aria-label="نام و نام خانوادگی" required><input id="landing-phone" name="phone" autocomplete="tel" inputmode="tel" placeholder="شماره موبایل" aria-label="شماره موبایل" required><button class="bl-button" type="submit">شروع</button></form><div class="bl-actions bl-portals"><a class="bl-button outline" onclick="go('login')">ورود به پنل مالکان</a><a class="bl-button outline" onclick="go('login')">ورود به پنل پیمانکاران</a></div></div><div class="bl-visual house-image" role="img" aria-label="ساختمان مسکونی مدرن"><div class="bl-float"><b>⌂ پروژه شما، قدم به قدم</b><small>از برنامه‌ریزی تا ساخت</small></div></div></div></section>
  <div class="bl-wrap bl-trust"><div class="bl-stats"><div class="bl-stat"><b>در حال توسعه</b><span>آمار پروژه‌های برآوردشده</span></div><div class="bl-stat"><b>به‌زودی</b><span>اتصال به قیمت روز مصالح</span></div><div class="bl-stat"><b>در انتظار داده</b><span>آمار رضایت کاربران</span></div></div></div>
  <section class="bl-section" id="features"><div class="bl-wrap"><div class="bl-heading"><h2>برای ساختن، تنها نیستید</h2></div><div class="bl-cards">
  <article class="bl-card"><div class="bl-card-icon">💰</div><h3>برآورد هوشمند هزینه</h3></article>
  <article class="bl-card"><div class="bl-card-icon">🧱</div><h3>قیمت و مقایسه مصالح</h3></article>
  <article class="bl-card"><div class="bl-card-icon">👷</div><h3>پیمانکاران ساختمانی</h3></article>
  </div></div></section>
  <footer class="bl-footer"><div class="bl-wrap"><span>از زمین تا خانه، قدم‌به‌قدم همراه شما</span></div></footer>
</div>`});
function startLandingSignup(event){
  event.preventDefault();
  const name=$('#landing-name').value.trim(),phone=$('#landing-phone').value.trim();
  const nameIsValid=validFullName(name),phoneIsValid=/^09\d{9}$/.test(normalizePhone(phone));
  if(!nameIsValid&&!phoneIsValid)return toast('نام و نام خانوادگی و شماره موبایل خود را کامل وارد کنید');
  if(!nameIsValid)return toast('نام و نام خانوادگی‌تون رو کامل وارد کنید');
  if(!phoneIsValid)return toast('شماره موبایل خود را به‌صورت کامل و ۱۱ رقمی وارد کنید');
  activatePhoneAccount(phone,name);S.signupEnteredName=name;go('otp');
}

const landingWithSignupForm = P.landing;
P.landing = () => {
  const page = landingWithSignupForm();
  page.h = page.h.replace(/<form class="bl-form bl-signup"[\s\S]*?<\/form>/, '<button class="bl-button bl-start-button" type="button" onclick="go(\'signup\')">شروع</button>')
    .replace(/<div class="bl-actions bl-portals">[\s\S]*?<\/div>/, '')
    .replace(/<p class="bl-lead">[\s\S]*?<\/p>/, '')
    .replace(' 🏗️✨', '')
    .replace('<div class="bl-float"><b>⌂ پروژه شما، قدم به قدم</b><small>از برنامه‌ریزی تا ساخت</small></div>', '');
  return page;
};
P.signup = () => {
  let form = landingWithSignupForm().h.match(/<form class="bl-form bl-signup"[\s\S]*?<\/form>/)[0]
    .replace('name="name"', `name="name" value="${esc(S.signupEditingPhone ? (S.signupEnteredName || fullName()) : '')}"`)
    .replace('id="landing-phone"', 'id="landing-phone" maxlength="11" oninput="checkSignupPhone(this)"')
    .replace('onsubmit="startLandingSignup(event)"', 'novalidate onsubmit="startLandingSignup(event)"');
  S.signupEditingPhone = false;
  return { full: 1, h: `<div class="bl bl-signup-page" dir="rtl"><div class="bl-wrap bl-signup-content"><h1 class="bl-signup-slogan">از زمین تا خانه،<br><span>با خیال راحت بساز!</span></h1>${form}</div></div>` };
};
function checkSignupPhone(input){
  input.value=input.value.replace(/[^0-9۰-۹٠-٩]/g,'').slice(0,11);
}
function validFullName(value){return value.trim().split(/\s+/).filter(part=>/[\p{L}]/u.test(part)).length>=2}
const otpWithEditLink = P.otp;
const signupSlogan = '<h1 class="bl-signup-slogan">از زمین تا خانه،<br><span>با خیال راحت بساز!</span></h1>';
function openLoginPortal(role){ S.loginPortal = role; go('login'); }
function submitPortalLogin(event){
  event.preventDefault();
  const name = $('#login-name').value.trim(), phone = $('#ph').value.trim();
  if (!validFullName(name)) return toast('نام و نام خانوادگی خود را کامل وارد کنید');
  if (!/^09\d{9}$/.test(normalizePhone(phone))) return toast('شماره موبایل معتبر را به‌صورت ۱۱ رقمی وارد کنید');
  activatePhoneAccount(phone,name);
  S.signupEnteredName = name;
  go('otp');
}
P.login = () => ({ full: 1, h: `<div class="bl bl-signup-page" dir="rtl"><div class="bl-wrap bl-signup-content">${signupSlogan}<div class="bl-actions bl-portals"><button type="button" class="bl-button outline" onclick="openLoginPortal('owner')">ورود به پنل مالکان</button><button type="button" class="bl-button outline" onclick="openLoginPortal('builder')">ورود به پنل سازندگان</button><button type="button" class="bl-button outline" onclick="openLoginPortal('contractor')">ورود به پنل پیمانکاران</button></div><form class="bl-form bl-signup" onsubmit="submitPortalLogin(event)"><h2>${S.loginPortal === 'contractor' ? 'ورود به پنل پیمانکاران' : S.loginPortal === 'builder' ? 'ورود به پنل سازندگان' : 'ورود به پنل مالکان'}</h2><input id="login-name" name="name" autocomplete="name" placeholder="نام و نام خانوادگی" aria-label="نام و نام خانوادگی" required><input id="ph" type="tel" inputmode="tel" autocomplete="tel" dir="rtl" placeholder="شماره موبایل" aria-label="شماره موبایل" required><button class="bl-button" type="submit">ورود</button><a class="login-signup-link" onclick="go('signup')">حساب کاربری نداری؟ ثبت‌نام کن</a></form></div></div>` });
P.otp = () => {
  const page = otpWithEditLink();
  page.h = page.h.replace("onclick=\"go('signup')\"", 'onclick="editSignupPhone()"').replace('<div class="ctr">', `<div class="ctr">${signupSlogan}`).replace('<p class="mu">ارسال مجدد کد (۰:۵۸)</p>', '<button type="button" class="otp-resend" disabled aria-live="polite">ارسال مجدد کد (۰:۵۸)</button>');
  setTimeout(() => {
    const button = document.querySelector('#pg[data-page="otp"] .otp-resend');
    if (!button) return;
    const end = Date.now() + 58000;
    const update = () => {
      if (!button.isConnected) return;
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      button.disabled = remaining > 0;
      button.textContent = remaining ? `ارسال مجدد کد (۰:${String(remaining).padStart(2, '0').replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit])})` : 'ارسال مجدد کد';
      if (remaining) setTimeout(update, 1000);
    };
    button.addEventListener('click', () => toast('ارسال پیامک در نسخه محلی فعال نیست'));
    update();
  }, 0);
  return page;
};
const onboardWithoutSlogan = P.onboard;
P.onboard = () => {
  const page = onboardWithoutSlogan();
  page.h = page.h.replace('<div class="ctr">', `<div class="ctr">${signupSlogan}`);
  return page;
};
function editSignupPhone(){
  S.signupEditingPhone = true;
  go('signup');
}
const profileWithoutLogoutDialog = P.profile;
P.profile = () => {
  const page = profileWithoutLogoutDialog();
  page.h = page.h.replace("onclick=\"S.in=0;go('landing')\"", 'onclick="showLogoutConfirmation()"');
  return page;
};
function showLogoutConfirmation(){
  let dialog = document.getElementById('logout-confirmation');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'logout-confirmation';
    dialog.className = 'logout-dialog';
    dialog.setAttribute('aria-labelledby', 'logout-question');
    dialog.innerHTML = '<h2 id="logout-question">مطمئنی که می‌خواهی خارج شوی؟</h2><div class="logout-actions"><button type="button" class="logout-cancel" onclick="document.getElementById(\'logout-confirmation\').close()" autofocus>نه</button><button type="button" class="logout-confirm" onclick="confirmLogout()">بله</button></div>';
    document.body.appendChild(dialog);
  }
  dialog.showModal();
}
function confirmLogout(){
  document.getElementById('logout-confirmation').close();
  S.in = 0;
  save();
  go('landing');
}
