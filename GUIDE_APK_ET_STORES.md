# Guide de génération et de distribution — ARLYSON VOICE AI

Votre projet **ARLYSON VOICE AI** est maintenant configuré pour :
- **PWA installable** (Android Chrome, iPhone/iPad Safari, Windows, Mac) — déjà prête.
- **Android APK natif** (`android/` + Capacitor 7 + workflow GitHub Actions).
- **iOS / Apple App Store** (`ios/` + Capacitor 7 Xcode project + icône `1024×1024`).

---

## 1. Méthode la plus simple : générer l'APK automatiquement avec GitHub Actions (sans Android Studio)

1. Exportez ce projet vers votre compte **GitHub** (bouton GitHub dans AI Studio).
2. Sur votre dépôt GitHub, allez dans **Settings → Secrets and variables → Actions → Variables** et ajoutez :
   - Nom : `VITE_API_BASE_URL`
   - Valeur : l'URL HTTPS publique de votre application déployée (sans `/` à la fin), par exemple `https://votre-app.run.app`.
   > Important : la clé API reste toujours uniquement sur votre serveur. Elle n'est jamais intégrée dans le fichier APK.
3. Ouvrez l'onglet **Actions** sur GitHub.
4. Sélectionnez **Compiler Android APK - ARLYSON VOICE AI**, puis cliquez sur **Run workflow**.
5. Après ~3 minutes, ouvrez l'exécution terminée et téléchargez l'artefact **`arlyson-voice-ai-android-apk`** (contenant `app-debug.apk` et `arlyson-voice-ai.apk.sha256`).

---

## 2. Méthode locale (avec Android Studio)

Prérequis : **Node.js 22+**, **Java 21**, **Android Studio**.

```bash
export VITE_API_BASE_URL="https://votre-app.run.app"
bash scripts/build-apk.sh
```

Le fichier généré se trouve dans :
`android/app/build/outputs/apk/debug/app-debug.apk`

Pour une version signée destinée au **Google Play Store** (`.aab`) :
1. Lancez `npm run mobile:android`.
2. Dans Android Studio : **Build → Generate Signed Bundle / APK → Android App Bundle**.

---

## 3. Activer le bouton « Télécharger le fichier APK » sur votre site

1. Hébergez votre fichier `.apk` en HTTPS (ex. GitHub Releases).
2. Ajoutez ces variables d'environnement dans votre hébergement serveur :
   - `ANDROID_APK_URL=https://github.com/<utilisateur>/<depot>/releases/latest/download/app-debug.apk`
   - `ANDROID_APK_SHA256=<empreinte_64_caracteres_du_fichier_sha256>`
   - `APP_LATEST_VERSION=1.0.0` (augmentez ce numéro à chaque mise à jour pour notifier les utilisateurs)
3. Dès que `ANDROID_APK_URL` est défini en HTTPS, le bouton **« Télécharger le fichier APK »** et l'empreinte SHA-256 s'affichent automatiquement sur la page **Télécharger**.

---

## 4. Préparation iPhone / Apple App Store

Le projet Xcode complet est déjà présent dans `ios/` avec l'icône **1024×1024** (`AppIcon-512@2x.png`).

Sur un Mac équipé de Xcode (et d'un compte Apple Developer) :
```bash
export VITE_API_BASE_URL="https://votre-app.run.app"
npm run mobile:ios
```
Puis dans Xcode : choisissez votre Team Apple Developer, vérifiez l'identifiant `com.arlyson.voiceai`, et cliquez sur **Product → Archive** pour publier sur TestFlight ou l'App Store.

---

## 5. Mises à jour automatiques

- **Utilisateurs PWA (Android / iOS / PC / Mac)** : une bannière **« Nouvelle version disponible — Mettre à jour maintenant »** s'affiche automatiquement dès qu'une nouvelle version est déployée.
- **Utilisateurs APK** : lorsque vous augmentez `APP_LATEST_VERSION` sur le serveur, une bannière les invite à ouvrir la page **Télécharger** pour récupérer la dernière version vérifiée.
