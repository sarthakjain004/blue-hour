#!/bin/zsh
set -eu
cd "${0:A:h:h}"
app="${1:-$HOME/Applications/Blue Hour.app}"
if [[ -e "$app" ]]; then
  print "Choose an empty output path. $app already exists."
  exit 1
fi
contents="$app/Contents"
resources="$contents/Resources/Editor"
mkdir -p "$resources" "$contents/MacOS"
cp -R index.html video.js video-renderer.js video-export.js vendor studio-luts.js matched.js matched video-luts examples "$resources/"
sed -i '' '/<link .*fonts.googleapis.com/d; /<link .*fonts.gstatic.com/d' "$resources/index.html"
cat > "$contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Blue Hour</string>
<key>CFBundleIdentifier</key><string>studio.bluehour.maceditor</string>
<key>CFBundleExecutable</key><string>BlueHour</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>4</string>
<key>CFBundleShortVersionString</key><string>1.3</string>
<key>NSAppleEventsUsageDescription</key><string>Import photos and videos you save into your Blue Hour album in Photos.</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
xcrun swiftc -O mac/main.swift mac/VideoWriter.swift -o "$contents/MacOS/BlueHour"
codesign --sign - --force "$app"
codesign --verify --strict "$app"
