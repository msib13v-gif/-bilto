const pricesBeforeFilters = P.prices;

function materialFilterNumber(value) {
  const normalized = String(value).trim().replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)).replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit)).replace(/[,،٬\s]/g, '');
  if (!normalized) return null;
  if (!/^\d+$/.test(normalized)) return NaN;
  const amount = Number(normalized);
  return Number.isSafeInteger(amount) ? amount : NaN;
}

function filteredMaterialList() {
  const minimum = S.materialFilterMin ?? null;
  const maximum = S.materialFilterMax ?? null;
  const query = (S.q || '').trim();
  const results = M.filter(material => {
    if (S.cat !== 'همه' && material[3] !== S.cat) return false;
    if (query && !material[0].includes(query) && !material[3].includes(query)) return false;
    const price = Number(material[2]);
    if ((minimum !== null || maximum !== null) && (!Number.isFinite(price) || price <= 0)) return false;
    return (minimum === null || price >= minimum) && (maximum === null || price <= maximum);
  });
  return results.map(material => `<div class="c it"><div class="th ${esc(material[4])}"></div><div class="g"><b>${esc(material[0])}</b><div class="mu">${esc(material[3])} · ${esc(materialInfo(material).definition)}</div><div class="pr">${material[2] ? `${fa(material[2])} تومان / ${esc(material[1])} (نمایشی)` : 'قیمت و مشخصات ثبت نشده'}</div></div></div>`).join('') || '<p class="ctr mu">موردی با این فیلترها پیدا نشد.</p>';
}

function filterMaterialSearch(value) {
  S.q = value;
  $('#lst').innerHTML = filteredMaterialList();
}

function applyMaterialPriceFilter(event) {
  event.preventDefault();
  const minimum = materialFilterNumber($('#material-price-min').value);
  const maximum = materialFilterNumber($('#material-price-max').value);
  if (Number.isNaN(minimum) || Number.isNaN(maximum)) return toast('قیمت را به عدد وارد کنید');
  if (minimum !== null && maximum !== null && minimum > maximum) return toast('حداقل قیمت نمی‌تواند بیشتر از حداکثر باشد');
  const category = $('#material-filter-category').value;
  if (!CATS.includes(category)) return toast('دسته مصالح معتبر انتخاب کنید');
  S.cat = category;
  S.materialFilterMin = minimum;
  S.materialFilterMax = maximum;
  R(1);
}

function clearMaterialPriceFilter() {
  S.cat = 'همه';
  S.materialFilterMin = null;
  S.materialFilterMax = null;
  R(1);
}

P.prices = () => {
  const page = pricesBeforeFilters();
  const minimum = S.materialFilterMin ?? '';
  const maximum = S.materialFilterMax ?? '';
  const categories = CATS.map(category => `<option value="${esc(category)}" ${category === S.cat ? 'selected' : ''}>${category === 'همه' ? 'همه دسته‌ها' : esc(category)}</option>`).join('');
  const form = `<details class="c material-filters" ${(minimum !== '' || maximum !== '' || S.cat !== 'همه') ? 'open' : ''}><summary><span class="material-filter-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M4 5h16l-6.5 7.4v5.2l-3 1.6v-6.8L4 5Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>فیلتر مصالح</span></summary><form onsubmit="applyMaterialPriceFilter(event)"><label class="material-filter-category" for="material-filter-category">دسته مصالح<select id="material-filter-category">${categories}</select></label><div class="material-filter-fields"><label for="material-price-min">از قیمت (تومان)<input id="material-price-min" type="text" inputmode="numeric" placeholder="مثلاً ۲۰٬۰۰۰" value="${esc(minimum)}"></label><label for="material-price-max">تا قیمت (تومان)<input id="material-price-max" type="text" inputmode="numeric" placeholder="بدون محدودیت" value="${esc(maximum)}"></label></div><div class="material-filter-actions"><button class="primary-small" type="submit">اعمال فیلتر</button><button class="secondary-small" type="button" onclick="clearMaterialPriceFilter()">پاک کردن فیلتر</button></div></form></details>`;
  page.h = page.h.replace('oninput="sq(this.value)"', 'oninput="filterMaterialSearch(this.value)"');
  page.h = page.h.replace('<div id="lst">', form + '<div id="lst">');
  const listStart = page.h.indexOf('<div id="lst">');
  if (listStart !== -1) page.h = page.h.slice(0, listStart) + '<div id="lst">' + filteredMaterialList() + '</div>';
  return page;
};
