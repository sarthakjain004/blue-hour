# Blue hour

The photo and video editor includes 100 Matched looks. The photo editor also offers fifteen original looks: OG (original Blue hour), Cypress, Last Light, Old money, Riviera, Espresso, Noir, Highland, Coast, Salt, Dune, Cinema, Print, Pastel and Tungsten.

## Matched collection

Select **Matched · 100** in Photos or Video. Search by name, look number (08–107), or source pair (a–cv). Each look estimates the global color transform from one matched pair. Unseen colors, local edits and texture may differ. For finished photos, try 30–60% strength. For the unmodified photo LUT, set Strength and Color to 100%, and set Exposure, Fade and Grain to zero.

The editor loads six thumbnails per page from a compact preview strip and fetches full 33-point tables on selection. The Mac build includes the entire collection offline. The [full pack](https://github.com/sarthakjain004/blue-hour/releases/tag/v1.3.0) contains the 500 cubes, including 65-point Apple Log and Apple Log 2 variants, a guide and fit measurements. To rebuild the editor tables from the unpacked release, install NumPy and run `python3 tools/pack_matched.py /path/to/unpacked-pack`.

## Video

Open Video and add a local clip. Choose Rec.709 for SDR or already normalized video. Apple Log, Apple Log 2, and HLG are for unconverted signals. The browser or OS may already color-manage decoded frames. For critical Log and HDR work, download the selected 33-point cube and apply it to the original signal in a color-managed editor. OG uses a fixed video curve to avoid exposure jumps.

The player offers a draggable split, adjustable intensity, and expanded viewing. Press Space to play, M to mute, and the arrow keys to seek five seconds. Preview mute and volume leave the exported sound unchanged. The sample uses a slow zoom on the credited lake photo with an original synthesized audio loop.

Export MP4 renders the selected look to SDR H.264 with the primary audio track in AAC where available. This requires compatible WebCodecs support. Keep the editor open during export. Web exports default to a 1920-pixel long edge for mobile use, and Mac exports default to original size. The website offers Share / Save Video when file sharing is supported, plus a download. In the Mac app choose Downloads or Apple Photos. Movies saved to Photos have a local copy in ~/Movies/Blue Hour Exports.

The exporter loads the bundled [Mediabunny 1.66.8](https://www.npmjs.com/package/mediabunny/v/1.66.8) browser build on demand. Source is available in that package under src, distributed under the [Mozilla Public License 2.0](vendor/mediabunny-LICENSE.txt).

## Your own LUTs

Tap **+ Import LUT** to load a 3D `.cube` LUT, for example one you bought. The file is read on your device and kept in the browser's storage there; it is never uploaded. LUTs made for standard (Rec.709) footage suit photos. Apple Log conversion LUTs expect Log video, so they look too contrasty on photos. With a LUT selected, the Tint slider becomes Strength.

Open it on a phone, add photos from your library, adjust the look, and save them back to Photos at full resolution. Everything runs in the browser; photos are never uploaded.

Live page: https://sarthakjain004.github.io/blue-hour/

## Example photos

The five photos in `examples/` are CC0 (public domain dedication), originally published on Unsplash and hosted on Wikimedia Commons. They are resized copies.

- `portrait.jpg`: [Man vanguard glasses outdoors (Unsplash)](https://commons.wikimedia.org/wiki/File:Man_vanguard_glasses_outdoors_(Unsplash).jpg) by Seth Doyle, CC0
- `camera.jpg`: [Girl Camera (Unsplash)](https://commons.wikimedia.org/wiki/File:Girl_Camera_(Unsplash).jpg) by Tikkho Maciel, CC0
- `street.jpg`: [Brewer Street, London, United Kingdom (Unsplash)](https://commons.wikimedia.org/wiki/File:Brewer_Street,_London,_United_Kingdom_(Unsplash).jpg) by Imani Clovis, CC0
- `brunch.jpg`: [Brunching with Friends (Unsplash)](https://commons.wikimedia.org/wiki/File:Brunching_with_Friends_(Unsplash).jpg) by Ali Inay, CC0
- `lake.jpg`: [Kayak on a mountain lake (Unsplash)](https://commons.wikimedia.org/wiki/File:Kayak_on_a_mountain_lake_(Unsplash).jpg) by Nitish Meena, CC0

## Apple Photos on Mac

Run `mac/build.command` on macOS with the Xcode command line tools installed. This builds a local copy of the editor in ~/Applications/Blue Hour.app. The app offers Apple Photos or Downloads for single and batch JPEG exports. Apple Photos keeps a JPEG in ~/Pictures/Blue Hour Exports and imports it into the Blue Hour album in Photos. Allow Blue Hour to control Photos on the first import. Each save creates a separate copy.

On the website, Mac browsers with file sharing can open the system Share menu. Select Add to Photos if offered. Other browsers use Downloads.
