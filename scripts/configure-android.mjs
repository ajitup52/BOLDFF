import fs from 'fs';
import path from 'path';

const androidDir = path.resolve('android');
const appDir = path.join(androidDir, 'app');
const resDir = path.join(appDir, 'src', 'main', 'res');

if (!fs.existsSync(appDir)) {
  console.error('android/app directory not found. Run `npx cap add android` first.');
  process.exit(1);
}

// 1. Update app/build.gradle versionCode & versionName + optional release signing config
const buildGradlePath = path.join(appDir, 'build.gradle');
let gradle = fs.readFileSync(buildGradlePath, 'utf8');

gradle = gradle.replace(/versionCode\s+\d+/, 'versionCode 1');
gradle = gradle.replace(/versionName\s+"[^"]+"/, 'versionName "1.0.0"');

if (!gradle.includes('COINCASH_RELEASE_SIGNING')) {
  const signingBlock = `
    // COINCASH_RELEASE_SIGNING
    signingConfigs {
        release {
            if (System.getenv("KEYSTORE_FILE") != null && file(System.getenv("KEYSTORE_FILE")).exists()) {
                storeFile file(System.getenv("KEYSTORE_FILE"))
                storePassword System.getenv("KEYSTORE_PASSWORD")
                keyAlias System.getenv("KEY_ALIAS")
                keyPassword System.getenv("KEY_PASSWORD")
            }
        }
    }
`;
  gradle = gradle.replace('buildTypes {', `${signingBlock}\n    buildTypes {`);
  gradle = gradle.replace(
    /release\s*\{/,
    `release {\n            if (System.getenv("KEYSTORE_FILE") != null && file(System.getenv("KEYSTORE_FILE")).exists()) {\n                signingConfig signingConfigs.release\n            }`,
  );
}

fs.writeFileSync(buildGradlePath, gradle, 'utf8');

// 2. Write custom Gold Coin vector foreground icon + deep purple adaptive icon XMLs
const drawableDir = path.join(resDir, 'drawable');
const valuesDir = path.join(resDir, 'values');
const anydpiDir = path.join(resDir, 'mipmap-anydpi-v26');
fs.mkdirSync(drawableDir, { recursive: true });
fs.mkdirSync(valuesDir, { recursive: true });
fs.mkdirSync(anydpiDir, { recursive: true });

const iconForegroundXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#F59E0B"
        android:pathData="M54,22a32,32 0,1 1,0 64a32,32 0,1 1,0 -64z" />
    <path
        android:fillColor="#FDE047"
        android:pathData="M54,28a26,26 0,1 1,0 52a26,26 0,1 1,0 -52z" />
    <path
        android:fillColor="#92400E"
        android:pathData="M54,36L59,46L70,47.5L62,55L64,66L54,60.5L44,66L46,55L38,47.5L49,46Z" />
</vector>
`;

const iconBackgroundXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#3B0764</color>
</resources>
`;

const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

fs.writeFileSync(path.join(drawableDir, 'ic_launcher_foreground.xml'), iconForegroundXml, 'utf8');
fs.writeFileSync(path.join(valuesDir, 'ic_launcher_background.xml'), iconBackgroundXml, 'utf8');
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), adaptiveIconXml, 'utf8');
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), adaptiveIconXml, 'utf8');

console.log('Configured Android project for Coin Cash v1.0.0 (com.coincash.rewards)');
