#!/usr/bin/env bash
set -euo pipefail

# Script de compilation locale d'ARLYSON VOICE AI pour Android (.apk)
# Prérequis : Node.js 20+, Java 21, Android Studio / Android SDK

echo "==> 1. Compilation de l'interface web..."
npm run build

echo "==> 2. Synchronisation du projet Android Capacitor..."
if [ ! -d "android" ]; then
  npx cap add android
fi
npx cap sync android

echo "==> 3. Génération du fichier APK..."
cd android
chmod +x gradlew
./gradlew assembleDebug

APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
echo "==> APK généré : android/$APK_PATH"
if command -v sha256sum >/dev/null 2>&1; then
  echo "==> Empreinte SHA-256 :"
  sha256sum "$APK_PATH"
fi
