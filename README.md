# What If Earth Stopped Spinning for Just One Second?

A 70-second, 9:16, 24 fps Deep Dive 3D science short. The scene timeline treats the scenario as a hypothetical: solid Earth is stopped for one second, while the atmosphere, oceans, and unanchored objects retain momentum. No known mechanism could stop and restart Earth's rotation this way; exact planetary damage and casualty counts are therefore not presented as predictions.

## Scientific basis

- NASA gives Earth's equatorial circumference as about 40,075 km and the sidereal day as about 23.9345 hours. This implies roughly 1,670 km/h at the equator and about 460 m of travel in one second. The surface speed falls with latitude.
- Earth's angular momentum makes an instantaneous stop an undefined, physically extraordinary event. The video avoids claiming a precise global death toll or a single tsunami sweeping every continent.
- Atmosphere and ocean motion depend on rotation, but regional impacts from this one-second magic-stop scenario are not established predictions.

Sources: NASA [Earth rotation explainer](https://imagine.gsfc.nasa.gov/ask_astro/earth.html), NASA [Earth Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html), NASA GSFC [rotation thought experiment](https://spdf.gsfc.nasa.gov/pub/documents/archived_websites/pwg.gsfc.nasa.gov/stargaze/StarFAQ10.htm), NOAA [global atmospheric circulation](https://www.noaa.gov/jetstream/global/global-atmospheric-circulations).

## Production

- 1080 × 1920 portrait, 24 fps, target 1,680 frames / 70 seconds
- Procedural three.js assets and lighting; no AI-generated imagery or stock video
- Kokoro narration, Whisper word timing, procedural score and effects
- GitHub Actions review artifacts first; final render only through the manual workflow dispatch after visual review

## CI and delivery

Every push runs a clean Linux CI build: Kokoro narration, Whisper word alignment, exact 70-second timing, procedural audio mix, contact sheet capture, and five parallel scene/runtime audit shards. The review artifact is uploaded only when all five shards pass. The `Render full video` workflow dispatch option then launches five parallel software-render workers (336 frames each), joins them, muxes the sound, verifies the master with `ffprobe`, and uploads the final H.264/AAC file. No local GPU or local video render is required.

The CI rendering uses GitHub-hosted CPU/SwiftShader. It keeps the full output dimensions and quality settings; no intermediate downscaled preview is used for the final segments.

CI caches the ready-to-run Python venv, speech models, and a checksum-verified static FFmpeg 9.1 bundle. FFmpeg is fetched on a cache miss and reused by later GitHub jobs and runs, so the workflow does not apt-install it for each render worker.
