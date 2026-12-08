// امضای نسخهٔ release با کلید خودتان (برای گوگل پلی لازم است؛ APK با کلید دیباگ توسط Play Protect مشکوک شناخته می‌شود).
// اسرار لازم در GitHub: ANDROID_KEYSTORE_B64 (فایل .jks به‌صورت base64)، ANDROID_KS_PASS، ANDROID_KS_ALIAS، ANDROID_KEY_PASS.
// این اسکریپت بعد از «npx cap add android» و «apply-native.js» اجرا می‌شود؛ چند بار اجرا کردنش بی‌خطر است.
const fs = require('fs'), path = require('path');
const gradle = path.join(__dirname, 'android', 'app', 'build.gradle');
if (!fs.existsSync(gradle)) { console.log('build.gradle پیدا نشد؛ اول npx cap add android'); process.exit(1); }
let g = fs.readFileSync(gradle, 'utf8');
if (!g.includes('signingConfigs.release')) {
  g = g.replace(/\bandroid\s*\{/, m => m + `
    signingConfigs {
        release {
            storeFile file("release.jks")
            storePassword System.getenv("KS_PASS")
            keyAlias System.getenv("KS_ALIAS")
            keyPassword System.getenv("KEY_PASS")
        }
    }`);
  g = g.replace(/buildTypes\s*\{\s*release\s*\{/, m => m + '\n            signingConfig signingConfigs.release');
}
// نسخهٔ برنامه برای گوگل پلی: versionCode باید هر بار بالاتر برود
g = g.replace(/versionCode\s+\d+/, 'versionCode 60').replace(/versionName\s+"[^"]*"/, 'versionName "6.0.3"');
fs.writeFileSync(gradle, g);
console.log('امضای release و نسخه ۵.۰.۰ در build.gradle اعمال شد');
