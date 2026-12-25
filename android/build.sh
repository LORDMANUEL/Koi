#!/usr/bin/env bash
# Manual Android build. No signing key is ever generated.
set -euo pipefail
cd "$(dirname "$0")"
mode="${1:-}"
if [[ "$mode" != "--unsigned" && "$mode" != "--sign" ]]; then
  echo 'Usage: bash build.sh --unsigned OR bash build.sh --sign (explicit KIN_KEYSTORE, KIN_KEY_ALIAS, KIN_STORE_PASS, KIN_KEY_PASS required)' >&2
  exit 2
fi
if [[ "$mode" == "--sign" ]]; then
  : "${KIN_KEYSTORE:?Explicit existing key required}" "${KIN_KEY_ALIAS:?Explicit alias required}" "${KIN_STORE_PASS:?Explicit password required}" "${KIN_KEY_PASS:?Explicit key password required}"
  [[ -f "$KIN_KEYSTORE" ]] || { echo 'Existing signing key not found' >&2; exit 2; }
fi
SDK_PLATFORM="${SDK_PLATFORM:-$PWD/tools/android-35/android.jar}"
BUILD_TOOLS="${BUILD_TOOLS:-$PWD/tools/android-15}"
ECJ_JAR="${ECJ_JAR:-$PWD/tools/ecj.jar}"
mkdir -p out/{classes,dex}
"$BUILD_TOOLS/aapt2" compile --dir res -o out/res.zip
"$BUILD_TOOLS/aapt2" link -o out/base.apk -I "$SDK_PLATFORM" --manifest AndroidManifest.xml -A assets out/res.zip
java -jar "$ECJ_JAR" -source 8 -target 8 -bootclasspath "$SDK_PLATFORM:$BUILD_TOOLS/core-lambda-stubs.jar" -encoding UTF-8 -d out/classes $(find src -name '*.java' -type f)
"$BUILD_TOOLS/d8" --min-api 23 --lib "$SDK_PLATFORM" --output out/dex $(find out/classes -name '*.class' -type f)
cp out/base.apk out/unsigned.apk
(cd out/dex && zip -q ../unsigned.apk classes.dex)
"$BUILD_TOOLS/zipalign" -f -p 4 out/unsigned.apk out/KIN-Next-V6.3-UNSIGNED.apk
"$BUILD_TOOLS/zipalign" -c -v 4 out/KIN-Next-V6.3-UNSIGNED.apk | tail -1
"$BUILD_TOOLS/aapt2" dump badging out/KIN-Next-V6.3-UNSIGNED.apk
sha256sum out/KIN-Next-V6.3-UNSIGNED.apk
if [[ "$mode" == "--sign" ]]; then
  "$BUILD_TOOLS/apksigner" sign --ks "$KIN_KEYSTORE" --ks-key-alias "$KIN_KEY_ALIAS" --ks-pass env:KIN_STORE_PASS --key-pass env:KIN_KEY_PASS --out out/KIN-Next-V6.3.apk out/KIN-Next-V6.3-UNSIGNED.apk
  "$BUILD_TOOLS/apksigner" verify --verbose --print-certs out/KIN-Next-V6.3.apk
  sha256sum out/KIN-Next-V6.3.apk
fi
