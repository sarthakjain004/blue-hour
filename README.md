# Blue hour

A one-page photo filter with fifteen looks: OG (original Blue hour), Cypress, Last Light, Old money, Riviera, Espresso, Noir, Highland, Coast, Salt, Dune, Cinema, Print, Pastel and Tungsten. All looks are original; none are copies of commercial presets or LUTs.

## Video

Open the Video tab to preview a local clip and download a 33-point .cube LUT. Select Rec.709 for SDR, or the matching Apple Log, Apple Log 2 or HLG input for unconverted footage. Browser playback can color-manage the preview, so confirm the result and export the actual clip in your editor. The sample uses Rec.709 and is a slow zoom on the lake photo credited below. OG uses a fixed curve for video to avoid frame-to-frame exposure shifts.

## Your own LUTs

Tap **Add LUT** to load a 3D `.cube` LUT, for example one you bought. The file is read on your device and kept in the browser's storage there; it is never uploaded. LUTs made for standard (Rec.709) footage suit photos. Apple Log conversion LUTs expect Log video, so they look too contrasty on photos. With a LUT selected, the Tint slider becomes Strength.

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

On the website, Mac browsers with file sharing can open the system Share menu. Select Add to Photos if offered. Other browsers use Downloads. Video exports are LUT files.
