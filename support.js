function supportView() {
  let supLink = null
  try {
    const supUrl = new URL(data.donate||'https://daramet.com/Random_bs')
    if (supUrl.protocol === 'https:' && !supUrl.username && !supUrl.password) supLink = supUrl
  } catch {}
  const supF = data.fund || {}
  const supNum = n => Number.isSafeInteger(n) && n >= 0
  const supGoal = supNum(supF.goal) && supF.goal > 0 && supNum(supF.raised)
  const supPercent = supGoal ? Math.min(100, Math.floor(100 * supF.raised / supF.goal)) : 0
  const supArt = ['01100110','12211221','13222221','12222221','01222210','00122100','00011000'].map(row=>row.split('').map(n=>'<i class="supP'+n+'"></i>').join('')).join('')
  return `<div class="supWrap">
    <section class="supBanner">
      <div class="supArt" aria-hidden="true">${supArt}</div>
      <h2>حمایت از براولینو</h2>
      <p>اگه با براولینو هم‌تیمی پیدا کردی یا توی انتخاب براولر کمک گرفتی، می‌تونی توی ساخت نسخه بعدی هم شریک باشی.</p>
    </section>
    <section class="supBox">
      ${supGoal?`<div class="supLine"><b>هدف حمایت</b><strong>${fa(supPercent)}٪</strong></div>
      <progress aria-label="پیشرفت حمایت مالی" max="${supF.goal}" value="${Math.min(supF.raised,supF.goal)}"></progress>
      <div class="supNumbers">${fa(supF.raised)} از ${fa(supF.goal)} تومان</div>
      <div class="supLine"><small>${supNum(supF.count)?fa(supF.count)+' حامی':''}</small><small>${typeof supF.updated==='string' && supF.updated?'تا '+esc(supF.updated.slice(0,30)):''}</small></div>`:''}
      <h3>حمایتت کجا خرج می‌شه؟</h3>
      <ul><li>نگهداری سرور و به‌روز نگه داشتن آمار بازی</li><li>تکمیل راهنمای مپ‌ها و ترکیب تیم</li><li>آزمایش برنامه روی گوشی‌های مختلف و رفع خطاها</li></ul>
      ${supLink?`<a class="supGive" href="${esc(supLink.href)}">حمایت مالی از براولینو ↗</a><small class="supHost">انتخاب مبلغ در <bdi dir="ltr">${esc(supLink.hostname)}</bdi></small>`:'<div class="supWait">لینک حمایت مالی هنوز فعال نشده.</div>'}
      <p class="supNote">حمایت کاملاً اختیاریه و امتیاز ویژه‌ای نداره. همه امکانات براولینو رایگانه.</p>
    </section>
    <section class="supBox">
      <h3>با نظرت هم می‌تونی کمک کنی</h3>
      <p>کدوم بخش رو بهتر کنیم؟ پیشنهادت رو مستقیم برای من بفرست.</p>
      <a class="supContact" href="https://t.me/arzyn09"><b>آرش زینلی</b><bdi dir="ltr">@arzyn09 ↗</bdi></a>
      <small>سازنده براولینو · نسخه ۱.۴.۱</small>
    </section>
    <footer>براولینو یک برنامه هواداری غیررسمی است و تأیید Supercell را ندارد. <a href="https://supercell.com/en/fan-content-policy/">سیاست محتوای هواداری Supercell ↗</a></footer>
  </div>`
}
