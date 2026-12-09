#!/usr/bin/env bash
# Récupère aapt2, d8, apksigner, ecj et android.jar depuis npm (pas besoin du SDK Android).
set -euo pipefail
TC="${TOOLCHAIN:-/tmp/tc}"; W=$(mktemp -d); mkdir -p "$TC"
cd "$W"
for p in aaptjs3 @drxiaozhi/minapk; do d=dl_$(echo $p | tr '/@' '__'); mkdir -p $d; (cd $d && npm pack $p --silent >/dev/null && tar xzf *.tgz); done
cp dl_aaptjs3/package/bin/x64/linux/aapt2 "$TC/"
cp dl__drxiaozhi_minapk/package/tools/{android.jar,d8.jar,apksigner.jar} "$TC/"
cp dl__drxiaozhi_minapk/package/tools/ecj*.jar "$TC/ecj.jar"
chmod +x "$TC/aapt2"; "$TC/aapt2" version
