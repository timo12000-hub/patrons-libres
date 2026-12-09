#!/usr/bin/env bash
# Construit PatronsLibres.apk sans Gradle : aapt2 -> ecj -> d8 -> alignement -> apksigner
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; TC="${TOOLCHAIN:-/tmp/tc}"; OUT="$HERE/build"; AJ="$TC/android.jar"
VN="${VERSION_NAME:-1.0.0}"; VC="${VERSION_CODE:-1}"
rm -rf "$OUT" && mkdir -p "$OUT"/{classes,dex,assets}
cp -r "$HERE/../www" "$OUT/assets/www"
"$TC/aapt2" compile --dir "$HERE/res" -o "$OUT/res.zip"
"$TC/aapt2" link -o "$OUT/base.apk" -I "$AJ" --manifest "$HERE/AndroidManifest.xml" -A "$OUT/assets" \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$VC" --version-name "$VN" --java "$OUT/gen" "$OUT/res.zip"
find "$HERE/src" "$OUT/gen" -name '*.java' > "$OUT/sources.txt"
java -jar "$TC/ecj.jar" -8 -nowarn -encoding UTF-8 -cp "$AJ" -d "$OUT/classes" @"$OUT/sources.txt"
(cd "$OUT/classes" && jar cf ../classes.jar .)
java -cp "$TC/d8.jar" com.android.tools.r8.D8 --release --min-api 24 --lib "$AJ" --output "$OUT/dex" "$OUT/classes.jar"
python3 "$HERE/zipalign.py" "$OUT/base.apk" "$OUT/dex/classes.dex" "$OUT/aligned.apk"
KS="$HERE/release.keystore"
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass patrons123 -keypass patrons123 -alias patrons -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Patrons libres" >/dev/null 2>&1
java -jar "$TC/apksigner.jar" sign --ks "$KS" --ks-pass pass:patrons123 --ks-key-alias patrons --out "$HERE/../PatronsLibres-$VN.apk" "$OUT/aligned.apk"
java -jar "$TC/apksigner.jar" verify --print-certs "$HERE/../PatronsLibres-$VN.apk" | head -2
