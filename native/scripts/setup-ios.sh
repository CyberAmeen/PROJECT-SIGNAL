#!/usr/bin/env bash
# PROJECT SIGNAL — generate the iOS project from scratch (macOS + Xcode 26), then add our native code and the widget.
# The Xcode project is never committed: Capacitor creates it fresh each build, and this script customises it.
# Env: BUNDLE_ID (default io.github.cyberameen.projectsignal), TEAM_ID (optional), APP_VERSION, BUILD_NUMBER.
set -euo pipefail
cd "$(dirname "$0")/.."
BUNDLE_ID="${BUNDLE_ID:-io.github.cyberameen.projectsignal}"
APP_GROUP="group.${BUNDLE_ID}"
export BUNDLE_ID APP_GROUP TEAM_ID="${TEAM_ID:-}" APP_VERSION="${APP_VERSION:-1.0.0}" BUILD_NUMBER="${BUILD_NUMBER:-1}"
[ -f www/index.html ] || { echo "Run native/scripts/build-web.mjs first"; exit 1; }

rm -rf ios
npx cap add ios           # Capacitor 8: Swift Package Manager project
npx cap sync ios
APP=ios/App/App
PB=/usr/libexec/PlistBuddy

# ---- native sources
cp ios-src/App/MainViewController.swift ios-src/App/SignalNativePlugin.swift ios-src/App/PSExtras.swift ios-src/Shared/GoldActivity.swift "$APP/"
if grep -q "didRegisterForRemoteNotificationsWithDeviceToken" "$APP/AppDelegate.swift"; then
  echo "template AppDelegate already forwards push tokens"
else
  cp ios-src/App/AppDelegatePush.swift "$APP/"
fi
# notification taps on a cold start: the delegate must be set before launch finishes
grep -q "import UserNotifications" "$APP/AppDelegate.swift" || sed -i '' 's/^import UIKit$/import UIKit\
import UserNotifications/' "$APP/AppDelegate.swift"
perl -0pi -e 's/(didFinishLaunchingWithOptions[^{]*\{)/$1\n        UNUserNotificationCenter.current().delegate = PSNotify.shared/' "$APP/AppDelegate.swift"
grep -q "PSNotify.shared" "$APP/AppDelegate.swift" || echo "warning: could not set the notification delegate in AppDelegate (plugin load sets it instead)"

# ---- Spotlight results arrive as an NSUserActivity: hand ours to PSSpotlight before Capacitor's own handling.
echo "template: $(ls "$APP" | tr '\n' ' ')"
grep -n "continue userActivity\|willConnectTo\|func scene" "$APP"/*.swift || true
perl -0pi -e 's/(continue userActivity: NSUserActivity, restorationHandler: \@escaping \(\[UIUserActivityRestoring\]\?\) -> Void\) -> Bool \{)/$1\n        if PSSpotlight.handle(userActivity) { return true }/' "$APP/AppDelegate.swift"
grep -q "PSSpotlight.handle" "$APP/AppDelegate.swift" && echo "Spotlight: AppDelegate patched" || echo "Spotlight: AppDelegate has no continue-activity method"
if [ -f "$APP/SceneDelegate.swift" ]; then
  if grep -q "func scene(_ scene: UIScene, continue userActivity: NSUserActivity)" "$APP/SceneDelegate.swift"; then
    perl -0pi -e 's/(func scene\(_ scene: UIScene, continue userActivity: NSUserActivity\)[^{]*\{)/$1\n        if PSSpotlight.handle(userActivity) { return }/' "$APP/SceneDelegate.swift"
  else
    cp ios-src/App/SceneDelegateSpotlight.swift "$APP/"
  fi
  # cold launch from a Spotlight result
  perl -0pi -e 's/(willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions\)[^{]*\{)/$1\n        connectionOptions.userActivities.forEach { _ = PSSpotlight.handle(\$0) }/' "$APP/SceneDelegate.swift"
  grep -c "PSSpotlight.handle" "$APP/SceneDelegate.swift" | sed 's/^/Spotlight: SceneDelegate hooks: /'
fi

# ---- root view controller → MainViewController (registers SignalNative)
perl -pi -e 's/customClass="CAPBridgeViewController" customModule="Capacitor"/customClass="MainViewController" customModule="App" customModuleProvider="target"/' "$APP/Base.lproj/Main.storyboard"
grep -q 'customClass="MainViewController"' "$APP/Base.lproj/Main.storyboard" || { echo "Main.storyboard: bridge view controller not found"; exit 1; }

# ---- launch screen, icon, launch emblem
cp ios-src/App/LaunchScreen.storyboard "$APP/Base.lproj/LaunchScreen.storyboard"
rm -rf "$APP/Assets.xcassets/AppIcon.appiconset"
cp -R ios-src/Assets/AppIcon.appiconset ios-src/Assets/LaunchEmblem.imageset "$APP/Assets.xcassets/"

# ---- entitlements (push + App Group shared with the widget)
sed "s/__APP_GROUP__/${APP_GROUP}/" ios-src/App/App.entitlements > "$APP/App.entitlements"
# ---- privacy manifest (required-reason APIs: UserDefaults, App Group UserDefaults)
cp ios-src/App/PrivacyInfo.xcprivacy "$APP/PrivacyInfo.xcprivacy"

# ---- Info.plist
P="$APP/Info.plist"
set_kv() { $PB -c "Delete :$1" "$P" 2>/dev/null || true; $PB -c "Add :$1 $2 $3" "$P"; }
set_kv CFBundleDisplayName string "Project Signal"
set_kv PSAppGroup string "$APP_GROUP"
set_kv ITSAppUsesNonExemptEncryption bool false
set_kv UIFileSharingEnabled bool true
set_kv LSSupportsOpeningDocumentsInPlace bool true
set_kv UIUserInterfaceStyle string Dark
set_kv UIStatusBarStyle string UIStatusBarStyleLightContent
set_kv NSSupportsLiveActivities bool true
# The Sky Tonight: asked only after the user taps "Use my location"; a city can be chosen instead.
$PB -c "Delete :NSLocationWhenInUseUsageDescription" "$P" 2>/dev/null || true
$PB -c "Add :NSLocationWhenInUseUsageDescription string Project Signal uses your approximate location to show which planets and satellites are above you tonight. It is used on your device only and is never sent to us." "$P"
$PB -c "Delete :CFBundleURLTypes" "$P" 2>/dev/null || true
$PB -c "Add :CFBundleURLTypes array" -c "Add :CFBundleURLTypes:0 dict" -c "Add :CFBundleURLTypes:0:CFBundleURLName string ${BUNDLE_ID}" \
    -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes array" -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes:0 string projectsignal" "$P"
$PB -c "Delete :UISupportedInterfaceOrientations" "$P" 2>/dev/null || true
# Portrait, plus landscape for large screens (iPhone Duo open). MainViewController narrows this to portrait at phone size.
$PB -c "Add :UISupportedInterfaceOrientations array" -c "Add :UISupportedInterfaceOrientations:0 string UIInterfaceOrientationPortrait" \
    -c "Add :UISupportedInterfaceOrientations:1 string UIInterfaceOrientationLandscapeLeft" -c "Add :UISupportedInterfaceOrientations:2 string UIInterfaceOrientationLandscapeRight" "$P"

# ---- the widget extension
W=ios/App/SignalWidgets; mkdir -p "$W"
cp ios-src/SignalWidgets/SignalWidgets.swift ios-src/Shared/GoldActivity.swift "$W/"
sed "s/__APP_GROUP__/${APP_GROUP}/" ios-src/SignalWidgets/Info.plist > "$W/Info.plist"
sed "s/__APP_GROUP__/${APP_GROUP}/" ios-src/SignalWidgets/SignalWidgets.entitlements > "$W/SignalWidgets.entitlements"
cp build/widget/decrypt-widget.json build/widget/onthisday.json "$W/"
cp ios-src/SignalWidgets/PrivacyInfo.xcprivacy "$W/PrivacyInfo.xcprivacy"

# ---- project wiring: new files, widget target, signing, versions
gem list -i xcodeproj >/dev/null 2>&1 || gem install xcodeproj --no-document
ruby scripts/patch-ios.rb
echo "iOS project ready: ${BUNDLE_ID} ${APP_VERSION} (${BUILD_NUMBER})"
