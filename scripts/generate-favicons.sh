#!/bin/bash

# Favicon Generation Script
# Build the browser and app icons from the approved Browline artwork.
# Requires ImageMagick 7 (magick) or 6 (convert).

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
PUBLIC_DIR="$PROJECT_ROOT/public"
SOURCE_SVG="$PROJECT_ROOT/docs/brand/pete-icon.svg"
MARK_SVG="$PROJECT_ROOT/docs/brand/pete-mark.svg"

if [[ ! -f "$SOURCE_SVG" || ! -f "$MARK_SVG" ]]; then
    echo "Expected pete-icon.svg and pete-mark.svg in docs/brand" >&2
    exit 1
fi

if command -v magick &> /dev/null; then
    IM=magick
elif command -v convert &> /dev/null; then
    IM=convert
else
    echo "Install ImageMagick to generate the site icons." >&2
    exit 1
fi

BRAND_COLOR=$(sed -n 's/.*<rect [^>]*fill="\(#[[:xdigit:]]\{6\}\)".*/\1/p' "$SOURCE_SVG")
if [[ -z "$BRAND_COLOR" ]]; then
    echo "Missing brand color in $SOURCE_SVG" >&2
    exit 1
fi
cp "$SOURCE_SVG" "$PUBLIC_DIR/favicon.svg"
# Center the 124×46 mark in a square silhouette for Safari's tinted pinned tabs.
sed -e 's/viewBox="0 0 124 46"/viewBox="0 -39 124 124"/' \
    -e "s/fill=\"$BRAND_COLOR\"/fill=\"#000\"/" "$MARK_SVG" > "$PUBLIC_DIR/safari-pinned-tab.svg"

# Create temporary high-resolution PNG for better conversion quality
TEMP_PNG=$(mktemp "${TMPDIR:-/tmp}/pete-favicon.XXXXXXXX")
trap 'rm -f "$TEMP_PNG"' EXIT
"$IM" -background none -size 1024x1024 "$SOURCE_SVG" -strip "PNG32:$TEMP_PNG"

generate_favicon() {
    local size=$1
    local filename=$2
    "$IM" "$TEMP_PNG" -resize "$size" -background none -gravity center -extent "$size" \
        -strip "PNG32:$PUBLIC_DIR/$filename"
}

generate_favicon 180x180 apple-touch-icon.png
for size in 192x192 512x512; do
    generate_favicon "$size" "android-chrome-$size.png"
done
for size in 70x70 144x144 150x150 310x150 310x310; do
    generate_favicon "$size" "mstile-$size.png"
done

# Bundle the raster browser sizes in one ICO.
"$IM" "$TEMP_PNG" \
    \( -clone 0 -resize 16x16 \) \
    \( -clone 0 -resize 32x32 \) \
    \( -clone 0 -resize 48x48 \) \
    \( -clone 0 -resize 64x64 \) \
    -delete 0 -depth 8 -strip "$PUBLIC_DIR/favicon.ico"

cat > "$PUBLIC_DIR/site.webmanifest" << EOF
{
    "name": "Pete Pittawat",
    "short_name": "Pete",
    "icons": [
        {
            "src": "/android-chrome-192x192.png?v=browline",
            "sizes": "192x192",
            "type": "image/png"
        },
        {
            "src": "/android-chrome-512x512.png?v=browline",
            "sizes": "512x512",
            "type": "image/png"
        }
    ],
    "theme_color": "$BRAND_COLOR",
    "background_color": "$BRAND_COLOR",
    "display": "standalone"
}
EOF

cat > "$PUBLIC_DIR/browserconfig.xml" << EOF
<?xml version="1.0" encoding="utf-8"?>
<browserconfig>
    <msapplication>
        <tile>
            <square70x70logo src="/mstile-70x70.png"/>
            <square150x150logo src="/mstile-150x150.png"/>
            <square310x310logo src="/mstile-310x310.png"/>
            <wide310x150logo src="/mstile-310x150.png"/>
            <TileColor>$BRAND_COLOR</TileColor>
        </tile>
    </msapplication>
</browserconfig>
EOF

echo "Generated browser and app icons from Browline."
