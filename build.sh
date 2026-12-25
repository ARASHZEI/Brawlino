#!/bin/bash
set -eu
cd "$(dirname "$0")"
version=$(python3 -c 'import xml.etree.ElementTree as ET; print(ET.parse("AndroidManifest.xml").getroot().get("{http://schemas.android.com/apk/res/android}versionName"))')
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK root}"
mode=${1:-debug}
case "$mode" in
 debug|unsigned) ;;
 update) : "${BRAWLINO_KEYSTORE:?Set BRAWLINO_KEYSTORE to the original private test.jks}"
         test -f "$BRAWLINO_KEYSTORE" || exit 1 ;;
 *) echo "Use debug, unsigned or update" >&2; exit 2 ;;
esac
python3 pack.py
S=$ANDROID_HOME
B=$S/build-tools/35.0.0
J=$S/platforms/android-35/android.jar
rm -rf out/classes
mkdir -p out/classes
rm -f out/raw.apk out/aligned.apk out/classes*.dex
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -classpath "$J" -d out/classes Main.java Tools.java
"$B/d8" --min-api 26 --lib "$J" --output out out/classes/ir/arzyndev/teamyar/*.class
"$B/aapt" package -f -M AndroidManifest.xml -I "$J" -S res -A assets -F out/raw.apk
(cd out && zip -q raw.apk classes.dex)
"$B/zipalign" -f 4 out/raw.apk out/aligned.apk
dest="out/Brawlino-$version-$mode.apk"
if [ "$mode" = unsigned ]; then
  cp out/aligned.apk "$dest"
  echo "$dest (unsigned)"
  exit 0
fi
if [ "$mode" = debug ]; then
  ks=out/local-debug.jks
  if [ ! -f "$ks" ]; then
    keytool -genkeypair -keystore "$ks" -storepass android -alias test -keyalg RSA -keysize 2048 -validity 10000 -dname CN=BrawlinoLocalDebug
  fi
else
  ks="$BRAWLINO_KEYSTORE"
fi
"$B/apksigner" sign --ks "$ks" --ks-pass pass:android --ks-key-alias test --out out/check.apk out/aligned.apk
"$B/apksigner" verify --print-certs out/check.apk > out/cert.txt
if [ "$mode" = update ] && ! grep -Fq 'certificate SHA-256 digest: 77c990f0092a58d1aa27a3ce57dc60679fc17535a1a869f244624f5d1de60a51' out/cert.txt; then
  rm -f out/check.apk
  echo "Wrong test certificate. No update produced." >&2
  exit 1
fi
mv out/check.apk "$dest"
echo "$dest"
