
/* دسترسی: کلید Esc پنجرهٔ پیش‌نمایش را می‌بندد */
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  var m = document.getElementById('pvModal');
  if (m && !m.hidden) { var x = document.getElementById('pvClose'); if (x) x.click(); }
});
