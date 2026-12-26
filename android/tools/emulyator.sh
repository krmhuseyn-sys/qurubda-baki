#!/bin/bash
# starts an Android emulator without a window on GitHub's machine and runs sinaq.mjs in it: emulyator.sh <api> <apk> <out>
set -e; API=$1; APK=$2; OUT=$3; IMG="system-images;android-$API;google_apis;x86_64"; S=$ANDROID_HOME; B=$(ls -d $S/cmdline-tools/*/bin | tail -1)
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules >/dev/null; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
which convert >/dev/null || (sudo apt-get update -q && sudo apt-get install -y -q imagemagick) > /tmp/apt.log 2>&1 || tail -3 /tmp/apt.log
(yes 2>/dev/null || true) | $B/sdkmanager --install "$IMG" emulator platform-tools > /tmp/sdk.log 2>&1 || { tail -5 /tmp/sdk.log; exit 1; }
echo no | $B/avdmanager -s create avd -n t -k "$IMG" --force
C=$ANDROID_AVD_HOME/t.avd/config.ini
sed -i '/hw.lcd/d;/hw.ramSize/d;/hw.cpu.ncore/d;/disk.dataPartition/d;/hw.gpu/d;/hw.keyboard/d' $C
printf 'hw.lcd.width=720\nhw.lcd.height=1560\nhw.lcd.density=300\nhw.ramSize=5120\nhw.cpu.ncore=4\ndisk.dataPartition.size=6G\nhw.gpu.enabled=yes\nhw.gpu.mode=swiftshader_indirect\nhw.keyboard=yes\n' >> $C
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect > /tmp/emu.log 2>&1 & E=$!
sleep 5; kill -0 $E || { cat /tmp/emu.log; exit 1; }
export PATH=$S/platform-tools:$PATH; timeout 120 adb wait-for-device || { tail -20 /tmp/emu.log; exit 1; }
for i in $(seq 150); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 2; done
adb shell settings put global window_animation_scale 0; adb shell settings put global transition_animation_scale 0; adb shell settings put secure immersive_mode_confirmations confirmed; sleep 5
R=0; node $(dirname $0)/sinaq.mjs "$APK" "$OUT" || R=$?
# the pictures go into the log as well, small, so that they can be looked at from anywhere
for f in $OUT/*.png; do n=$(basename $f .png); convert $f -resize 900x900 -quality 72 /tmp/$n.jpg && { echo "PIC>$n"; base64 -w 3000 /tmp/$n.jpg | sed 's/^/P64:/'; echo "PIC<$n"; }; done
# if Android ever said "isn't responding": what the app was busy with
adb logcat -d -b events,main,system -v time 2>/dev/null | grep -E "am_anr|ANR in|Reason: Input|Load: |% .*(qurubda|webview|system_server|surfaceflinger)" | tail -30 | cut -c1-260
adb root >/dev/null 2>&1 && sleep 4 && adb shell 'for f in $(ls /data/anr/ 2>/dev/null | head -4); do echo "== $f"; grep -E "^(Subject|Cmd line)" /data/anr/$f | head -3; grep -A 26 "\"main\" prio" /data/anr/$f | head -30; grep -A 14 "\"RenderThread\"" /data/anr/$f | head -18; done' || true
echo "LOGCAT"; tail -80 $OUT/logcat.txt; adb emu kill >/dev/null 2>&1 || true; exit $R
