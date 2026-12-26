#!/bin/bash
# tools/android-setup.sh  unpacks Godot's Android project into godot/android/ (not in git) and adds what a television needs: its picture, and no need for a touch screen
set -e; cd "$(dirname "$0")/.."; T="${GODOT_TEMPLATES:-$HOME/.local/share/godot/export_templates/4.8.stable}"; rm -rf android; mkdir -p android/build; unzip -q "$T/android_source.zip" -d android/build; touch android/build/.gdignore; echo 4.8.stable > android/.build_version
echo "sdk.dir=${ANDROID_HOME:-/opt/android}" > android/build/local.properties; sed -i 's/org.gradle.jvmargs=.*/org.gradle.jvmargs=-Xmx2600m/' android/build/gradle.properties
[ -x /opt/gradle/bin/gradle ] && printf '#!/bin/sh\ncd "$(dirname "$0")" && exec /opt/gradle/bin/gradle "$@"\n' > android/build/gradlew; chmod +x android/build/gradlew
M=android/build/src/main; mkdir -p $M/res/drawable-xhdpi; cp icons/banner.png $M/res/drawable-xhdpi/banner.png
python3 - "$M/AndroidManifest.xml" <<'PY'
import sys; p=sys.argv[1]; s=open(p).read()
s=s.replace('    <application\n','    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />\n    <uses-feature android:name="android.software.leanback" android:required="false" />\n    <uses-feature android:name="android.hardware.gamepad" android:required="false" />\n\n    <application\n        android:banner="@drawable/banner"\n',1); open(p,'w').write(s)
PY
echo ready
