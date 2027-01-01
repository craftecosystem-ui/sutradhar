# Everything that can be changed, in every museum

Made by `npx tsx scripts/museums/ledger.mjs --table` from `museums/<id>/control.json`. Do not edit: change scripts/museums/control or the museum, then make it again.

| Museum | Read at | Lines | Can be changed today | After its release | Not, with the reason | Open: no control and no reason | Of those that can: some reach still wanted |
| --- | --- | --- | --- | --- | --- | --- | --- |
| clay | 6a8be3f | 1546 | 1527 | 0 | 19 | 0 | 15 |
| hand-block | b35893a | 1132 | 1115 | 0 | 17 | 0 | 7 |
| metal | dbebec4 | 1240 | 1208 | 0 | 32 | 0 | 3 |
| stone | 49ca607 | 1890 | 1860 | 0 | 30 | 0 | 0 |

A line is a kind of thing: “Title (artwork)” is one line and is changed in every artwork by itself.

## Open lines by area

| Area | clay | hand-block | metal | stone |
| --- | --- | --- | --- | --- |
| Works | 0 of 347 | 0 of 187 | 0 of 38 | 0 of 40 |
| Rooms | 0 of 14 | 0 of 13 | 0 of 21 | 0 of 26 |
| Sky and weather | 0 of 33 | 0 of 19 | 0 of 15 | 0 of 17 |
| Walking and camera | 0 of 18 | 0 of 16 | 0 of 17 | 0 of 18 |
| Quality | 0 of 8 | 0 of 10 | 0 of 9 | 0 of 10 |
| Sound | 0 of 17 | 0 of 13 | 0 of 17 | 0 of 17 |
| Walks and films | 0 of 24 | 0 of 17 | 0 of 47 | 0 of 94 |
| Games, stations, workshop | 0 of 2 | 0 of 0 | 0 of 4 | 0 of 12 |
| Map and menu | 0 of 5 | 0 of 5 | 0 of 11 | 0 of 11 |
| Home page and door | 0 of 160 | 0 of 142 | 0 of 176 | 0 of 237 |
| Bazaar | 0 of 12 | 0 of 12 | 0 of 37 | 0 of 45 |
| Visitors | 0 of 24 | 0 of 24 | 0 of 18 | 0 of 18 |
| Languages | 0 of 868 | 0 of 660 | 0 of 816 | 0 of 1331 |
| Search engines and sharing | 0 of 5 | 0 of 5 | 0 of 5 | 0 of 5 |
| Look | 0 of 9 | 0 of 9 | 0 of 9 | 0 of 9 |

## How a line is changed

A field of a record: on Content, on Settings or on Walks and films; `POST /museums/:m/changes`; the tool `propose_changes`; tests/museums/gates.test.ts. A value: on Everything; the same route; the tool `propose_controls`; tests/server/controls.test.ts. It is offered once the museum that reads it is released.

## clay

### Works

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `artworks.title` | Title (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:32 |
| `artworks.tradition` | Tradition (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:35 |
| `artworks.artisan` | Made by (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:36 |
| `artworks.artisanId` | Maker (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:38 |
| `artworks.region` | Region (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:39 |
| `artworks.material` | Material (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:40 |
| `artworks.technique` | Technique (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:41 |
| `artworks.year` | Year (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:42 |
| `artworks.description` | Description (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:43 |
| `artworks.context` | Context (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:44 |
| `artworks.image` | Image (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:46 |
| `artworks.deepZoom` | Picture for looking closely (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:56 |
| `artworks.highRes` | Very large picture (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:51 |
| `artworks.placement.surface` | Wall (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:176 |
| `artworks.placement.at` | Where along the wall (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:277 |
| `artworks.placement.centerHeight` | Height of its middle (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:63 |
| `artworks.frame` | Frame style (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:73 |
| `artworks.maxWidth` | Widest (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:66 |
| `artworks.maxHeight` | Tallest (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:67 |
| `artworks.physicalWidth` | True width (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:72 |
| `artworks.exhibitId` | Shown together with (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:76 |
| `artworks.hero` | One of the main works (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:58 |
| `artworks.placeholder` | Still needs content from the workshop (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:79 |
| `artworks.metadata` | Other facts (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:80 |
| `artworks.alt` | In words, for people who cannot see it (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:40 |
| `artworks.spotlight.enabled` | Has its own light (artwork) | true | exhibition, work |  | yes | src/museum/exhibits/Artwork.tsx:201 |
| `artworks.spotlight.intensity` | Strength of its light (artwork) | the same as every picture | exhibition, work |  | yes | src/museum/exhibits/Artwork.tsx:207 |
| `artworks.spotlight.spread` | Width of its light (artwork) | 1 | exhibition, work |  | yes | src/museum/exhibits/Artwork.tsx:205 |
| `artworks.label` | Has its own label on the wall (artwork) | true | exhibition, work | lang | yes | src/museum/exhibits/Artwork.tsx:248 |
| `exhibits.title` | Title (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:32 |
| `exhibits.tradition` | Tradition (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:35 |
| `exhibits.artworkId` | Shown together with (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/exhibits.ts:21 |
| `exhibits.artisan` | Made by (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:36 |
| `exhibits.artisanId` | Maker (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:38 |
| `exhibits.region` | Region (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:39 |
| `exhibits.material` | Material (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:40 |
| `exhibits.technique` | Technique (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:41 |
| `exhibits.description` | Description (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:43 |
| `exhibits.model` | 3D model (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:299 |
| `exhibits.modelScale` | Scale of the model (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/exhibits.ts:30 |
| `exhibits.placement.surface` | Wall (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:176 |
| `exhibits.placement.at` | Where along the wall (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:277 |
| `exhibits.inkColor` | Colour of the stand-in (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/exhibits.ts:36 |
| `exhibits.placeholderMotif` | Pattern of the stand-in (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/exhibits.ts:32 |
| `exhibits.placeholder` | Still needs content from the workshop (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:79 |
| `exhibits.alt` | In words, for people who cannot see it (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:40 |
| `infographics.kicker` | Line above the title (infographic panel) | its own in each | exhibition, work, lang |  | yes | src/museum/config/infographics.ts:28 |
| `infographics.title` | Title (infographic panel) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:32 |
| `infographics.body` | Text (infographic panel) | its own in each | exhibition, work, lang |  | yes | src/museum/config/infographics.ts:30 |
| `infographics.steps` | Steps (infographic panel) | its own in each | exhibition, work, lang |  | yes | src/museum/config/grandObjects/crafts.ts:239 |
| `infographics.icon` | Icon (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/infographics.ts:33 |
| `infographics.placement.surface` | Wall (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:176 |
| `infographics.placement.at` | Where along the wall (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:277 |
| `infographics.placement.centerHeight` | Height of its middle (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:63 |
| `infographics.width` | Panel width (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:123 |
| `infographics.height` | Panel height (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:123 |
| `infographics.placeholder` | Still needs content from the workshop (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:79 |
| `videos.title` | Title (video) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:32 |
| `videos.description` | Description (video) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:43 |
| `videos.src` | Video file (video) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:484 |
| `videos.poster` | Poster image (video) | its own in each | exhibition, work |  | yes | src/museum/config/videos.ts:21 |
| `videos.placement.surface` | Wall (video) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:176 |
| `videos.placement.at` | Where along the wall (video) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:277 |
| `videos.placement.centerHeight` | Height of its middle (video) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:63 |
| `videos.width` | Screen width (video) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:123 |
| `videos.screen` | Kind of screen (video) | its own in each | exhibition, work |  | yes | src/museum/config/decor.ts:89 |
| `videos.playback` | When it plays (video) | its own in each | exhibition, work |  | yes | src/museum/config/videos.ts:50 |
| `videos.loop` | Starts again at the end (video) | its own in each | exhibition, work |  | yes | src/museum/config/videos.ts:53 |
| `videos.placeholder` | Still needs content from the workshop (video) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:79 |
| `videos.alt` | In words, for people who cannot see it (video) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:40 |
| `videos.curveDeg` | Bend of a curved screen (video) | 30 | exhibition, work |  | yes | src/museum/media/screenMath.ts:25 |
| `videos.audio.mode` | Sound (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:537 |
| `videos.audio.volume` | Loudness (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:630 |
| `videos.audio.refDistance` | Full loudness within (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:630 |
| `videos.audio.rolloff` | How fast it fades with distance (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:630 |
| `videos.audio.maxDistance` | Fades until (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:630 |
| `videos.audio.speakers` | Places of the loudspeakers (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:629 |
| `videos.audio.channels` | Channels in the file (video) | what the file says | exhibition, work |  | yes | src/museum/media/videoAudio.ts:231 |
| `videos.audio.reverb` | Echo of the room (video) | its own in each | exhibition, work |  | yes | src/museum/media/videoAudio.ts:133 |
| `videos.lightSpill` | The screen lights the room (video) | only a curved screen does | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:666 |
| `videos.activationDistance` | Plays when somebody is within (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:470 |
| `videos.zone` | Plays while somebody is in (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:469 |
| `videos.kind` | Hangs or stands (video) | wall | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:91 |
| `videos.stand.x` | Its stand, east (video) | its own in each | exhibition, work |  | yes | src/museum/media/screenMath.ts:16 |
| `videos.stand.z` | Its stand, south (video) | its own in each | exhibition, work |  | yes | src/museum/media/screenMath.ts:16 |
| `videos.stand.rotationDeg` | Its stand turned by (video) | its own in each | exhibition, work |  | yes | src/museum/media/screenMath.ts:16 |
| `videos.cropAspect` | Width of the upright picture for a height of 1 (portrait) | 0.5625 | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:91 |
| `objects.title` | Title (object) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:32 |
| `objects.description` | Description (object) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:43 |
| `objects.kind` | Built-in model (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:33 |
| `objects.model` | 3D model (object) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:299 |
| `objects.modelScale` | Scale of the model (object) | its own in each | exhibition, work |  | yes | src/museum/config/exhibits.ts:30 |
| `objects.position` | Where it stands (object) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:284 |
| `objects.rotationDeg` | Turned by (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:35 |
| `objects.zone` | Room (object) | its own in each | exhibition, work |  | yes | src/museum/config/accents.ts:28 |
| `objects.interactive` | Opens a panel when clicked (object) | its own in each | exhibition, work |  | yes | src/museum/config/grandObjects/crafts.ts:159 |
| `objects.inspectable` | Can be turned round in the viewer (object) | its own in each | exhibition, work |  | yes | src/museum/config/grandObjects/crafts.ts:144 |
| `objects.placeholder` | Still needs content from the workshop (object) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:79 |
| `objects.alt` | In words, for people who cannot see it (object) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:40 |
| `objects.height` | Height (object) | the height of its built-in model | exhibition, work |  | yes | src/museum/models/SceneObjects.tsx:133 |
| `objects.footprint` | Room it takes on the floor: along x and z in metres (object) | its own in each | exhibition, work |  | yes | src/museum/media/soundscape/outdoor.ts:74 |
| `objects.artisanId` | Maker (object) | its own in each | exhibition, work |  | yes | app/guide/page.tsx:256 |
| `objects.links` | Links in its panel (object) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:558 |
| `objects.links.label` | Words of the link (object) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:558 |
| `objects.links.href` | Where it leads (object) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:558 |
| `objects.links.note` | Note beside it (object) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:558 |
| `objects.credit.author` | Credit: who made the model (object) | its own in each | exhibition, work |  | yes | src/museum/exhibits/WallGraphics.tsx:376 |
| `objects.credit.source` | Credit: where it is from (object) | its own in each | exhibition, work |  | yes | src/museum/ui/InfoPanel.tsx:400 |
| `objects.credit.license` | Credit: licence (object) | its own in each | exhibition, work |  | yes | app/credits/page.tsx:84 |
| `objects.credit.title` | Credit: name of the model (object) | its own in each | exhibition, work |  | yes | app/credits/page.tsx:83 |
| `objects.credit.licenseUrl` | Credit: address of the licence (object) | its own in each | exhibition, work |  | yes | src/museum/ui/InfoPanel.tsx:415 |
| `objects.props.tags` | Shop tags (object) | its own in each | exhibition, work |  | yes | src/museum/models/amenityTextures.ts:373 |
| `objects.props.section` | Show how it was built, inside (object) | none | exhibition, work |  | yes | src/museum/config/spectacleObjects/court.ts:81 |
| `objects.props.seats` | Seats (theatre seating) | its own in each | exhibition, work |  | yes | src/museum/models/atrium.tsx:226 |
| `objects.props.arcR` | Radius of the curve (theatre seating) | its own in each | exhibition, work |  | yes | src/museum/models/atrium.tsx:220 |
| `objects.props.width` | Width (map wall) | its own in each | exhibition, work |  | yes | src/museum/models/mapWall.tsx:358 |
| `objects.props.height` | Height (map wall) | its own in each | exhibition, work |  | yes | src/museum/models/mapWall.tsx:359 |
| `objects.props.bottom` | Height of its lower edge (map wall) | its own in each | exhibition, work |  | yes | src/museum/models/mapWall.tsx:360 |
| `objects.props.title` | Title (map wall) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:32 |
| `objects.props.kicker` | Line above the title (map wall) | its own in each | exhibition, work |  | yes | src/museum/config/infographics.ts:28 |
| `objects.props.pins` | Pins on the map (map wall) | its own in each | exhibition, work | lang | yes | src/museum/models/mapWall.tsx:371 |
| `objects.props.finish` | Surface (map wall) | clay | exhibition, work |  | yes | src/museum/models/mapWall.tsx:369 |
| `objects.props.dressing` | What is laid out (shop shelf) | clay | exhibition, work |  | yes | src/museum/models/shop.tsx:27 |
| `objects.props.curveR` | Radius of the curve (shop shelf) | its own in each | exhibition, work |  | yes | src/museum/models/shop.tsx:417 |
| `objects.props.tiers` | Shelves or steps (shop shelf) | its own in each | exhibition, work |  | yes | src/museum/models/shop.tsx:416 |
| `objects.props.dressing.shop-table` | What is laid out (shop table) | clay | exhibition, work |  | yes | src/museum/models/shop.tsx:27 |
| `objects.props.curveR.shop-table` | Radius of the curve (shop table) | its own in each | exhibition, work |  | yes | src/museum/models/shop.tsx:417 |
| `objects.props.tiers.shop-table` | Shelves or steps (shop table) | its own in each | exhibition, work |  | yes | src/museum/models/shop.tsx:416 |
| `objects.props.width.bookcase` | Width (bookcase) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:553 |
| `objects.props.curveR.bookcase` | Radius of the curve (bookcase) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:106 |
| `objects.props.round` | Round (reading table) | false | exhibition, work |  | yes | src/museum/models/library.tsx:292 |
| `objects.props.r` | Radius (reading table) | 0.7 | exhibition, work |  | yes | src/museum/models/library.tsx:299 |
| `objects.props.layout` | Shows (credits panel) | partners | exhibition, work |  | yes | src/museum/models/credits.tsx:44 |
| `objects.props.form` | Form (clay vessel) | matka | exhibition, work |  | yes | src/museum/models/clay.tsx:325 |
| `objects.props.clay` | Clay (clay vessel) | terracotta | exhibition, work |  | yes | src/museum/models/clay.tsx:327 |
| `objects.props.burnish` | Burnish (clay vessel) | 0.3 | exhibition, work |  | yes | src/museum/models/clay.tsx:329 |
| `objects.props.decor` | Decoration (clay vessel) | none | exhibition, work |  | yes | src/museum/models/clay.tsx:330 |
| `objects.props.scale` | Size (terracotta horse) | 1 | exhibition, work |  | yes | src/museum/models/clay.tsx:369 |
| `objects.props.style` | Style (terracotta horse) | bankura | exhibition, work |  | yes | src/museum/models/clay.tsx:370 |
| `objects.props.motif` | Motif (votive plaque) | rider | exhibition, work |  | yes | src/museum/models/clay.tsx:933 |
| `objects.props.size` | Size (votive plaque) | 0.4 | exhibition, work |  | yes | src/museum/models/clay.tsx:936 |
| `objects.props.cols` | Columns (archive cabinet) | 4 | exhibition, work |  | yes | src/museum/models/archiveCabinet.tsx:67 |
| `objects.props.rows` | Rows (archive cabinet) | 3 | exhibition, work |  | yes | src/museum/models/archiveCabinet.tsx:68 |
| `objects.props.drawers` | Drawers (archive cabinet) | its own in each | exhibition, work |  | yes | src/museum/models/archiveCabinet.tsx:70 |
| `objects.props.clip` | Recording (listening post) | its own in each | exhibition, work |  | yes | src/museum/models/listeningPost.tsx:35 |
| `objects.props.cols.soil-archive` | Columns (soil archive) | 12 | exhibition, work |  | yes | src/museum/models/soilArchive.tsx:37 |
| `objects.props.rows.soil-archive` | Rows (soil archive) | 5 | exhibition, work |  | yes | src/museum/models/soilArchive.tsx:38 |
| `objects.props.palette` | Colours (soil archive) | its own in each | exhibition, work |  | yes | src/museum/models/soilArchive.tsx:39 |
| `objects.props.count` | How many (lantern canopy) | 30 | exhibition, work |  | yes | src/museum/models/lanternCanopy.tsx:100 |
| `objects.props.rows.lantern-canopy` | Rows (lantern canopy) | 3 | exhibition, work |  | yes | src/museum/models/lanternCanopy.tsx:102 |
| `objects.props.y` | Height it hangs at (lantern canopy) | 3.4 | exhibition, work |  | yes | src/museum/models/lanternCanopy.tsx:103 |
| `objects.props.color` | Colour (lantern canopy) | its own in each | exhibition, work |  | yes | src/museum/models/lanternCanopy.tsx:104 |
| `objects.props.films` | Films listed (programme board) | its own in each | exhibition, work |  | yes | src/museum/models/programmeBoard.tsx:129 |
| `objects.props.title.programme-board` | Title (programme board) | its own in each | exhibition, work |  | yes | src/museum/models/programmeBoard.tsx:128 |
| `objects.props.r.compass-mandala` | Radius (compass mandala) | 1.3 | exhibition, work |  | yes | src/museum/models/compassMandala.tsx:146 |
| `objects.props.ink` | Colour of the lines (compass mandala) | #7a2a22 | exhibition, work |  | yes | src/museum/models/compassMandala.tsx:147 |
| `objects.props.dimTo` | Light left in the house during a film (theatre house) | 0.38 | exhibition, work |  | yes | src/museum/models/theatreHouse.tsx:207 |
| `objects.props.fadeSec` | The lights go down in (theatre house) | 2 | exhibition, work |  | yes | src/museum/models/theatreHouse.tsx:208 |
| `objects.props.firingSec` | The glow between films lasts (theatre house) | 20 | exhibition, work |  | yes | src/museum/models/theatreHouse.tsx:209 |
| `objects.props.kilnFilm` | Play the Kiln Film when there is no other (theatre house) | true | exhibition, work |  | yes | src/museum/models/theatreHouse.tsx:211 |
| `objects.props.chapterSec` | One part of the film takes (theatre house) | 24 | exhibition, work |  | yes | src/museum/models/theatreHouse.tsx:210 |
| `objects.props.pattern` | Pattern (living alpana) | kolam-a | exhibition, work |  | yes | src/museum/architecture/Parikrama.tsx:162 |
| `objects.props.color.living-alpana` | Colour (living alpana) | #efe6d6 | exhibition, work |  | yes | src/museum/architecture/Parikrama.tsx:163 |
| `objects.props.width.living-alpana` | Width (living alpana) | 1.4 | exhibition, work |  | yes | src/museum/architecture/Parikrama.tsx:164 |
| `objects.props.count.clay-chimes` | How many (clay chimes) | 5 | exhibition, work |  | yes | src/museum/architecture/Parikrama.tsx:233 |
| `objects.props.arcR.vessel-constellation` | Radius of the curve (vessel constellation) | 31.6 | exhibition, work |  | yes | src/museum/models/vesselConstellation.tsx:149 |
| `objects.props.fromDeg` | Begins at (vessel constellation) | -124.5 | exhibition, work |  | yes | src/museum/models/vesselConstellation.tsx:150 |
| `objects.props.toDeg` | Ends at (vessel constellation) | -97.5 | exhibition, work |  | yes | src/museum/models/vesselConstellation.tsx:151 |
| `objects.props.ceiling` | Height of the ceiling (vessel constellation) | 6 | exhibition, work |  | yes | src/museum/models/vesselConstellation.tsx:152 |
| `objects.props.period` | One turn takes (vessel constellation) | 28 | exhibition, work |  | yes | src/museum/models/vesselConstellation.tsx:153 |
| `objects.props.ember` | Colour of the glow (vessel constellation) | #ff7a32 | exhibition, work |  | yes | src/museum/models/vesselConstellation.tsx:154 |
| `objects.props.r0` | Inner radius (water ring) | 1.8 | exhibition, work |  | yes | src/museum/models/waterRing.tsx:217 |
| `objects.props.r1` | Outer radius (water ring) | 5.55 | exhibition, work |  | yes | src/museum/models/waterRing.tsx:218 |
| `objects.props.level` | Height of the water (water ring) | 0.38 | exhibition, work |  | yes | src/museum/models/waterRing.tsx:219 |
| `objects.props.tapRipples` | A click makes ripples (water ring) | true | exhibition, work |  | yes | src/museum/models/waterRing.tsx:220 |
| `objects.props.tint` | Colour (water ring) | #1a1210 | exhibition, work |  | yes | src/museum/models/waterRing.tsx:221 |
| `objects.props.form.ghost-potter` | Form (ghost potter) | matka | exhibition, work |  | yes | src/museum/models/ghostPotter.tsx:414 |
| `objects.props.loopSec` | One pot takes (ghost potter) | 45 | exhibition, work |  | yes | src/museum/models/ghostPotter.tsx:416 |
| `objects.props.rise` | The pot rises (ghost potter) | true | exhibition, work |  | yes | src/museum/models/ghostPotter.tsx:417 |
| `objects.props.linkHelix` | Works with the helix of cups (ghost potter) | true | exhibition, work |  | yes | src/museum/models/ghostPotter.tsx:418 |
| `objects.props.model` | 3D model (ghost potter) |  | exhibition, work |  | yes | src/museum/models/ghostPotter.tsx:406 |
| `objects.props.count.kulhad-helix` | How many (kulhad helix) | 0 | exhibition, work |  | yes | src/museum/models/kulhadHelix.tsx:269 |
| `objects.props.turns` | Turns (kulhad helix) | 2.25 | exhibition, work |  | yes | src/museum/models/kulhadHelix.tsx:271 |
| `objects.props.strands` | Strands (kulhad helix) | 2 | exhibition, work |  | yes | src/museum/models/kulhadHelix.tsx:272 |
| `objects.props.spin` | Speed of turning (kulhad helix) | 0.03 | exhibition, work |  | yes | src/museum/models/kulhadHelix.tsx:273 |
| `objects.props.clay.kulhad-helix` | Clay (kulhad helix) | terracotta | exhibition, work |  | yes | src/museum/models/kulhadHelix.tsx:274 |
| `objects.props.diyaEvery` | A lamp every so many cups (kulhad helix) | 4 | exhibition, work | room, hour | yes | src/museum/models/kulhadHelix.tsx:275 |
| `objects.props.chime` | It chimes (kulhad helix) | true | exhibition, work |  | yes | src/museum/models/kulhadHelix.tsx:276 |
| `objects.props.size.tool-mandala` | Size (tool mandala) | 1.9 | exhibition, work |  | yes | src/museum/models/toolMandala.tsx:255 |
| `objects.props.rings` | Rings (tool mandala) | 3 | exhibition, work |  | yes | src/museum/models/toolMandala.tsx:256 |
| `objects.props.folds` | Folds of the pattern (tool mandala) | 8,12,16 | exhibition, work |  | yes | src/museum/models/toolMandala.tsx:257 |
| `objects.props.spinSec` | One turn takes (tool mandala) | 600 | exhibition, work |  | yes | src/museum/models/toolMandala.tsx:260 |
| `objects.props.tools` | Tools (tool mandala) | its own in each | exhibition, work |  | yes | src/museum/config/layout.ts:579 |
| `objects.props.surfaces` | Walls it covers (strata wall) | h-inner-1,h-inner-2,h-inner-3,h-inner-4 | exhibition, work |  | yes | src/museum/models/strataWall.tsx:194 |
| `objects.props.layers` | Layers (strata wall) | its own in each | exhibition, work |  | yes | src/museum/models/strataWall.tsx:193 |
| `objects.props.sweepSec` | The light passes in (strata wall) | 40 | exhibition, work |  | yes | src/museum/models/strataWall.tsx:192 |
| `objects.props.length` | Length (water rill) | 8.4 | exhibition, work |  | yes | src/museum/models/waterRill.tsx:32 |
| `objects.props.width.water-rill` | Width (water rill) | 0.4 | exhibition, work |  | yes | src/museum/models/waterRill.tsx:33 |
| `objects.props.pattern.court-mandala` | Pattern (court mandala) | chakra | exhibition, work |  | yes | src/museum/architecture/CourtFloorMandala.tsx:278 |
| `objects.props.petals` | Petals (court mandala) | 16 | exhibition, work |  | yes | src/museum/architecture/CourtFloorMandala.tsx:280 |
| `objects.props.gold` | Gold lines (court mandala) | true | exhibition, work |  | yes | src/museum/architecture/CourtFloorMandala.tsx:281 |
| `objects.props.spinSec.court-mandala` | One turn takes (court mandala) | 600 | exhibition, work |  | yes | src/museum/config/grandObjects/installations.ts:227 |
| `objects.props.floor` | Pattern on the floor (court mandala) | false | exhibition, work |  | yes | src/museum/architecture/CourtFloorMandala.tsx:282 |
| `objects.props.sundial` | Hour lines of the sundial (court mandala) | true | exhibition, work |  | yes | src/museum/architecture/CourtFloorMandala.tsx:283 |
| `objects.props.scenes` | Scenes (duplex frieze) | its own in each | exhibition, work |  | yes | src/museum/architecture/DuplexFrieze.tsx:237 |
| `objects.props.seed` | Variation (duplex frieze) | 1 | exhibition, work |  | yes | src/museum/architecture/DuplexFrieze.tsx:238 |
| `objects.props.cove` | With hidden light (duplex frieze) | true | exhibition, work |  | yes | src/museum/architecture/DuplexFrieze.tsx:239 |
| `objects.props.width.clay-bed` | Width (clay bed) | 1.1 | exhibition, work |  | yes | src/museum/models/clayBed.tsx:290 |
| `objects.props.depth` | Depth (clay bed) | 0.7 | exhibition, work |  | yes | src/museum/models/clayBed.tsx:291 |
| `objects.props.height.clay-bed` | Height (clay bed) | 0.86 | exhibition, work |  | yes | src/museum/models/clayBed.tsx:292 |
| `objects.props.healSec` | A hand print stays (clay bed) | 120 | exhibition, work |  | yes | src/museum/models/clayBed.tsx:293 |
| `objects.props.clay.clay-bed` | Clay (clay bed) | grey | exhibition, work |  | yes | src/museum/models/clayBed.tsx:294 |
| `objects.props.form.kiln-window` | Form (kiln window) | matka | exhibition, work |  | yes | src/museum/models/kilnWindow.tsx:250 |
| `objects.props.branch` | How the firing ends (kiln window) | smoked | exhibition, work |  | yes | src/museum/models/kilnWindow.tsx:252 |
| `objects.props.autoSec` | One firing takes (kiln window) | 30 | exhibition, work |  | yes | src/museum/models/kilnWindow.tsx:253 |
| `objects.props.count.ghatam-set` | How many (ghatam set) | 5 | exhibition, work |  | yes | src/museum/models/ghatamSet.tsx:62 |
| `objects.props.pitches` | Tuning (ghatam set) | 1,1.12,1.26,1.5,1.68 | exhibition, work |  | yes | src/museum/models/ghatamSet.tsx:63 |
| `objects.props.keys` | Can be played with the keyboard (ghatam set) | true | exhibition, work |  | yes | src/museum/models/ghatamSet.tsx:64 |
| `objects.props.fromDeg.horse-procession` | Begins at (horse procession) | -128 | exhibition, work |  | yes | src/museum/config/diyas.ts:67 |
| `objects.props.toDeg.horse-procession` | Ends at (horse procession) | 26 | exhibition, work |  | yes | src/museum/config/diyas.ts:67 |
| `objects.props.count.horse-procession` | How many (horse procession) | 21 | exhibition, work |  | yes | src/museum/config/spectacleObjects/craft.ts:77 |
| `objects.props.scaleFrom` | Size of the first (horse procession) | 0.45 | exhibition, work |  | yes | src/museum/models/horseProcession.tsx:65 |
| `objects.props.scaleTo` | Size of the last (horse procession) | 1.2 | exhibition, work |  | yes | src/museum/models/horseProcession.tsx:66 |
| `objects.props.glowRadius` | Lights up within (horse procession) | 2.2 | exhibition, work |  | yes | src/museum/models/horseProcession.tsx:153 |
| `objects.props.bells` | Bells sound (horse procession) | true | exhibition, work |  | yes | src/museum/config/spectacleObjects/craft.ts:92 |
| `objects.props.pots` | Pots (pit firing) | 7 | exhibition, work |  | yes | src/museum/models/pitFiring.tsx:216 |
| `objects.props.smoke` | Smoke (pit firing) | true | exhibition, work |  | yes | src/museum/models/pitFiring.tsx:217 |
| `objects.props.sparks` | Sparks (pit firing) | true | exhibition, work |  | yes | src/museum/models/pitFiring.tsx:218 |
| `objects.props.stamp` | Stamp (stamp post) | its own in each | exhibition, work |  | yes | src/museum/models/stampPost.tsx:84 |
| `objects.props.motif.stamp-post` | Motif (stamp post) | its own in each | exhibition, work |  | yes | src/museum/models/stampPost.tsx:85 |
| `objects.props.requires` | Given after (stamp post) | its own in each | exhibition, work |  | yes | src/museum/models/stampPost.tsx:86 |
| `objects.props.yawDeg` | Looks towards (photo spot) | its own in each | exhibition, work |  | yes | src/museum/ui/PhotoMode.tsx:125 |
| `objects.props.pitchDeg` | Looks up or down (photo spot) | its own in each | exhibition, work |  | yes | src/museum/ui/PhotoMode.tsx:125 |
| `objects.props.fov` | Angle of view (photo spot) | its own in each | exhibition, work |  | yes | src/museum/ui/PhotoMode.tsx:116 |
| `objects.props.time` | Hour of the picture (photo spot) | its own in each | exhibition, work |  | yes | src/museum/ui/PhotoMode.tsx:105 |
| `objects.props.weather` | Weather of the picture (photo spot) | its own in each | exhibition, work |  | yes | src/museum/ui/PhotoMode.tsx:109 |
| `objects.props.caption` | Caption (photo spot) | its own in each | exhibition, work |  | yes | src/museum/ui/PhotoMode.tsx:150 |
| `objects.props.dof` | Blur what is far (photo spot) | its own in each | exhibition, work |  | yes | src/museum/ui/PhotoMode.tsx:117 |
| `objects.props.perch` | Leads to (photo spot) |  | exhibition, work |  | yes | src/museum/ui/PhotoMode.tsx:119 |
| `objects.props.perchT` | Where along the walk above (photo spot) | 1 | exhibition, work |  | yes | src/museum/ui/PhotoMode.tsx:122 |
| `objects.props.perch.perch-door` | Leads to (perch door) | sky-rim | exhibition, work |  | yes | src/museum/models/perchDoor.tsx:69 |
| `objects.props.label` | Words on the door (perch door) | its own in each | exhibition, work |  | yes | src/museum/models/perchDoor.tsx:74 |
| `objects.props.arrival` | The flight in when a visit begins (spectacle) | full | exhibition, work |  | yes | src/museum/navigation/ArrivalFlight.tsx:82 |
| `objects.props.turnReveal` | The light changes as one turns into the court (spectacle) | true | exhibition, work |  | yes | src/museum/lighting/atmosphere/turn.ts:123 |
| `objects.props.music` | Loudness of the music (spectacle) | 0.6 | exhibition, work | room | yes | src/museum/spectacle/music.ts:318 |
| `objects.props.ambience` | Loudness of the background sound (spectacle) | 0.8 | exhibition, work | room, hour | yes | src/museum/media/soundscape.ts:742 |
| `objects.props.layoutEpoch` | Building it was placed in (spectacle) | 2 |  |  | The museum writes it itself, to know a record that was placed in an older building. | src/museum/content/content.ts:95 |
| `objects.props.shaft` | Sunbeam through the roof (oculus light) | true | exhibition, work | room, hour | yes | src/museum/lighting/atmosphere/SunShaft.tsx:54 |
| `objects.props.shaftStrength` | Strength of the sunbeam (oculus light) | 1 | exhibition, work | room, hour | yes | src/museum/lighting/atmosphere/SunShaft.tsx:53 |
| `objects.props.motes` | Dust in the sunbeam (oculus light) | true | exhibition, work | room, hour | yes | src/museum/spectacle/mounts/atmosphere.tsx:59 |
| `objects.props.walls` | Walls it lights (cove light) | its own in each | exhibition, work |  | yes | src/museum/lighting/atmosphere/kinds.tsx:23 |
| `objects.props.colorK` | Warmth of the light (cove light) | 3000 | exhibition, work |  | yes | src/museum/lighting/atmosphere/kinds.tsx:24 |
| `objects.props.intensity` | Strength of the light (cove light) | 1 | exhibition, work |  | yes | src/museum/lighting/atmosphere/kinds.tsx:25 |
| `objects.props.sets` | Where lamps stand (diya field) | curb,pool,podiums,hallway,parikrama,annex,path,edge | exhibition, work |  | yes | src/museum/lighting/diyas/DiyaField.tsx:50 |
| `objects.props.colorK.diya-field` | Warmth of the light (diya field) | 1900 | exhibition, work |  | yes | src/museum/lighting/atmosphere/kinds.tsx:24 |
| `objects.props.flicker` | Flicker of the lamps (diya field) | 0.6 | exhibition, work |  | yes | src/museum/lighting/diyas/DiyaField.tsx:253 |
| `objects.props.ignite` | How the lamps are lit (diya field) | spiral | exhibition, work |  | yes | src/museum/lighting/diyas/DiyaField.tsx:255 |
| `objects.props.beacon` | The great lamp on the roof (diya field) | true | exhibition, work |  | yes | src/museum/lighting/atmosphere/Beacon.tsx:174 |
| `objects.props.akashDeep` | The sky lamp on its pole (diya field) | true | exhibition, work |  | yes | src/museum/lighting/atmosphere/Beacon.tsx:80 |
| `objects.props.slug` | Which model (sourced model) |  | exhibition, work |  | yes | src/museum/models/SceneObjects.tsx:60 |
| `objects.props.finish.sourced-model` | Surface (sourced model) | asis | exhibition, work |  | yes | src/museum/models/sourcedModel.tsx:312 |
| `objects.props.lod` | Lighter model from afar (sourced model) | true | exhibition, work |  | yes | src/museum/models/sourcedModel.tsx:315 |
| `objects.props.height.ayyanar-horse` | Height (ayyanar horse) | 4.2 | exhibition, work |  | yes | src/museum/models/ayyanarHorse.tsx:369 |
| `objects.props.paint` | Paint (ayyanar horse) | weathered | exhibition, work |  | yes | src/museum/models/ayyanarHorse.tsx:370 |
| `objects.props.seed.ayyanar-horse` | Variation (ayyanar horse) | 1 | exhibition, work |  | yes | src/museum/models/ayyanarHorse.tsx:372 |
| `objects.props.panels` | Panels (relief register) | 6 | exhibition, work |  | yes | src/museum/models/reliefRegister.tsx:276 |
| `objects.props.scene` | Scene (relief register) | epic | exhibition, work |  | yes | src/museum/models/reliefRegister.tsx:277 |
| `objects.props.weather.relief-register` | Weathering (relief register) | 0.5 | exhibition, work |  | yes | src/museum/models/reliefRegister.tsx:279 |
| `objects.props.pattern.lippan-wall` | Pattern (lippan wall) | lattice | exhibition, work |  | yes | src/museum/models/lippanWall.tsx:285 |
| `objects.props.mirrors` | How much mirror (lippan wall) | 0.5 | exhibition, work |  | yes | src/museum/models/lippanWall.tsx:287 |
| `objects.props.surfaces.lippan-wall` | Walls it covers (lippan wall) | f-outer-1,f-outer-2,f-outer-3,f-outer-4,f-outer-5 | exhibition, work |  | yes | src/museum/models/lippanWall.tsx:288 |
| `objects.props.coils` | Coils (coil pot) | 18 | exhibition, work |  | yes | src/museum/models/coilPot.tsx:104 |
| `objects.props.cutaway` | Cut open (coil pot) | true | exhibition, work |  | yes | src/museum/models/coilPot.tsx:105 |
| `objects.props.stage` | Stage of making (kumartuli figure) | first-coat | exhibition, work |  | yes | src/museum/models/kumartuliFigure.tsx:276 |
| `objects.props.height.kumartuli-figure` | Height (kumartuli figure) | 2.6 | exhibition, work |  | yes | src/museum/models/kumartuliFigure.tsx:278 |
| `objects.props.form.majuli-mask` | Form (majuli mask) | face | exhibition, work |  | yes | src/museum/models/majuliMask.tsx:424 |
| `objects.props.paint.majuli-mask` | Paint (majuli mask) | true | exhibition, work |  | yes | src/museum/models/majuliMask.tsx:426 |
| `objects.props.height.eroded-formation` | Height (eroded formation) | 6 | exhibition, work |  | yes | src/museum/models/erodedFormation.tsx:606 |
| `objects.props.width.eroded-formation` | Width (eroded formation) | 2.4 | exhibition, work |  | yes | src/museum/models/erodedFormation.tsx:607 |
| `objects.props.depth.eroded-formation` | Depth (eroded formation) | 1.4 | exhibition, work |  | yes | src/museum/models/erodedFormation.tsx:608 |
| `objects.props.seed.eroded-formation` | Variation (eroded formation) | 1 | exhibition, work |  | yes | src/museum/models/erodedFormation.tsx:609 |
| `objects.props.strata` | Layers (eroded formation) | 7 | exhibition, work |  | yes | src/museum/models/erodedFormation.tsx:610 |
| `objects.props.source` | Made after (eroded formation) |  | exhibition, work |  | yes | src/museum/models/erodedFormation.tsx:613 |
| `objects.props.palette.eroded-formation` | Colours (eroded formation) | mixed | exhibition, work |  | yes | src/museum/models/erodedFormation.tsx:611 |
| `objects.props.uniform` | One colour (eroded formation) | false | exhibition, work |  | yes | src/museum/models/erodedFormation.tsx:616 |
| `objects.props.keepFront` | Leave the front clear (eroded formation) | 0 | exhibition, work |  | yes | src/museum/models/erodedFormation.tsx:617 |
| `objects.props.r.round-table` | Radius (round table) | 1.2 | exhibition, work |  | yes | src/museum/models/roundTable.tsx:81 |
| `objects.props.height.round-table` | Height (round table) | 0.9 | exhibition, work |  | yes | src/museum/models/roundTable.tsx:82 |
| `objects.props.flutes` | Flutes (round table) | 48 | exhibition, work |  | yes | src/museum/models/roundTable.tsx:83 |
| `objects.props.finish.round-table` | Surface (round table) | timber | exhibition, work |  | yes | src/museum/models/roundTable.tsx:84 |
| `objects.props.r.lotus` | Radius (lotus) | 1.6 | exhibition, work |  | yes | src/museum/models/lotus.tsx:279 |
| `objects.props.petals.lotus` | Petals (lotus) | 16 | exhibition, work |  | yes | src/museum/architecture/CourtFloorMandala.tsx:280 |
| `objects.props.layers.lotus` | Layers (lotus) | 2 | exhibition, work |  | yes | src/museum/models/lotus.tsx:281 |
| `objects.props.color.lotus` | Colour (lotus) | #b3261e | exhibition, work |  | yes | src/museum/models/lotus.tsx:282 |
| `objects.props.bloom` | How far it opens (lotus) | sun | exhibition, work |  | yes | src/museum/models/lotus.tsx:283 |
| `objects.props.r0.spiral-stair` | Inner radius (spiral stair) | 4.6 | exhibition, work |  | yes | src/museum/models/spiralStair.tsx:242 |
| `objects.props.r1.spiral-stair` | Outer radius (spiral stair) | 6.1 | exhibition, work |  | yes | src/museum/models/spiralStair.tsx:243 |
| `objects.props.turns.spiral-stair` | Turns (spiral stair) | 1.25 | exhibition, work |  | yes | src/museum/models/spiralStair.tsx:244 |
| `objects.props.rise.spiral-stair` | Height climbed (spiral stair) | 5.4 | exhibition, work |  | yes | src/museum/models/spiralStair.tsx:245 |
| `objects.props.finish.spiral-stair` | Surface (spiral stair) | red | exhibition, work |  | yes | src/museum/models/spiralStair.tsx:246 |
| `objects.props.r.clay-sphere` | Radius (clay sphere) | 1.6 | exhibition, work |  | yes | src/museum/models/claySphere.tsx:95 |
| `objects.props.spinSec.clay-sphere` | One turn takes (clay sphere) | 240 | exhibition, work |  | yes | src/museum/models/claySphere.tsx:96 |
| `objects.props.finish.clay-sphere` | Surface (clay sphere) | red | exhibition, work |  | yes | src/museum/models/claySphere.tsx:97 |
| `objects.props.steps` | Steps (wine plinth) | 3 | exhibition, work |  | yes | src/museum/models/winePlinth.tsx:49 |
| `objects.props.width.wine-plinth` | Width (wine plinth) | 2.4 | exhibition, work |  | yes | src/museum/exhibits/plinthLabels.ts:33 |
| `objects.props.depth.wine-plinth` | Depth (wine plinth) | 0.9 | exhibition, work |  | yes | src/museum/exhibits/plinthLabels.ts:34 |
| `objects.props.height.wine-plinth` | Height (wine plinth) | 1.1 | exhibition, work |  | yes | src/museum/models/winePlinth.tsx:52 |
| `objects.props.vitrine` | Glass case on top (wine plinth) | false | exhibition, work |  | yes | src/museum/models/winePlinth.tsx:56 |
| `objects.props.curveR.curved-shelf` | Radius of the curve (curved shelf) | 4.2 | exhibition, work |  | yes | src/museum/models/curvedShelf.tsx:292 |
| `objects.props.spanDeg` | Length of the curve (curved shelf) | 40 | exhibition, work |  | yes | src/museum/models/curvedShelf.tsx:293 |
| `objects.props.tiers.curved-shelf` | Shelves or steps (curved shelf) | 4 | exhibition, work |  | yes | src/museum/models/curvedShelf.tsx:294 |
| `objects.props.tierGap` | Between two shelves (curved shelf) | 0.42 | exhibition, work |  | yes | src/museum/models/curvedShelf.tsx:295 |
| `objects.props.depth.curved-shelf` | Depth of a shelf (curved shelf) | 0.32 | exhibition, work |  | yes | src/museum/models/curvedShelf.tsx:296 |
| `objects.props.finish.curved-shelf` | Surface (curved shelf) | lacquer-red | exhibition, work |  | yes | src/museum/models/curvedShelf.tsx:297 |
| `objects.props.items` | What stands on it (curved shelf) | its own in each | exhibition, work |  | yes | src/museum/models/curvedShelf.tsx:299 |
| `objects.props.lit` | With its own light (curved shelf) | true | exhibition, work |  | yes | src/museum/models/curvedShelf.tsx:298 |
| `objects.props.tiers.round-plinth` | Shelves or steps (round plinth) | 2 | exhibition, work |  | yes | src/museum/models/horseProcession.tsx:70 |
| `objects.props.r.round-plinth` | Radius (round plinth) | 1.4 | exhibition, work |  | yes | src/museum/models/roundPlinth.tsx:48 |
| `objects.props.h` | Height (round plinth) | 0.6 | exhibition, work |  | yes | src/museum/models/horseProcession.tsx:70 |
| `objects.props.color.round-plinth` | Colour (round plinth) | #7d1a17 | exhibition, work |  | yes | src/museum/models/roundPlinth.tsx:50 |
| `objects.props.trees` | Trees (courtyard garden) |  | exhibition, work |  | yes | src/museum/models/courtyardGarden.tsx:234 |
| `objects.props.shrubs` | Shrubs (courtyard garden) | 8 | exhibition, work |  | yes | src/museum/models/courtyardGarden.tsx:235 |
| `objects.props.gravel` | Gravel on the ground (courtyard garden) | true | exhibition, work |  | yes | src/museum/models/courtyardGarden.tsx:236 |
| `objects.props.basin` | With a basin (courtyard garden) | false | exhibition, work |  | yes | src/museum/models/courtyardGarden.tsx:237 |
| `objects.props.seed.courtyard-garden` | Variation (courtyard garden) | 1 | exhibition, work |  | yes | src/museum/models/courtyardGarden.tsx:233 |
| `objects.props.stand` | Base (team piece) | none | exhibition, work |  | yes | src/museum/config/grandObjects/crafts.ts:174 |
| `works.approach` | A click on a work walks up to it | true | museum, exhibition |  | yes | src/museum/navigation/focus.ts:30 |
| `works.prompt` | Name of the work one stands at | true | museum, exhibition |  | yes | src/museum/ui/ProximityPrompt.tsx:23 |
| `works.closer` | Looking closely | true | museum, exhibition |  | yes | src/museum/state/store.ts:191 |
| `works.listen` | “Listen” at every work | false | museum, exhibition |  | yes | src/museum/ui/Listen.tsx:48 |
| `works.share` | Sharing a work | true | museum, exhibition |  | yes | src/museum/share/ShareButton.tsx:58 |
| `works.shown` | Shown | true | work |  | yes | src/museum/sutradhar/works.ts:20 |
| `works.from` | Shown from | always | work |  | yes | src/museum/sutradhar/works.ts:21 |
| `works.until` | Shown until | always | work |  | yes | src/museum/sutradhar/works.ts:22 |
| `works.order` | Place in lists | 0 | work |  | yes | src/museum/sutradhar/works.ts:34 |
| `works.related` | Works that belong with it | none | work |  | yes | src/museum/sutradhar/works.ts:41 |
| `works.sale` | Where it can be bought | not for sale | work |  | yes | src/museum/ui/InfoPanel.tsx:195 |
| `works.spoken` | Recording of its text | the recording in its record, if there is one | work, lang |  | yes | src/museum/ui/Listen.tsx:28 |
| `works.labelSide` | Side of a picture’s label | right | museum, exhibition, room, work |  | yes | src/museum/exhibits/Artwork.tsx:237 |
| `works.labelSize` | Size of the labels | 1 | museum, exhibition, room, work |  | yes | src/museum/exhibits/Artwork.tsx:238 |
| `works.frameWidth` | Width of the frames | 1 | museum, exhibition, room, work |  | yes | src/museum/sutradhar/works.ts:49 |
| `works.matWidth` | Width of the card inside the frames | 1 | museum, exhibition, room, work |  | yes | src/museum/sutradhar/works.ts:49 |
| `works.frameColour` | Colour of the frames | as made | museum, exhibition, room, work |  | yes | src/museum/sutradhar/works.ts:49 |
| `works.finish` | Surface of a sourced model | own | work |  | yes | src/museum/sutradhar/values.ts:42 |
| `works.hood` | Glass over a work on a podium | own | work |  | yes | src/museum/sutradhar/values.ts:44 |
| `pictures.focus` | Most important place of a picture | as made | work |  | yes | src/museum/sutradhar/focus.ts:15 |
| `works.walks` | In which walks it is | as built |  |  | It follows from the walks: a work is in each that has a stop about it. | src/museum/config/artworks.ts:31 |

### Rooms

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `rooms.name` | Name of a room | its own name | room, lang |  | yes | src/museum/i18n/page.ts:45 |
| `rooms.short` | Short name of a room | its own short name | room, lang |  | yes | src/museum/i18n/zones.ts:8 |
| `rooms.closed` | Rooms closed at present | none | museum, exhibition, hour, quality |  | yes | src/museum/exhibits/ClosedRooms.tsx:29 |
| `rooms.arrive` | Where one arrives | as built | room |  | yes | src/museum/sutradhar/rooms.ts:14 |
| `rooms.water` | Waves on the water | 1 | museum, exhibition, room |  | yes | src/museum/models/waterRill.tsx:93 |
| `rooms.turn` | Turned on arriving by | 0 | room |  | yes | src/museum/sutradhar/rooms.ts:15 |
| `rooms.order` | Order of the rooms on the page to read | as one walks | museum, exhibition |  | yes | app/guide/guideData.ts:123 |
| `rooms.doors` | Doors open or closed | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/config/layout.ts:866 |
| `rooms.signs` | Signs in a room | as built |  |  | They carry the name of the room they lead to and follow it when it is changed. | src/museum/exhibits/WallGraphics.tsx:222 |
| `rooms.limits` | Where one can walk | as built |  |  | It follows from the walls and the works. A work that is moved moves its own limit. | src/museum/navigation/collision.ts:23 |
| `rooms.building` | Shape and size of the rooms | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/config/museum.ts:67 |
| `rooms.walls` | Colour and matter of walls and floors | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/materials/materials.ts:19 |
| `rooms.benches` | Benches | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/config/layout.ts:1132 |
| `rooms.ornament` | Painted and carved ornament | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/config/decor.ts:233 |

### Sky and weather

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `objects.props.defaultTime` | The hour a visit begins in (atmosphere) | live | exhibition, work |  | yes | src/museum/ui/timeOfDay.ts:22 |
| `objects.props.allowScrub` | Visitors may change the hour (atmosphere) | true | exhibition, work |  | yes | src/museum/ui/timeOfDay.ts:28 |
| `objects.props.weather.atmosphere` | Weather (atmosphere) | menu | exhibition, work |  | yes | src/museum/lighting/weather/Monsoon.tsx:171 |
| `objects.props.monsoonSec` | Rain lasts (atmosphere) | 90 | exhibition, work |  | yes | src/museum/lighting/weather/Monsoon.tsx:169 |
| `objects.props.monsoonChance` | How often rain comes by itself (atmosphere) | 0.15 | exhibition, work |  | yes | src/museum/lighting/weather/Monsoon.tsx:170 |
| `objects.props.petrichorCaption` | Say a line about the smell of rain (atmosphere) | false | exhibition, work |  | yes | src/museum/spectacle/overlays/atmosphere.tsx:161 |
| `objects.props.gradeStrength` | Strength of the colour mood (atmosphere) | 1 | exhibition, work |  | yes | src/museum/effects/PostFX.tsx:31 |
| `objects.props.festival` | Festival of lamps (atmosphere) | auto | exhibition, work | room, hour | yes | src/museum/config/spectacleObjects/atmosphere.ts:31 |
| `objects.props.festivalFrom` | Festival begins (month-day) (atmosphere) | 11-01 | exhibition, work | room, hour | yes | src/museum/config/spectacleObjects/atmosphere.ts:32 |
| `objects.props.festivalTo` | Festival ends (month-day) (atmosphere) | 11-15 | exhibition, work | room, hour | yes | src/museum/config/spectacleObjects/atmosphere.ts:33 |
| `light.brightness` | Brightness of the picture | 1 | museum, exhibition, room, hour, quality |  | yes | src/museum/lighting/NightLights.tsx:48 |
| `light.night` | How well one sees in the dark | 1 | museum, exhibition, room, quality |  | yes | src/museum/lighting/NightLights.tsx:50 |
| `light.sun` | Strength of the direct sun and moon | 1 | museum, exhibition, hour |  | yes | src/museum/lighting/SkyAndSun.tsx:119 |
| `light.lamps` | Strength of the lamps | 1 | museum, exhibition, room, work, hour |  | yes | src/museum/sutradhar/lamps.ts:34 |
| `light.warmth` | Warmth of the lamps | 0 | museum, exhibition, room, work, hour |  | yes | src/museum/sutradhar/lamps.ts:35 |
| `light.width` | Width of the lamps’ light | 1 | museum, exhibition, room, work |  | yes | src/museum/sutradhar/lamps.ts:36 |
| `light.fill` | Soft light in the rooms | 1 | museum, exhibition, room, hour |  | yes | src/museum/lighting/Lighting.tsx:89 |
| `light.season` | Season of the sun | today | museum, exhibition |  | yes | src/museum/sutradhar/season.ts:10 |
| `sky.hours` | Hours a visitor can choose | all five | museum, exhibition |  | yes | src/museum/sutradhar/hours.ts:5 |
| `sky.dayLength` | How long the light takes to change to another hour | 1.6 | museum, exhibition |  | yes | src/museum/lighting/NightLights.tsx:86 |
| `sky.place` | Whose sun is shown | visitor | museum, exhibition |  | yes | src/museum/lighting/place.ts:58 |
| `sky.lat` | Place set here: north | 22.32 | museum, exhibition |  | yes | src/museum/lighting/place.ts:59 |
| `sky.lon` | Place set here: east | 87.31 | museum, exhibition |  | yes | src/museum/lighting/place.ts:59 |
| `sky.sunset` | Colours of morning and evening | 1 | museum, exhibition, hour |  | yes | src/museum/lighting/NightLights.tsx:52 |
| `sky.clouds` | Clouds | 1 | museum, exhibition, hour |  | yes | src/museum/lighting/NightLights.tsx:51 |
| `sky.cloudSpeed` | Speed of the clouds and the twinkling | 1 | museum, exhibition |  | yes | src/museum/lighting/SkyAndSun.tsx:203 |
| `sky.stars` | Brightness of the stars | 1 | museum, exhibition |  | yes | src/museum/lighting/nightSky.ts:212 |
| `sky.moon` | Size of the moon | 1 | museum, exhibition |  | yes | src/museum/lighting/nightSky.ts:213 |
| `sky.moonPhase` | Phase of the moon | full | museum, exhibition |  | yes | src/museum/lighting/nightSky.ts:226 |
| `sky.rainStrength` | Strength of the rain | 1 | museum, exhibition |  | yes | src/museum/lighting/weather/weatherState.ts:71 |
| `sky.lightning` | Brightness of the lightning | 1 | museum, exhibition |  | yes | src/museum/lighting/weather/weatherState.ts:79 |
| `sky.lightningGap` | Shortest time between two flashes | 20 | museum, exhibition |  | yes | src/museum/lighting/weather/weatherState.ts:86 |
| `sky.curves` | How sun, sky and exposure go with the height of the sun | as built |  |  | The curves are measured to fit each other; brightness, night, sun and warmth set the look without breaking them. | src/museum/lighting/atmosphere/dayCurve.ts:93 |

### Walking and camera

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `walking.speed` | Walking | 1.35 | museum, exhibition |  | yes | src/museum/sutradhar/values.ts:27 |
| `walking.run` | Running | 2.6 | museum, exhibition |  | yes | src/museum/sutradhar/values.ts:28 |
| `walking.eyes` | Height of the eyes | 1.62 | museum, exhibition |  | yes | src/museum/sutradhar/values.ts:29 |
| `walking.look` | How fast one looks round | 1 | museum, exhibition |  | yes | src/museum/navigation/VisitorController.tsx:237 |
| `walking.wide` | How much one sees at once | 58 | museum, exhibition |  | yes | src/museum/sutradhar/values.ts:30 |
| `walking.click` | A click on the floor walks there | true | museum, exhibition |  | yes | src/museum/architecture/Floor.tsx:48 |
| `walking.ripple` | Ripples where one clicked | true | museum, exhibition |  | yes | src/museum/navigation/FloorMark.tsx:30 |
| `walking.soft` | Softness of starting and stopping | 1 | museum, exhibition |  | yes | src/museum/navigation/VisitorController.tsx:290 |
| `walking.turnKeys` | Speed of turning with the arrow keys | 1 | museum, exhibition |  | yes | src/museum/navigation/VisitorController.tsx:237 |
| `walking.filmLength` | Length of the flight at the entrance | 13 | museum, exhibition |  | yes | src/museum/navigation/ArrivalFlight.tsx:107 |
| `walking.ride` | Speed of the ride to a high place | 4.2 | museum, exhibition |  | yes | src/museum/navigation/perch.ts:518 |
| `walking.views` | High and deep places closed at present | none | museum, exhibition |  | yes | src/museum/navigation/perch.ts:575 |
| `walking.touch` | Dead middle of the stick on a telephone | 0.08 | museum, exhibition |  | yes | src/museum/ui/TouchJoystick.tsx:65 |
| `walking.buzz` | Trembling of the telephone | true | museum, exhibition |  | yes | src/museum/spectacle/overlays/experience.tsx:139 |
| `walking.headsetTurn` | One turn in a headset | 30 | museum, exhibition |  | yes | src/museum/xr/VRRig.tsx:41 |
| `walking.headsetReach` | How far one can jump in a headset | 7.5 | museum, exhibition |  | yes | src/museum/xr/VRRig.tsx:526 |
| `walking.distance` | Distance kept from walls and works | as built |  |  | Narrow doors and ways are measured for this body: another width shuts some of them. | src/museum/navigation/collision.ts:248 |
| `walking.way` | How the way to a place is found | as built |  |  | A safety limit of the engine: finding the way must not hold the picture. | src/museum/navigation/way.ts:13 |

### Quality

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `quality.start` | Quality at the start | auto | museum, exhibition |  | yes | src/museum/config/quality.ts:388 |
| `quality.startPhone` | Quality at the start on telephones | auto | museum, exhibition |  | yes | src/museum/config/quality.ts:387 |
| `quality.traced` | Pictures reckoned ray by ray | true | museum, exhibition |  | yes | src/museum/ui/PhotoMode.tsx:366 |
| `quality.shadows` | Shadows | true | museum, exhibition, quality |  | yes | src/museum/config/quality.ts:364 |
| `quality.mirrors` | Reflections in floors and water | true | museum, exhibition, quality |  | yes | src/museum/config/quality.ts:365 |
| `quality.glow` | Glow round lamps | true | museum, exhibition, quality |  | yes | src/museum/config/quality.ts:370 |
| `quality.finest` | Finest picture | 2 | museum, exhibition, quality |  | yes | src/museum/config/quality.ts:371 |
| `quality.levels` | What else each level holds | as built |  |  | Shadow sheets, samples and the count of lamps are measured on slow computers; other numbers can empty the memory of a telephone. | src/museum/config/quality.ts:103 |

### Sound

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `sound.on` | Sound is on when one enters | false | museum, exhibition |  | yes | src/museum/state/store.ts:163 |
| `sound.all` | Loudness of everything | 1 | museum, exhibition |  | yes | src/museum/media/audioEngine.ts:58 |
| `sound.hush` | How far other sounds fall while a film is heard | 0.72 | museum, exhibition |  | yes | src/museum/media/audioEngine.ts:211 |
| `sound.birds` | Birds | 1 | museum, exhibition, hour |  | yes | src/museum/media/soundscape/outdoor.ts:168 |
| `sound.crickets` | Crickets, frogs and owls | 1 | museum, exhibition, hour |  | yes | src/museum/media/soundscape/outdoor.ts:169 |
| `sound.wind` | Wind and leaves | 1 | museum, exhibition, room, hour |  | yes | src/museum/media/soundscape/craft.ts:107 |
| `sound.water` | Water | 1 | museum, exhibition, hour |  | yes | src/museum/media/soundscape/craft.ts:106 |
| `sound.rain` | Rain | 1 | museum, exhibition, hour |  | yes | src/museum/media/soundscape/craft.ts:108 |
| `sound.work` | Fire and wheel of the potters | 1 | museum, exhibition, hour |  | yes | src/museum/media/soundscape/craft.ts:105 |
| `sound.bells` | Bells | 1 | museum, exhibition, room |  | yes | src/museum/media/soundscape/craft.ts:412 |
| `sound.captionStay` | How long a caption stays | 1 | museum, exhibition |  | yes | src/museum/spectacle/captions.ts:58 |
| `sound.rooms` | Loudness of rooms and footsteps | 1 | museum, exhibition, room, hour |  | yes | src/museum/media/soundscape.ts:743 |
| `sound.steps` | Loudness of the footsteps | 1 | museum, exhibition, room |  | yes | src/museum/media/soundscape.ts:588 |
| `sound.echo` | Echo of the footsteps | 1 | museum, exhibition, room |  | yes | src/museum/media/soundscape.ts:134 |
| `sound.guide` | The guided tour begins with its voice | false | museum, exhibition |  | yes | src/museum/tour/engine.ts:74 |
| `sound.pace` | Pace of the device’s voice | 0.95 | museum, exhibition, lang |  | yes | src/museum/tour/engine.ts:136 |
| `sound.voice` | Voice of the device | the first in the visitor’s language | museum, exhibition, lang |  | yes | src/museum/ui/voice.ts:16 |

### Walks and films

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `tour.stops` | Stops (guided tour) | as the code has it | exhibition |  | yes | src/museum/content/content.ts:151 |
| `tour.stops.id` | Id (guided tour) | its own in each | exhibition |  | yes | src/museum/config/accents.ts:27 |
| `tour.stops.place` | Where one is (guided tour) | its own in each | exhibition, lang |  | yes | src/museum/config/objects.ts:328 |
| `tour.stops.title` | Title (guided tour) | its own in each | exhibition, lang |  | yes | src/museum/config/amenities.ts:32 |
| `tour.stops.text` | What is said (guided tour) | its own in each | exhibition, lang |  | yes | src/museum/config/grandObjects/crafts.ts:192 |
| `tour.stops.view.x` | Stands at, east (guided tour) | its own in each | exhibition |  | yes | src/museum/config/accents.ts:88 |
| `tour.stops.view.z` | Stands at, south (guided tour) | its own in each | exhibition |  | yes | src/museum/config/accents.ts:332 |
| `tour.stops.view.yawDeg` | Looks towards (guided tour) | its own in each | exhibition |  | yes | src/museum/config/layout.ts:661 |
| `tour.stops.view.pitchDeg` | Looks up or down (guided tour) | its own in each | exhibition |  | yes | src/museum/config/museum.ts:223 |
| `tour.stops.dwellSec` | Stays (guided tour) | 11 | exhibition |  | yes | src/museum/tour/engine.ts:467 |
| `tour.stops.item.kind` | What it is about: kind (guided tour) | its own in each | exhibition |  | yes | src/museum/config/amenities.ts:33 |
| `tour.stops.item.id` | What it is about (guided tour) | its own in each | exhibition |  | yes | src/museum/config/accents.ts:27 |
| `tour.stops.cue.time` | Hour from this stop on (guided tour) | its own in each | exhibition |  | yes | src/museum/tour/engine.ts:275 |
| `tour.stops.cue.music` | Music on the way to this stop (guided tour) | its own in each | exhibition |  | yes | src/museum/tour/engine.ts:264 |
| `tour.stops.chapter` | Part of the story (guided tour) | its own in each | exhibition |  | yes | src/museum/tour/engine.ts:260 |
| `tour.stops.cue.fx` | What happens on arriving (guided tour) | its own in each | exhibition |  | yes | src/museum/tour/engine.ts:279 |
| `tour.stops.cue.until` | Stays until (guided tour) | its own in each | exhibition |  | yes | src/museum/tour/engine.ts:280 |
| `tour.stops.perch.id` | Seen from (guided tour) | its own in each | exhibition |  | yes | src/museum/tour/engine.ts:386 |
| `tour.stops.perch.t` | How far along it (guided tour) | its own in each | exhibition |  | yes | src/museum/tour/engine.ts:456 |
| `tour.stops.narrationAudio.en` | Recorded voice (guided tour) | its own in each | exhibition, lang |  | yes | src/museum/tour/engine.ts:147 |
| `walks.children` | Walk for children | not offered | museum, exhibition |  | yes | src/museum/tour/walks.ts:10 |
| `walks.short` | Short walk | not offered | museum, exhibition |  | yes | src/museum/tour/walks.ts:11 |
| `walks.scholars` | Walk for scholars | not offered | museum, exhibition |  | yes | src/museum/tour/walks.ts:12 |
| `walks.moments` | Moments shown in the help | all | museum, exhibition |  | yes | src/museum/ui/HelpOverlay.tsx:130 |

### Games, stations, workshop

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `games.passport` | The passport and its stamps | true | museum, exhibition |  | yes | src/museum/trail/PassportUI.tsx:142 |
| `games.stamps` | Stamps of the passport | all | museum, exhibition |  | yes | src/museum/trail/passport.ts:60 |

### Map and menu

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `map.letters` | Size of the names on the map | 1 | museum, exhibition |  | yes | src/museum/ui/Minimap.tsx:167 |
| `map.size` | Size of the map | 1 | museum, exhibition |  | yes | src/museum/ui/Minimap.tsx:164 |
| `map.floor` | Colour of the rooms on the map | as made | museum, exhibition |  | yes | src/museum/ui/Minimap.tsx:165 |
| `map.here` | Colour of the visitor on the map | as made | museum, exhibition |  | yes | src/museum/ui/Minimap.tsx:166 |
| `map.indiaOutline` | Outline of India | as built |  |  | It is the outline of the Survey of India and is never changed. | src/museum/exhibits/indiaGeometry.ts:39 |

### Home page and door

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `introduction.kicker` | Line above the title (introduction) | A Virtual Pavilion | exhibition, lang |  | yes | src/museum/materials/wallGraphics.ts:175 |
| `introduction.title` | Title on the wall and at the door (introduction) | Clay Traditions | exhibition, lang |  | yes | src/museum/materials/wallGraphics.ts:146 |
| `introduction.subtitle` | Line under the title (introduction) | Earth, water, hand and fire | exhibition, lang |  | yes | src/museum/materials/wallGraphics.ts:187 |
| `introduction.intro` | Introduction (introduction) | as the code has it | exhibition, lang |  | yes | src/museum/materials/wallGraphics.ts:156 |
| `welcome.title` | Title of the welcome (welcome) | Welcome | exhibition, lang |  | yes | app/guide/page.tsx:275 |
| `welcome.body` | Welcome (welcome) | as the code has it | exhibition, lang |  | yes | app/guide/page.tsx:276 |
| `exhibitions.title` | Title (exhibition) | its own in each | museum |  | yes | src/museum/config/amenities.ts:32 |
| `exhibitions.subtitle` | Subtitle (exhibition) | its own in each | museum |  | yes | src/museum/config/infographics.ts:288 |
| `exhibitions.slug` | Web address (exhibition) | its own in each | museum |  | yes | src/museum/config/grandObjects/crafts.ts:109 |
| `exhibitions.status` | Who can visit (exhibition) | its own in each | museum |  | yes | src/museum/content/exhibition.ts:14 |
| `exhibitions.sort` | Order in lists (exhibition) | its own in each | museum |  | yes | src/museum/content/artisans.ts:28 |
| `exhibitions.theme.accent` | Accent colour (exhibition) | the museum’s own colour | museum |  | yes | src/museum/content/content.ts:152 |
| `home.news` | Notice above everything | none | museum, exhibition, lang |  | yes | app/landing/homePage.ts:21 |
| `home.newsFrom` | Notice from | at once | museum, exhibition |  | yes | app/landing/homePage.ts:22 |
| `home.newsUntil` | Notice until | it is taken away | museum, exhibition |  | yes | app/landing/homePage.ts:22 |
| `home.newsLink` | The notice leads to | nowhere | museum, exhibition |  | yes | app/landing/homePage.ts:37 |
| `home.picture` | Picture at the top | the museum’s own film or picture | museum, exhibition, lang |  | yes | app/landing/homePage.ts:38 |
| `home.film` | Film at the top, where there is one | true | museum, exhibition, lang |  | yes | app/landing/homePage.ts:38 |
| `home.sections` | Sections, and their order | all, as made | museum, exhibition |  | yes | app/landing/homePage.ts:18 |
| `home.cards` | Cards of rooms, and their order | all, as made | museum, exhibition |  | yes | app/landing/homePage.ts:16 |
| `home.features` | Cards of what one can do, and their order | all, as made | museum, exhibition |  | yes | app/landing/homePage.ts:17 |
| `home.access` | List under “For everyone” | as made | museum, exhibition, lang |  | yes | app/landing/homePage.ts:32 |
| `home.credits` | Page of credits | as built |  |  | It is made from the sources and licences of the works; those are set at each work. | app/credits/page.tsx:78 |
| `front.skip` | Skip to content | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:3 |
| `front.sections` | Sections | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:4 |
| `front.menu.…` | 2 texts: “Open menu” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:5 |
| `front.brand` | Clay Traditions — back to top | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:7 |
| `front.top` | Back to top | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:8 |
| `front.nav.…` | 5 texts: “The exhibition” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:9 |
| `front.enter.…` | 3 texts: “Enter the gallery” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:14 |
| `front.guide` | Accessible text guide | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:17 |
| `front.hero.…` | 2 texts: “Inside the virtual pavilion: the oculus court, with daylight falling…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:21 |
| `front.facts.…` | 5 texts: “Fifteen to explore” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:23 |
| `front.scroll` | Scroll | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:28 |
| `front.intro.…` | 5 texts: “Every piece begins as a handful of earth.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:29 |
| `front.expo.…` | 2 texts: “Also on view” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:34 |
| `front.spaces.…` | 3 texts: “Explore the spaces” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:37 |
| `front.space.…` | 45 texts: “Forecourt” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:40 |
| `front.exp.…` | 5 texts: “The experience” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:71 |
| `front.feature.…` | 21 texts: “A guided tour, space by space” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:76 |
| `front.visit.…` | 5 texts: “Plan your visit” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:91 |
| `front.step.…` | 9 texts: “Open the gallery” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:95 |
| `front.access.…` | 11 texts: “Accessibility & languages” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:105 |
| `front.iit` | IIT Kharagpur | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:117 |
| `front.open` | The pavilion is open | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:118 |
| `front.foot.…` | 5 texts: “A virtual pavilion, presented by DC Handicrafts and IIT Kharagpur.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:120 |
| `front.copyright` | © {year} Clay Traditions — A Virtual Pavilion | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:125 |

### Bazaar

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `makers.name` | Name (maker) | its own in each | museum, work | lang | yes | src/museum/config/artworks.ts:92 |
| `makers.cluster` | Village or cluster (maker) | its own in each | museum, work | lang | yes | src/museum/content/artisans.ts:14 |
| `makers.craft` | Craft (maker) | its own in each | museum, work | lang | yes | src/museum/config/grandObjects/crafts.ts:134 |
| `makers.bio` | Their story (maker) | its own in each | museum, work | lang | yes | src/museum/content/artisans.ts:16 |
| `makers.portrait` | Portrait (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:18 |
| `makers.contact` | Contact (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:19 |
| `makers.website` | Website (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:21 |
| `makers.shopUrl` | Where to buy (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:23 |
| `makers.commissionUrl` | Where to order a work (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:25 |
| `makers.verified` | Details are confirmed (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:26 |
| `makers.placeholder` | Stand-in, not shown to visitors (maker) | its own in each | museum, work |  | yes | src/museum/config/artworks.ts:79 |
| `makers.sort` | Order in lists (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:28 |

### Visitors

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `visit.map` | Map at the start | wide | museum, exhibition |  | yes | src/museum/state/store.ts:133 |
| `visit.tour` | Buttons of the guided tour | true | museum, exhibition |  | yes | src/museum/ui/EntryScreen.tsx:360 |
| `visit.trail` | Trail for families and schools | true | museum, exhibition |  | yes | src/museum/trail/TrailUI.tsx:114 |
| `visit.photo` | Taking photographs | true | museum, exhibition |  | yes | src/museum/ui/HUD.tsx:302 |
| `visit.headset` | Headset | true | museum, exhibition |  | yes | src/museum/xr/XRButtons.tsx:36 |
| `visit.whole` | Button for the whole screen | true | museum, exhibition |  | yes | src/museum/ui/HUD.tsx:330 |
| `visit.hints` | Hints after entering | true | museum, exhibition |  | yes | src/museum/ui/HelpOverlay.tsx:190 |
| `ease.calm` | Calm motion from the start | false | museum, exhibition |  | yes | src/museum/a11y/A11yLayer.tsx:53 |
| `ease.contrast` | Strong contrast from the start | false | museum, exhibition |  | yes | src/museum/state/store.ts:138 |
| `ease.large` | Larger letters from the start | false | museum, exhibition |  | yes | src/museum/state/store.ts:138 |
| `ease.captions` | Captions for sounds from the start | false | museum, exhibition |  | yes | src/museum/spectacle/captions.ts:32 |
| `visitors.comments` | Comments and guestbook | true | museum, exhibition |  | yes | src/museum/ui/Comments.tsx:56 |
| `visitors.commentsHeld` | Comments wait until somebody has read them | false | museum, exhibition |  | yes | src/server/handlers/comments.ts:77 |
| `visitors.commentsLongest` | Longest comment | 1000 | museum, exhibition |  | yes | src/museum/ui/Comments.tsx:57 |
| `visitors.badWords` | More words that are masked | none | museum, exhibition |  | yes | src/museum/live/chatFilter.ts:28 |
| `visitors.prints` | Visitors can hand in what they made | true | museum, exhibition |  | yes | src/server/handlers/prints.ts:155 |
| `visitors.printsShown` | How many of them hang in the museum | 24 | museum, exhibition |  | yes | src/server/handlers/prints.ts:190 |
| `visitors.live` | Visits together | true | museum, exhibition |  | yes | src/museum/live/config.ts:15 |
| `visitors.liveMost` | How many visitors one sees | 40 | museum, exhibition |  | yes | src/museum/live/config.ts:32 |
| `visitors.school` | Visits led by a guide of the museum | true | museum, exhibition |  | yes | src/museum/live/LivePanel.tsx:50 |
| `visitors.counting` | Visits are counted | true | museum, exhibition |  | yes | src/museum/analytics/tracker.ts:188 |
| `visitors.countingDays` | Days for which counts are kept | 0 | museum, exhibition |  | yes | src/server/handlers/curatorAnalytics.ts:322 |
| `visitors.answer` | Answers to comments | as built |  |  | It is done at each comment, on Visitors, and is not a value of the museum. | src/server/handlers/comments.ts:143 |
| `visitors.guidePage` | The museum as a page to read | as built |  |  | It is made from the rooms and works, so it follows every change by itself. | app/guide/guideData.ts:30 |

### Languages

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `languages.list` | Languages in the menu, and their order | all | museum, exhibition |  | yes | src/museum/i18n/core.ts:36 |
| `languages.start` | Language at the start | en | museum, exhibition |  | yes | src/museum/i18n/index.ts:117 |
| `languages.state` | State of each text: draft, or read by a person | as built |  |  | Whether a person has read a text is kept in Sutradhar, on Languages. The museum itself shows every text alike. | src/museum/i18n/core.ts:31 |
| `words.lang.…` | 3 texts: “Language” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:7 |
| `words.entry.…` | 35 texts: “Presented by” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:12 |
| `words.walk.…` | 3 texts: “Walk for children” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:19 |
| `words.hud.…` | 30 texts: “Works of this room still coming: {n}” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:52 |
| `words.quality.…` | 7 texts: “Auto” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:84 |
| `words.time.…` | 11 texts: “Time of day” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:93 |
| `words.arrival.…` | 2 texts: “Skip” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:100 |
| `words.photo.…` | 14 texts: “Ray-trace” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:102 |
| `words.zone.…` | 34 texts: “Entrance Forecourt” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:116 |
| `words.spectacle.…` | 14 texts: “Ride up” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:152 |
| `words.caption.…` | 10 texts: “[rain falls through the open roof]” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:166 |
| `words.partners.…` | 2 texts: “Presented by” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:175 |
| `words.map.…` | 8 texts: “Floor plan” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:179 |
| `words.rooms.…` | {room}: closed at present | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:184 |
| `words.info.…` | 36 texts: “See also” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:185 |
| `words.help.…` | 40 texts: “Visitor guide” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:192 |
| `words.hint.…` | 7 texts: “Drag to look” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:233 |
| `words.prompt.…` | 2 texts: “Tap for details” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:242 |
| `words.credit.…` | {title}: public domain | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:276 |
| `words.kind.…` | 5 texts: “Work” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:283 |
| `words.tour.…` | 26 texts: “Guided tour” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:290 |
| `words.auth.…` | 19 texts: “Visitor account” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:326 |
| `words.social.…` | 21 texts: “Account: {name}” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:345 |
| `words.comments.…` | 14 texts: “Visitor notes” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:360 |
| `words.live.…` | 36 texts: “Join the live gallery” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:378 |
| `words.inspect.…` | 9 texts: “Close 3D viewer” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:385 |
| `words.a11y.…` | 6 texts: “Now in {zone}.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:396 |
| `words.guide.…` | 17 texts: “Pavilion guide” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:404 |
| `words.studio.…` | 105 texts: “Shape it yourself — potter’s wheel studio” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:423 |
| `words.site.…` | 4 texts: “A Virtual Exhibition” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:530 |
| `words.unit.…` | 5 texts: “{n} mm” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:536 |
| `words.ago.…` | 3 texts: “just now” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:541 |
| `words.date.…` | 2 texts: “{day} {month} {year}” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:544 |
| `words.month.…` | 12 texts: “January” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:546 |
| `words.stopped.…` | 5 texts: “Something went wrong while loading the gallery. Reloading usually fi…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:560 |
| `words.update.…` | 3 texts: “A new version of the museum is available.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:565 |
| `words.nogl.…` | 5 texts: “This exhibition is a 3D walkthrough and needs 3D graphics, which thi…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:568 |
| `words.said.…` | 31 texts: “Something went wrong. Please try again.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:575 |
| `words.share.…` | 11 texts: “Share” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:608 |
| `words.links.…` | 2 texts: “Links” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:619 |
| `words.maker.…` | 17 texts: “Meet the maker” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:621 |
| `words.expo.…` | 5 texts: “Exhibitions” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:628 |
| `words.look.…` | 14 texts: “Examine closely: {title}” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:631 |
| `words.trail.…` | 25 texts: “Find the motifs” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:647 |
| `words.vr.…` | 4 texts: “Enter VR” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:709 |
| `words.ar.…` | 8 texts: “View in your space” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:713 |
| `words.wall.…` | 7 texts: “CLAY ATLAS  ·  MAP WALL” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:723 |
| `words.panel.…` | 10 texts: “THE CRAFT” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:730 |
| `words.strata.…` | 2 texts: “Earth section” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:740 |
| `words.film.…` | 9 texts: “The Kiln Film” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:742 |
| `words.exhibit.…` | Click to inspect in 3D | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:749 |
| `words.board.…` | 3 texts: “READING ROOM” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:752 |
| `words.sign.…` | Wayfinding | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:755 |
| `words.image.…` | IMAGE UNAVAILABLE | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:756 |
| `words.xp.…` | 99 texts: “Arrival” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:760 |
| `words.atmos.…` | 11 texts: “Light and weather” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:870 |
| `words.place.…` | 17 texts: “The light follows the real height of the sun where you are, judged f…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:883 |
| `words.page.…` | 3 texts: “Pavilion” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/pages.ts:3 |
| `words.label.…` | 13 texts: “QR label” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/pages.ts:27 |
| `words.credits.…` | 14 texts: “Credits” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/pages.ts:41 |

### Search engines and sharing

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `search.title` | Title | the museum’s own title | museum, exhibition, lang |  | yes | app/gallery/[slug]/page.tsx:31 |
| `search.description` | Description | the museum’s own description | museum, exhibition, lang |  | yes | app/gallery/[slug]/page.tsx:32 |
| `search.picture` | Picture of a shared link | the museum’s own picture | museum, exhibition |  | yes | app/gallery/[slug]/page.tsx:33 |
| `search.found` | Search engines may list the museum | true | museum, exhibition |  | yes | src/server/sutradhar.ts:216 |
| `search.forward` | Old addresses that lead to new ones | none | museum, exhibition |  | yes | src/server/gone.ts:16 |

### Look

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `look.accent` | Colour of buttons and links | as made | museum, exhibition |  | yes | app/landing/homePage.ts:25 |
| `look.paper` | Colour of the panels | as made | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:10 |
| `look.ink` | Colour of the letters | as made | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:10 |
| `look.corners` | Roundness of corners | 1 | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:11 |
| `look.headings` | Letters of the headings | own | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:11 |
| `look.letters` | Letters of the text | own | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:11 |
| `look.logo` | First logo | DC Handicrafts | museum, exhibition |  | yes | src/museum/models/credits.tsx:282 |
| `look.logoSecond` | Second logo | IIT Kharagpur | museum, exhibition |  | yes | src/museum/models/credits.tsx:282 |
| `look.address` | Address of the museum | as built |  |  | An address is bought and joined by people. | src/site.ts:8 |

## hand-block

### Works

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `artworks.title` | Title (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:56 |
| `artworks.tradition` | Tradition (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:48 |
| `artworks.artisan` | Made by (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:49 |
| `artworks.artisanId` | Maker (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:63 |
| `artworks.region` | Region (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:52 |
| `artworks.material` | Material (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:53 |
| `artworks.technique` | Technique (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:54 |
| `artworks.year` | Year (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:55 |
| `artworks.description` | Description (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:41 |
| `artworks.context` | Context (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:57 |
| `artworks.image` | Image (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:59 |
| `artworks.deepZoom` | Picture for looking closely (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:69 |
| `artworks.highRes` | Very large picture (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:64 |
| `artworks.placement.surface` | Wall (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:73 |
| `artworks.placement.at` | Where along the wall (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:74 |
| `artworks.placement.centerHeight` | Height of its middle (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:76 |
| `artworks.frame` | Frame style (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:86 |
| `artworks.maxWidth` | Widest (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:79 |
| `artworks.maxHeight` | Tallest (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:80 |
| `artworks.physicalWidth` | True width (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:85 |
| `artworks.exhibitId` | Shown together with (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:89 |
| `artworks.hero` | One of the main works (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:71 |
| `artworks.placeholder` | Still needs content from the workshop (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:43 |
| `artworks.metadata` | Other facts (artwork) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:93 |
| `artworks.alt` | In words, for people who cannot see it (artwork) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:64 |
| `artworks.spotlight.enabled` | Has its own light (artwork) | true | exhibition, work |  | yes | src/museum/exhibits/Artwork.tsx:234 |
| `artworks.spotlight.intensity` | Strength of its light (artwork) | the same as every picture | exhibition, work |  | yes | src/museum/exhibits/Artwork.tsx:240 |
| `artworks.spotlight.spread` | Width of its light (artwork) | 1 | exhibition, work |  | yes | src/museum/exhibits/Artwork.tsx:238 |
| `artworks.label` | Has its own label on the wall (artwork) | true | exhibition, work | lang | yes | src/museum/exhibits/Artwork.tsx:275 |
| `exhibits.title` | Title (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:56 |
| `exhibits.tradition` | Tradition (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:48 |
| `exhibits.artworkId` | Shown together with (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/exhibits.ts:24 |
| `exhibits.artisan` | Made by (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:49 |
| `exhibits.artisanId` | Maker (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:63 |
| `exhibits.region` | Region (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:52 |
| `exhibits.material` | Material (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:53 |
| `exhibits.technique` | Technique (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/artworks.ts:54 |
| `exhibits.description` | Description (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:41 |
| `exhibits.model` | 3D model (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:116 |
| `exhibits.modelScale` | Scale of the model (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:118 |
| `exhibits.placement.surface` | Wall (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:73 |
| `exhibits.placement.at` | Where along the wall (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:74 |
| `exhibits.inkColor` | Colour of the stand-in (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/exhibits.ts:39 |
| `exhibits.placeholderMotif` | Pattern of the stand-in (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/exhibits.ts:35 |
| `exhibits.placeholder` | Still needs content from the workshop (exhibit) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:43 |
| `exhibits.alt` | In words, for people who cannot see it (exhibit) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:64 |
| `exhibits.placeholderSize` | Size of the stand-in: width and height in metres (exhibit) | its own in each | exhibition, work |  | yes | src/museum/exhibits/Artifact3D.tsx:41 |
| `infographics.kicker` | Line above the title (infographic panel) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:216 |
| `infographics.title` | Title (infographic panel) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:56 |
| `infographics.body` | Text (infographic panel) | its own in each | exhibition, work, lang |  | yes | src/museum/config/infographics.ts:17 |
| `infographics.steps` | Steps (infographic panel) | its own in each | exhibition, work, lang |  | yes | src/museum/config/infographics.ts:19 |
| `infographics.icon` | Icon (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/infographics.ts:20 |
| `infographics.placement.surface` | Wall (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:73 |
| `infographics.placement.at` | Where along the wall (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:74 |
| `infographics.placement.centerHeight` | Height of its middle (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:76 |
| `infographics.width` | Panel width (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:197 |
| `infographics.height` | Panel height (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:61 |
| `infographics.placeholder` | Still needs content from the workshop (infographic panel) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:43 |
| `videos.title` | Title (video) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:56 |
| `videos.description` | Description (video) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:41 |
| `videos.src` | Video file (video) | its own in each | exhibition, work |  | yes | src/museum/config/videos.ts:21 |
| `videos.poster` | Poster image (video) | its own in each | exhibition, work |  | yes | src/museum/config/videos.ts:22 |
| `videos.placement.surface` | Wall (video) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:73 |
| `videos.placement.at` | Where along the wall (video) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:74 |
| `videos.placement.centerHeight` | Height of its middle (video) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:76 |
| `videos.width` | Screen width (video) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:197 |
| `videos.screen` | Kind of screen (video) | its own in each | exhibition, work |  | yes | src/museum/config/decor.ts:100 |
| `videos.playback` | When it plays (video) | its own in each | exhibition, work |  | yes | src/museum/config/videos.ts:51 |
| `videos.loop` | Starts again at the end (video) | its own in each | exhibition, work |  | yes | src/museum/config/videos.ts:54 |
| `videos.placeholder` | Still needs content from the workshop (video) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:43 |
| `videos.alt` | In words, for people who cannot see it (video) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:64 |
| `videos.curveDeg` | Bend of a curved screen (video) | 30 | exhibition, work |  | yes | src/museum/media/screenMath.ts:25 |
| `videos.audio.mode` | Sound (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:541 |
| `videos.audio.volume` | Loudness (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:641 |
| `videos.audio.refDistance` | Full loudness within (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:641 |
| `videos.audio.rolloff` | How fast it fades with distance (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:641 |
| `videos.audio.maxDistance` | Fades until (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:641 |
| `videos.audio.speakers` | Places of the loudspeakers (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:640 |
| `videos.audio.channels` | Channels in the file (video) | what the file says | exhibition, work |  | yes | src/museum/media/videoAudio.ts:231 |
| `videos.audio.reverb` | Echo of the room (video) | its own in each | exhibition, work |  | yes | src/museum/media/videoAudio.ts:133 |
| `videos.lightSpill` | The screen lights the room (video) | only a curved screen does | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:679 |
| `videos.activationDistance` | Plays when somebody is within (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:471 |
| `videos.zone` | Plays while somebody is in (video) | its own in each | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:470 |
| `videos.kind` | Hangs or stands (video) | wall | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:110 |
| `videos.stand.x` | Its stand, east (video) | its own in each | exhibition, work |  | yes | src/museum/media/screenMath.ts:16 |
| `videos.stand.z` | Its stand, south (video) | its own in each | exhibition, work |  | yes | src/museum/media/screenMath.ts:16 |
| `videos.stand.rotationDeg` | Its stand turned by (video) | its own in each | exhibition, work |  | yes | src/museum/media/screenMath.ts:16 |
| `videos.cropAspect` | Width of the upright picture for a height of 1 (portrait) | 0.5625 | exhibition, work |  | yes | src/museum/media/VideoScreen.tsx:110 |
| `objects.title` | Title (object) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:56 |
| `objects.description` | Description (object) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:41 |
| `objects.kind` | Built-in model (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:57 |
| `objects.model` | 3D model (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:116 |
| `objects.modelScale` | Scale of the model (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:118 |
| `objects.position` | Where it stands (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:58 |
| `objects.rotationDeg` | Turned by (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:59 |
| `objects.zone` | Room (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:46 |
| `objects.interactive` | Opens a panel when clicked (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:42 |
| `objects.inspectable` | Can be turned round in the viewer (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:167 |
| `objects.placeholder` | Still needs content from the workshop (object) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:43 |
| `objects.alt` | In words, for people who cannot see it (object) | its own in each | exhibition, work, lang |  | yes | src/museum/config/amenities.ts:64 |
| `objects.height` | Height (object) | the height of its built-in model | exhibition, work |  | yes | src/museum/models/SceneObjects.tsx:64 |
| `objects.footprint` | Room it takes on the floor: along x and z in metres (object) | its own in each | exhibition, work |  | yes | src/museum/architecture/Wings.tsx:319 |
| `objects.artisanId` | Maker (object) | its own in each | exhibition, work |  | yes | app/guide/page.tsx:256 |
| `objects.links` | Links in its panel (object) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:397 |
| `objects.links.label` | Words of the link (object) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:397 |
| `objects.links.href` | Where it leads (object) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:397 |
| `objects.links.note` | Note beside it (object) | its own in each | exhibition, work |  | yes | src/museum/models/library.tsx:397 |
| `objects.credit.author` | Credit: who made the model (object) | its own in each | exhibition, work |  | yes | src/museum/ui/InfoPanel.tsx:328 |
| `objects.credit.source` | Credit: where it is from (object) | its own in each | exhibition, work |  | yes | src/museum/ui/InfoPanel.tsx:329 |
| `objects.credit.license` | Credit: licence (object) | its own in each | exhibition, work |  | yes | src/museum/ui/InfoPanel.tsx:336 |
| `objects.props.motif` | Block motif (printing table) | rosette | exhibition, work |  | yes | src/museum/models/workshop.tsx:53 |
| `objects.props.ink` | Ink colour (printing table) | #2c3f6b | exhibition, work |  | yes | src/museum/models/workshop.tsx:54 |
| `objects.props.printed` | Share of the cloth printed (printing table) | 0.62 | exhibition, work |  | yes | src/museum/models/workshop.tsx:55 |
| `objects.props.liquid` | Dye colour (dye vat) | #1f2d52 | exhibition, work |  | yes | src/museum/models/workshop.tsx:142 |
| `objects.props.cloths` | Cloths (drying line) | 4 | exhibition, work |  | yes | src/museum/models/courtyard.tsx:81 |
| `objects.props.images` | Cloth images (drying line) | its own in each | exhibition, work |  | yes | src/museum/models/courtyard.tsx:82 |
| `objects.props.motif.carving-bench` | Block being carved (carving bench) | star-lattice | exhibition, work |  | yes | src/museum/models/workshop.tsx:53 |
| `objects.props.width` | Cloth width (textile banner) | 1.3 | exhibition, work |  | yes | src/museum/models/SceneObjects.tsx:48 |
| `objects.props.cable` | Cable drop (textile banner) | 0.4 | exhibition, work |  | yes | src/museum/models/atrium.tsx:26 |
| `objects.props.image` | Printed cloth image (textile banner) | its own in each | exhibition, work |  | yes | src/museum/models/atrium.tsx:27 |
| `objects.props.seats` | Seats (theatre seating) | 8 | exhibition, work |  | yes | src/museum/models/atrium.tsx:221 |
| `objects.props.motif.centrepiece` | Carved motif (centrepiece) | rosette | exhibition, work |  | yes | src/museum/models/centrepiece.tsx:453 |
| `objects.props.ink.centrepiece` | Ink colour (centrepiece) | #8a3b2b | exhibition, work |  | yes | src/museum/models/centrepiece.tsx:454 |
| `objects.props.wood` | Block wood (centrepiece) | teak | exhibition, work |  | yes | src/museum/models/centrepiece.tsx:455 |
| `objects.props.dome` | Glass dome (centrepiece) | false | exhibition, work |  | yes | src/museum/models/centrepiece.tsx:456 |
| `objects.props.spin` | Turntable speed (rad/s) (centrepiece) | 0.15 | exhibition, work |  | yes | src/museum/models/centrepiece.tsx:457 |
| `objects.props.light` | Accent light strength (centrepiece) | 1 | exhibition, work |  | yes | src/museum/models/centrepiece.tsx:406 |
| `objects.props.width.map-wall` | Panel width (map wall) | 8 | exhibition, work |  | yes | src/museum/models/mapWall.tsx:349 |
| `objects.props.height` | Panel height (map wall) | 4.6 | exhibition, work |  | yes | src/museum/models/mapWall.tsx:350 |
| `objects.props.bottom` | Bottom edge height (map wall) | 0.65 | exhibition, work |  | yes | src/museum/models/mapWall.tsx:351 |
| `objects.props.title` | Title (map wall) | A Map of Making | exhibition, work |  | yes | src/museum/config/amenities.ts:56 |
| `objects.props.pins` | Craft cluster pins (map wall) | its own in each | exhibition, work | lang | yes | src/museum/models/mapWall.tsx:361 |
| `objects.props.motifs` | Blocks shown (vitrine) | rosette,diamond,leaf-trail | exhibition, work |  | yes | src/museum/models/display.tsx:33 |
| `objects.props.cover` | Glass cover (pedestal) | false | exhibition, work |  | yes | src/museum/models/display.tsx:95 |
| `objects.props.cols` | Columns (visitors wall) | 8 | exhibition, work |  | yes | src/museum/models/printStudio.tsx:316 |
| `objects.props.rows` | Rows (visitors wall) | 3 | exhibition, work |  | yes | src/museum/models/printStudio.tsx:317 |
| `objects.props.width.visitors-wall` | Wall width (visitors wall) | 6.2 | exhibition, work |  | yes | src/museum/models/printStudio.tsx:318 |
| `objects.props.bottom.visitors-wall` | Bottom edge height (visitors wall) | 1 | exhibition, work |  | yes | src/museum/models/printStudio.tsx:319 |
| `objects.props.title.visitors-wall` | Title (visitors wall) | The Visitors’ Wall | exhibition, work |  | yes | src/museum/models/printStudio.tsx:321 |
| `objects.props.seat` | Seat height (splat) | 0.6 | exhibition, work |  | yes | src/museum/models/artisan.tsx:211 |
| `objects.props.tableHeight` | Table height (splat) | 0.86 | exhibition, work |  | yes | src/museum/models/artisan.tsx:212 |
| `objects.props.reach` | Reach to the table (splat) | 0.42 | exhibition, work |  | yes | src/museum/models/artisan.tsx:213 |
| `objects.props.glow` | Glow colour (splat) | #e6eef5 | exhibition, work |  | yes | src/museum/models/artisan.tsx:214 |
| `objects.props.cardTitle` | Card title (splat) | The printer’s place | exhibition, work |  | yes | src/museum/models/artisan.tsx:216 |
| `objects.props.cardText` | Card text (splat) | A figure in light, seated where the printing is done. | exhibition, work |  | yes | src/museum/models/artisan.tsx:217 |
| `objects.props.cardSide` | Card side (1 right, −1 left) (splat) | 1 | exhibition, work |  | yes | src/museum/models/artisan.tsx:243 |
| `objects.props.splatScale` | Capture scale (splat) | 1 | exhibition, work |  | yes | src/museum/models/artisan.tsx:270 |
| `objects.props.splatY` | Capture height offset (splat) | 0 | exhibition, work |  | yes | src/museum/models/artisan.tsx:271 |
| `objects.props.splatRotDeg` | Capture rotation (splat) | 0 | exhibition, work |  | yes | src/museum/models/artisan.tsx:272 |
| `objects.props.seed` | Arrangement (seed) (shop shelf) | 1 | exhibition, work |  | yes | src/museum/models/shop.tsx:53 |
| `objects.props.cushions` | Cushions on the shelves (shop shelf) | false | exhibition, work |  | yes | src/museum/models/shop.tsx:54 |
| `objects.props.seed.shop-table` | Arrangement (seed) (shop table) | 3 | exhibition, work |  | yes | src/museum/models/shop.tsx:53 |
| `objects.props.cushions.shop-table` | Cushions on the table (shop table) | false | exhibition, work |  | yes | src/museum/models/shop.tsx:54 |
| `objects.props.count` | Stoles (stole rail) | 7 | exhibition, work |  | yes | src/museum/models/shop.tsx:136 |
| `objects.props.seed.stole-rail` | Arrangement (seed) (stole rail) | 21 | exhibition, work |  | yes | src/museum/models/shop.tsx:53 |
| `objects.props.seed.bookcase` | Arrangement (seed) (bookcase) | 31 | exhibition, work |  | yes | src/museum/models/library.tsx:100 |
| `objects.props.chairs` | Chairs (reading table) | 3 | exhibition, work |  | yes | src/museum/models/library.tsx:184 |
| `objects.props.lamps` | Lamps (reading table) | 2 | exhibition, work | room, hour | yes | src/museum/models/library.tsx:185 |
| `objects.props.seed.pattern-lectern` | Arrangement (seed) (pattern lectern) | 41 | exhibition, work |  | yes | src/museum/models/library.tsx:100 |
| `objects.props.cols.drawing-wall` | Columns (drawing wall) | 3 | exhibition, work |  | yes | src/museum/models/library.tsx:346 |
| `objects.props.rows.drawing-wall` | Rows (drawing wall) | 2 | exhibition, work |  | yes | src/museum/models/library.tsx:347 |
| `objects.props.bottom.drawing-wall` | Bottom edge height (drawing wall) | 0.95 | exhibition, work |  | yes | src/museum/models/library.tsx:348 |
| `objects.props.width.resource-board` | Board width (resource board) | 0.9 | exhibition, work |  | yes | src/museum/models/library.tsx:392 |
| `objects.props.width.credits-panel` | Panel width (credits panel) | 2.3 | exhibition, work |  | yes | src/museum/models/credits.tsx:17 |
| `objects.props.panelHeight` | Panel height (credits panel) | 1.5 | exhibition, work |  | yes | src/museum/models/credits.tsx:18 |
| `objects.props.center` | Centre height (credits panel) | 1.75 | exhibition, work |  | yes | src/museum/models/credits.tsx:19 |
| `objects.props.kicker` | Kicker (credits panel) | Presented by | exhibition, work |  | yes | src/museum/models/credits.tsx:21 |
| `objects.props.logo` | Logo (credits panel) | /brand/dc-handicrafts.png | exhibition, work |  | yes | src/museum/models/credits.tsx:23 |
| `works.approach` | A click on a work walks up to it | true | museum, exhibition |  | yes | src/museum/navigation/focus.ts:15 |
| `works.prompt` | Name of the work one stands at | true | museum, exhibition |  | yes | src/museum/ui/ProximityPrompt.tsx:23 |
| `works.closer` | Looking closely | true | museum, exhibition |  | yes | src/museum/state/store.ts:164 |
| `works.listen` | “Listen” at every work | false | museum, exhibition |  | yes | src/museum/ui/Listen.tsx:48 |
| `works.share` | Sharing a work | true | museum, exhibition |  | yes | src/museum/share/ShareButton.tsx:58 |
| `works.shown` | Shown | true | work |  | yes | src/museum/sutradhar/works.ts:20 |
| `works.from` | Shown from | always | work |  | yes | src/museum/sutradhar/works.ts:21 |
| `works.until` | Shown until | always | work |  | yes | src/museum/sutradhar/works.ts:22 |
| `works.order` | Place in lists | 0 | work |  | yes | src/museum/sutradhar/works.ts:34 |
| `works.related` | Works that belong with it | none | work |  | yes | src/museum/sutradhar/works.ts:41 |
| `works.sale` | Where it can be bought | not for sale | work |  | yes | src/museum/ui/InfoPanel.tsx:199 |
| `works.spoken` | Recording of its text | the recording in its record, if there is one | work, lang |  | yes | src/museum/ui/Listen.tsx:28 |
| `works.labelSide` | Side of a picture’s label | right | museum, exhibition, room, work |  | yes | src/museum/exhibits/Artwork.tsx:270 |
| `works.labelSize` | Size of the labels | 1 | museum, exhibition, room, work |  | yes | src/museum/exhibits/Artwork.tsx:271 |
| `works.frameWidth` | Width of the frames | 1 | museum, exhibition, room, work |  | yes | src/museum/sutradhar/works.ts:49 |
| `works.matWidth` | Width of the card inside the frames | 1 | museum, exhibition, room, work |  | yes | src/museum/sutradhar/works.ts:49 |
| `works.frameColour` | Colour of the frames | as made | museum, exhibition, room, work |  | yes | src/museum/sutradhar/works.ts:49 |
| `pictures.focus` | What stays in sight | as made | work |  | yes | src/museum/sutradhar/focus.ts:14 |
| `works.walks` | In which walks it is | as built |  |  | It follows from the walks: a work is in each that has a stop about it. | src/museum/config/artworks.ts:44 |

### Rooms

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `rooms.name` | Name of a room | its own name | room, lang |  | yes | src/museum/i18n/page.ts:45 |
| `rooms.short` | Short name of a room | its own short name | room, lang |  | yes | src/museum/i18n/zones.ts:8 |
| `rooms.closed` | Rooms closed at present | none | museum, exhibition, hour, quality |  | yes | src/museum/exhibits/ClosedRooms.tsx:29 |
| `rooms.arrive` | Where one arrives | as built | room |  | yes | src/museum/sutradhar/rooms.ts:14 |
| `rooms.turn` | Turned on arriving by | 0 | room |  | yes | src/museum/sutradhar/rooms.ts:15 |
| `rooms.order` | Order of the rooms on the page to read | as one walks | museum, exhibition |  | yes | app/guide/guideData.ts:119 |
| `rooms.doors` | Doors open or closed | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/config/layout.ts:350 |
| `rooms.signs` | Signs in a room | as built |  |  | They carry the name of the room they lead to and follow it when it is changed. | src/museum/amenities/signTextures.ts:16 |
| `rooms.limits` | Where one can walk | as built |  |  | It follows from the walls and the works. A work that is moved moves its own limit. | src/museum/navigation/collision.ts:13 |
| `rooms.building` | Shape and size of the rooms | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/config/museum.ts:31 |
| `rooms.walls` | Colour and matter of walls and floors | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/materials/materials.ts:15 |
| `rooms.benches` | Benches | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/config/layout.ts:402 |
| `rooms.ornament` | Painted and carved ornament | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/museum/config/decor.ts:629 |

### Sky and weather

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `light.brightness` | Brightness of the picture | 1 | museum, exhibition, room, hour, quality |  | yes | src/museum/lighting/NightLights.tsx:24 |
| `light.night` | How well one sees in the dark | 1 | museum, exhibition, room, quality |  | yes | src/museum/lighting/NightLights.tsx:26 |
| `light.sun` | Strength of the direct sun and moon | 1 | museum, exhibition, hour |  | yes | src/museum/lighting/SkyAndSun.tsx:121 |
| `light.lamps` | Strength of the lamps | 1 | museum, exhibition, room, work, hour |  | yes | src/museum/sutradhar/lamps.ts:34 |
| `light.warmth` | Warmth of the lamps | 0 | museum, exhibition, room, work, hour |  | yes | src/museum/sutradhar/lamps.ts:35 |
| `light.width` | Width of the lamps’ light | 1 | museum, exhibition, room, work |  | yes | src/museum/sutradhar/lamps.ts:36 |
| `light.fill` | Soft light in the rooms | 1 | museum, exhibition, room, hour |  | yes | src/museum/lighting/Lighting.tsx:80 |
| `light.hour` | Hour at the start | midday | museum, exhibition |  | yes | src/museum/state/store.ts:172 |
| `light.turned` | The sun and the moon turned by | 0 | museum, exhibition, hour |  | yes | src/museum/lighting/timeOfDayState.ts:35 |
| `sky.hourChoice` | A visitor can choose the hour | true | museum, exhibition |  | yes | src/museum/sutradhar/hours.ts:5 |
| `sky.hours` | Hours a visitor can choose | all five | museum, exhibition |  | yes | src/museum/sutradhar/hours.ts:6 |
| `sky.dayLength` | How long the light takes to change to another hour | 0.625 | museum, exhibition |  | yes | src/museum/lighting/NightLights.tsx:45 |
| `sky.sunset` | Glow of the evening sky | 1 | museum, exhibition, hour |  | yes | src/museum/lighting/NightLights.tsx:28 |
| `sky.clouds` | Clouds | 1 | museum, exhibition, hour |  | yes | src/museum/lighting/NightLights.tsx:27 |
| `sky.cloudSpeed` | Speed of the clouds and the twinkling | 1 | museum, exhibition |  | yes | src/museum/lighting/SkyAndSun.tsx:132 |
| `sky.stars` | Brightness of the stars | 1 | museum, exhibition |  | yes | src/museum/lighting/nightSky.ts:171 |
| `sky.moon` | Size of the moon | 1 | museum, exhibition |  | yes | src/museum/lighting/nightSky.ts:172 |
| `sky.moonPhase` | Phase of the moon | full | museum, exhibition |  | yes | src/museum/lighting/nightSky.ts:185 |
| `sky.home` | Place whose sun is shown when none is known | as built |  |  | Its sun stands at five fixed hours and does not follow the clock, so no place is asked for. | src/museum/config/lighting.ts:14 |

### Walking and camera

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `walking.speed` | Walking | 1.35 | museum, exhibition |  | yes | src/museum/sutradhar/values.ts:26 |
| `walking.run` | Running | 2.3 | museum, exhibition |  | yes | src/museum/sutradhar/values.ts:27 |
| `walking.eyes` | Height of the eyes | 1.62 | museum, exhibition |  | yes | src/museum/sutradhar/values.ts:28 |
| `walking.look` | How fast one looks round | 1 | museum, exhibition |  | yes | src/museum/navigation/VisitorController.tsx:226 |
| `walking.wide` | How much one sees at once | 58 | museum, exhibition |  | yes | src/museum/sutradhar/values.ts:29 |
| `walking.click` | A click on the floor walks there | true | museum, exhibition |  | yes | src/museum/navigation/WalkFloor.tsx:72 |
| `walking.ripple` | Ripples where one clicked | true | museum, exhibition |  | yes | src/museum/navigation/WalkFloor.tsx:85 |
| `walking.soft` | Softness of starting and stopping | 1 | museum, exhibition |  | yes | src/museum/navigation/VisitorController.tsx:285 |
| `walking.turnKeys` | Speed of turning with the arrow keys | 1 | museum, exhibition |  | yes | src/museum/navigation/VisitorController.tsx:226 |
| `walking.filmLength` | Length of the flight at the entrance | 11 | museum, exhibition |  | yes | src/museum/navigation/ArrivalFlight.tsx:186 |
| `walking.touch` | Dead middle of the stick on a telephone | 0.08 | museum, exhibition |  | yes | src/museum/ui/TouchJoystick.tsx:65 |
| `walking.buzz` | Trembling of the telephone | true | museum, exhibition |  | yes | src/museum/utils/buzz.ts:12 |
| `walking.headsetTurn` | One turn in a headset | 30 | museum, exhibition |  | yes | src/museum/xr/VRRig.tsx:32 |
| `walking.headsetReach` | How far one can jump in a headset | 7.5 | museum, exhibition |  | yes | src/museum/xr/VRRig.tsx:403 |
| `walking.distance` | Distance kept from walls and works | as built |  |  | Narrow doors and ways are measured for this body: another width shuts some of them. | src/museum/navigation/collision.ts:62 |
| `walking.way` | How the way to a place is found | as built |  |  | A safety limit of the engine: finding the way must not hold the picture. | src/museum/navigation/way.ts:12 |

### Quality

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `quality.contrast` | Contrast of the picture | 1 | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:25 |
| `quality.colours` | Strength of its colours | 1 | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:25 |
| `quality.start` | Quality at the start | auto | museum, exhibition |  | yes | src/museum/config/quality.ts:165 |
| `quality.startPhone` | Quality at the start on telephones | auto | museum, exhibition |  | yes | src/museum/config/quality.ts:194 |
| `quality.traced` | Pictures reckoned ray by ray | true | museum, exhibition |  | yes | src/museum/ui/PhotoMode.tsx:252 |
| `quality.shadows` | Shadows | true | museum, exhibition, quality |  | yes | src/museum/config/quality.ts:148 |
| `quality.mirrors` | Reflections in floors | true | museum, exhibition, quality |  | yes | src/museum/config/quality.ts:149 |
| `quality.glow` | Glow round lamps | true | museum, exhibition, quality |  | yes | src/museum/config/quality.ts:150 |
| `quality.finest` | Finest picture | 2 | museum, exhibition, quality |  | yes | src/museum/config/quality.ts:151 |
| `quality.levels` | What else each level holds | as built |  |  | Shadow sheets, samples and the count of lamps are measured on slow computers; other numbers can empty the memory of a telephone. | src/museum/config/quality.ts:48 |

### Sound

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `sound.on` | Sound is on when one enters | false | museum, exhibition |  | yes | src/museum/state/store.ts:138 |
| `sound.all` | Loudness of everything | 1 | museum, exhibition |  | yes | src/museum/media/audioEngine.ts:58 |
| `sound.hush` | How far other sounds fall while a film is heard | 0.72 | museum, exhibition |  | yes | src/museum/media/audioEngine.ts:211 |
| `sound.birds` | Birds | 1 | museum, exhibition, hour |  | yes | src/museum/media/soundscape/outdoor.ts:184 |
| `sound.crickets` | Crickets, frogs and owls | 1 | museum, exhibition, hour |  | yes | src/museum/media/soundscape/outdoor.ts:185 |
| `sound.wind` | Wind and leaves | 1 | museum, exhibition, room, hour |  | yes | src/museum/media/soundscape/outdoor.ts:174 |
| `sound.water` | Water | 1 | museum, exhibition, hour |  | yes | src/museum/media/soundscape/outdoor.ts:371 |
| `sound.rooms` | Loudness of rooms and footsteps | 1 | museum, exhibition, room, hour |  | yes | src/museum/media/soundscape.ts:341 |
| `sound.steps` | Loudness of the footsteps | 1 | museum, exhibition, room |  | yes | src/museum/media/soundscape.ts:465 |
| `sound.echo` | Echo of the footsteps | 1 | museum, exhibition, room |  | yes | src/museum/media/soundscape.ts:90 |
| `sound.guide` | The guided tour begins with its voice | false | museum, exhibition |  | yes | src/museum/tour/engine.ts:55 |
| `sound.pace` | Pace of the device’s voice | 0.95 | museum, exhibition, lang |  | yes | src/museum/tour/engine.ts:112 |
| `sound.voice` | Voice of the device | the first in the visitor’s language | museum, exhibition, lang |  | yes | src/museum/ui/voice.ts:16 |

### Walks and films

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `tour.stops` | Stops (guided tour) | as the code has it | exhibition |  | yes | src/museum/content/content.ts:90 |
| `tour.stops.id` | Id (guided tour) | its own in each | exhibition |  | yes | src/museum/config/amenities.ts:26 |
| `tour.stops.place` | Where one is (guided tour) | its own in each | exhibition, lang |  | yes | src/museum/config/tour.ts:31 |
| `tour.stops.title` | Title (guided tour) | its own in each | exhibition, lang |  | yes | src/museum/config/amenities.ts:56 |
| `tour.stops.text` | What is said (guided tour) | its own in each | exhibition, lang |  | yes | src/museum/config/objects.ts:299 |
| `tour.stops.view.x` | Stands at, east (guided tour) | its own in each | exhibition |  | yes | src/museum/config/amenities.ts:116 |
| `tour.stops.view.z` | Stands at, south (guided tour) | its own in each | exhibition |  | yes | src/museum/config/amenities.ts:53 |
| `tour.stops.view.yawDeg` | Looks towards (guided tour) | its own in each | exhibition |  | yes | src/museum/config/layout.ts:333 |
| `tour.stops.view.pitchDeg` | Looks up or down (guided tour) | its own in each | exhibition |  | yes | src/museum/config/museum.ts:145 |
| `tour.stops.dwellSec` | Stays (guided tour) | 11 | exhibition |  | yes | src/museum/tour/engine.ts:324 |
| `tour.stops.item.kind` | What it is about: kind (guided tour) | its own in each | exhibition |  | yes | src/museum/config/amenities.ts:57 |
| `tour.stops.item.id` | What it is about (guided tour) | its own in each | exhibition |  | yes | src/museum/config/amenities.ts:26 |
| `tour.stops.cue.time` | Hour from this stop on (guided tour) | its own in each | exhibition |  | yes | src/museum/tour/engine.ts:327 |
| `tour.stops.narrationAudio.en` | Recorded voice (guided tour) | its own in each | exhibition, lang |  | yes | src/museum/tour/engine.ts:123 |
| `walks.children` | Walk for children | not offered | museum, exhibition |  | yes | src/museum/tour/walks.ts:10 |
| `walks.short` | Short walk | not offered | museum, exhibition |  | yes | src/museum/tour/walks.ts:11 |
| `walks.scholars` | Walk for scholars | not offered | museum, exhibition |  | yes | src/museum/tour/walks.ts:12 |

### Map and menu

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `map.letters` | Size of the names on the map | 1 | museum, exhibition |  | yes | src/museum/ui/Minimap.tsx:89 |
| `map.size` | Size of the map | 1 | museum, exhibition |  | yes | src/museum/ui/Minimap.tsx:86 |
| `map.floor` | Colour of the rooms on the map | as made | museum, exhibition |  | yes | src/museum/ui/Minimap.tsx:87 |
| `map.here` | Colour of the visitor on the map | as made | museum, exhibition |  | yes | src/museum/ui/Minimap.tsx:88 |
| `map.indiaOutline` | Outline of India | as built |  |  | It is the outline of the Survey of India and is never changed. | src/museum/exhibits/indiaGeometry.ts:39 |

### Home page and door

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `introduction.kicker` | Line above the title (introduction) | A Virtual Exhibition | exhibition, lang |  | yes | src/museum/materials/wallGraphics.ts:189 |
| `introduction.title` | Title on the wall and at the door (introduction) | Hand Block Printing | exhibition, lang |  | yes | src/museum/materials/wallGraphics.ts:152 |
| `introduction.subtitle` | Line under the title (introduction) | Carved wood · pigment · cloth | exhibition, lang |  | yes | src/museum/materials/wallGraphics.ts:201 |
| `introduction.intro` | Introduction (introduction) | Every pattern in these galleries begins as a block of carved | exhibition, lang |  | yes | src/museum/materials/wallGraphics.ts:171 |
| `welcome.title` | Title of the welcome (welcome) | Welcome | exhibition, lang |  | yes | app/guide/page.tsx:275 |
| `welcome.body` | Welcome (welcome) | Follow the central passage to the galleries. Galleries A, B  | exhibition, lang |  | yes | app/guide/page.tsx:276 |
| `exhibitions.title` | Title (exhibition) | its own in each | museum |  | yes | src/museum/config/amenities.ts:56 |
| `exhibitions.subtitle` | Subtitle (exhibition) | its own in each | museum |  | yes | src/museum/config/infographics.ts:73 |
| `exhibitions.slug` | Web address (exhibition) | its own in each | museum |  | yes | src/museum/config/objects.ts:299 |
| `exhibitions.status` | Who can visit (exhibition) | its own in each | museum |  | yes | src/museum/content/exhibition.ts:14 |
| `exhibitions.sort` | Order in lists (exhibition) | its own in each | museum |  | yes | src/museum/content/artisans.ts:28 |
| `exhibitions.theme.accent` | Accent colour (exhibition) | the museum’s own colour | museum |  | yes | src/museum/content/content.ts:91 |
| `home.news` | Notice above everything | none | museum, exhibition, lang |  | yes | app/landing/homePage.ts:21 |
| `home.newsFrom` | Notice from | at once | museum, exhibition |  | yes | app/landing/homePage.ts:22 |
| `home.newsUntil` | Notice until | it is taken away | museum, exhibition |  | yes | app/landing/homePage.ts:22 |
| `home.newsLink` | The notice leads to | nowhere | museum, exhibition |  | yes | app/landing/homePage.ts:35 |
| `home.picture` | Picture at the top | the museum’s own film or picture | museum, exhibition, lang |  | yes | app/landing/homePage.ts:38 |
| `home.film` | Film at the top, where there is one | true | museum, exhibition, lang |  | yes | app/landing/homePage.ts:38 |
| `home.sections` | Sections, and their order | all, as made | museum, exhibition |  | yes | app/landing/homePage.ts:18 |
| `home.cards` | Cards of rooms, and their order | all, as made | museum, exhibition |  | yes | app/landing/homePage.ts:16 |
| `home.features` | Cards of what one can do, and their order | all, as made | museum, exhibition |  | yes | app/landing/homePage.ts:17 |
| `home.access` | List under “For everyone” | as made | museum, exhibition, lang |  | yes | app/landing/homePage.ts:30 |
| `front.skip` | Skip to content | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:3 |
| `front.sections` | Sections | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:4 |
| `front.menu.…` | 2 texts: “Open menu” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:5 |
| `front.brand` | Hand Block Printing — back to top | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:7 |
| `front.top` | Back to top | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:8 |
| `front.nav.…` | 5 texts: “The exhibition” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:9 |
| `front.enter.…` | 3 texts: “Enter the gallery” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:14 |
| `front.guide` | Accessible text guide | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:17 |
| `front.hero.…` | 2 texts: “Inside the virtual museum: the Craft Court, with carved blocks in a …” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:21 |
| `front.facts.…` | 5 texts: “Eight to explore” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:23 |
| `front.scroll` | Scroll | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:28 |
| `front.intro.…` | 5 texts: “Every pattern begins as a block of carved wood.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:29 |
| `front.expo.…` | 2 texts: “Also on view” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:34 |
| `front.spaces.…` | 3 texts: “Explore the spaces” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:37 |
| `front.space.…` | 24 texts: “Grand Atrium” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:40 |
| `front.exp.…` | 6 texts: “The experience” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:57 |
| `front.feature.…` | 24 texts: “A guided tour, room by room” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:63 |
| `front.visit.…` | 5 texts: “Plan your visit” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:80 |
| `front.step.…` | 9 texts: “Open the gallery” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:84 |
| `front.access.…` | 11 texts: “Accessibility & languages” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:94 |
| `front.iit` | IIT Kharagpur | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:106 |
| `front.open` | The galleries are open | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:107 |
| `front.foot.…` | 5 texts: “A virtual exhibition, presented by DC Handicrafts and IIT Kharagpur.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:109 |
| `front.copyright` | © {year} Hand Block Printing — A Virtual Exhibition | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/home.ts:114 |

### Bazaar

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `makers.name` | Name (maker) | its own in each | museum, work | lang | yes | src/museum/config/layout.ts:329 |
| `makers.cluster` | Village or cluster (maker) | its own in each | museum, work | lang | yes | src/museum/content/artisans.ts:14 |
| `makers.craft` | Craft (maker) | its own in each | museum, work | lang | yes | src/museum/config/panelTexts.ts:21 |
| `makers.bio` | Their story (maker) | its own in each | museum, work | lang | yes | src/museum/content/artisans.ts:16 |
| `makers.portrait` | Portrait (maker) | its own in each | museum, work |  | yes | src/museum/config/videos.ts:181 |
| `makers.contact` | Contact (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:19 |
| `makers.website` | Website (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:21 |
| `makers.shopUrl` | Where to buy (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:23 |
| `makers.commissionUrl` | Where to order a work (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:25 |
| `makers.verified` | Details are confirmed (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:26 |
| `makers.placeholder` | Stand-in, not shown to visitors (maker) | its own in each | museum, work |  | yes | src/museum/config/amenities.ts:43 |
| `makers.sort` | Order in lists (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:28 |

### Visitors

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `visit.film` | Flight on arrival | true | museum, exhibition |  | yes | src/museum/navigation/ArrivalFlight.tsx:62 |
| `visit.map` | Map at the start | wide | museum, exhibition |  | yes | src/museum/state/store.ts:108 |
| `visit.tour` | Buttons of the guided tour | true | museum, exhibition |  | yes | src/museum/ui/EntryScreen.tsx:347 |
| `visit.trail` | Trail for families and schools | true | museum, exhibition |  | yes | src/museum/trail/TrailUI.tsx:114 |
| `visit.photo` | Taking photographs | true | museum, exhibition |  | yes | src/museum/ui/HUD.tsx:284 |
| `visit.headset` | Headset | true | museum, exhibition |  | yes | src/museum/xr/XRButtons.tsx:36 |
| `visit.whole` | Button for the whole screen | true | museum, exhibition |  | yes | src/museum/ui/HUD.tsx:312 |
| `visit.hints` | Hints after entering | true | museum, exhibition |  | yes | src/museum/ui/HelpOverlay.tsx:126 |
| `ease.calm` | Calm motion from the start | false | museum, exhibition |  | yes | src/museum/a11y/A11yLayer.tsx:43 |
| `ease.contrast` | Strong contrast from the start | false | museum, exhibition |  | yes | src/museum/state/store.ts:113 |
| `ease.large` | Larger letters from the start | false | museum, exhibition |  | yes | src/museum/state/store.ts:113 |
| `visitors.comments` | Comments and guestbook | true | museum, exhibition |  | yes | src/museum/ui/Comments.tsx:56 |
| `visitors.commentsHeld` | Comments wait until somebody has read them | false | museum, exhibition |  | yes | src/server/handlers/comments.ts:77 |
| `visitors.commentsLongest` | Longest comment | 1000 | museum, exhibition |  | yes | src/museum/ui/Comments.tsx:57 |
| `visitors.badWords` | More words that are masked | none | museum, exhibition |  | yes | src/museum/live/chatFilter.ts:28 |
| `visitors.prints` | Visitors can hand in what they made | true | museum, exhibition |  | yes | src/server/handlers/prints.ts:151 |
| `visitors.printsShown` | How many of them hang in the museum | 24 | museum, exhibition |  | yes | src/server/handlers/prints.ts:186 |
| `visitors.live` | Visits together | true | museum, exhibition |  | yes | src/museum/live/config.ts:15 |
| `visitors.liveMost` | How many visitors one sees | 40 | museum, exhibition |  | yes | src/museum/live/config.ts:30 |
| `visitors.school` | Visits led by a guide of the museum | true | museum, exhibition |  | yes | src/museum/live/LivePanel.tsx:45 |
| `visitors.counting` | Visits are counted | true | museum, exhibition |  | yes | src/museum/analytics/tracker.ts:189 |
| `visitors.countingDays` | Days for which counts are kept | 0 | museum, exhibition |  | yes | src/server/handlers/curatorAnalytics.ts:322 |
| `visitors.answer` | Answers to comments | as built |  |  | It is done at each comment, on Visitors, and is not a value of the museum. | src/server/handlers/comments.ts:143 |
| `visitors.guidePage` | The museum as a page to read | as built |  |  | It is made from the rooms and works, so it follows every change by itself. | app/guide/guideData.ts:26 |

### Languages

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `languages.list` | Languages in the menu, and their order | all | museum, exhibition |  | yes | src/museum/i18n/core.ts:36 |
| `languages.start` | Language at the start | en | museum, exhibition |  | yes | src/museum/i18n/index.ts:117 |
| `languages.state` | State of each text: draft, or read by a person | as built |  |  | Whether a person has read a text is kept in Sutradhar, on Languages. The museum itself shows every text alike. | src/museum/i18n/core.ts:31 |
| `words.lang.…` | 3 texts: “Language” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:7 |
| `words.entry.…` | 36 texts: “Presented by” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:12 |
| `words.walk.…` | 3 texts: “Walk for children” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:19 |
| `words.hud.…` | 26 texts: “Exhibition controls” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:53 |
| `words.quality.…` | 7 texts: “Auto” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:81 |
| `words.time.…` | 11 texts: “Time of day” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:90 |
| `words.arrival.…` | 2 texts: “Skip” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:97 |
| `words.photo.…` | 14 texts: “Ray-trace” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:99 |
| `words.zone.…` | 26 texts: “Grand Atrium” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:113 |
| `words.map.…` | 8 texts: “Floor plan” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:141 |
| `words.rooms.…` | 2 texts: “{room}: closed at present” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:146 |
| `words.info.…` | 33 texts: “See also” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:148 |
| `words.help.…` | 38 texts: “Visitor guide” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:155 |
| `words.hint.…` | 7 texts: “Drag to look” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:194 |
| `words.prompt.…` | 2 texts: “Tap for details” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:203 |
| `words.kind.…` | 5 texts: “Textile” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:240 |
| `words.tour.…` | 26 texts: “Guided tour” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:247 |
| `words.auth.…` | 19 texts: “Visitor account” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:283 |
| `words.social.…` | 21 texts: “Account: {name}” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:302 |
| `words.comments.…` | 14 texts: “Visitor notes” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:317 |
| `words.live.…` | 36 texts: “Join the live gallery” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:335 |
| `words.inspect.…` | 9 texts: “Close 3D viewer” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:342 |
| `words.a11y.…` | 6 texts: “Now in {zone}.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:353 |
| `words.guide.…` | 17 texts: “Museum guide” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:361 |
| `words.site.…` | 4 texts: “Hand Block Printing” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:380 |
| `words.partners.…` | Presented by | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:383 |
| `words.unit.…` | 3 texts: “{n} mm” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:389 |
| `words.ago.…` | 3 texts: “just now” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:392 |
| `words.date.…` | {day} {month} {year} | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:395 |
| `words.month.…` | 12 texts: “January” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:396 |
| `words.stopped.…` | 5 texts: “Something went wrong while loading the gallery. Reloading usually fi…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:410 |
| `words.update.…` | 3 texts: “A new version of the museum is available.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:415 |
| `words.nogl.…` | 5 texts: “This exhibition is a 3D walkthrough and needs 3D graphics, which thi…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:418 |
| `words.said.…` | 31 texts: “Something went wrong. Please try again.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:425 |
| `words.share.…` | 11 texts: “Share” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:455 |
| `words.links.…` | 2 texts: “Links” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:466 |
| `words.maker.…` | 17 texts: “Meet the maker” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:468 |
| `words.expo.…` | 5 texts: “Exhibitions” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:475 |
| `words.look.…` | 14 texts: “Examine closely: {title}” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:478 |
| `words.trail.…` | 26 texts: “Find the motifs” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:494 |
| `words.vr.…` | 4 texts: “Enter VR” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:557 |
| `words.ar.…` | 8 texts: “View in your space” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:561 |
| `words.wall.…` | 7 texts: “A Map of Making” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:571 |
| `words.panel.…` | 10 texts: “THE CRAFT” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:575 |
| `words.exhibit.…` | Click to inspect in 3D | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:580 |
| `words.film.…` | 3 texts: “Portrait film” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:581 |
| `words.board.…` | 3 texts: “READING ROOM” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:584 |
| `words.sign.…` | Wayfinding | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:587 |
| `words.image.…` | IMAGE UNAVAILABLE | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:588 |
| `words.print.…` | 88 texts: “Print it yourself” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:603 |
| `words.page.…` | 3 texts: “Museum” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/pages.ts:3 |
| `words.label.…` | 14 texts: “QR label” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/more/pages.ts:27 |

### Search engines and sharing

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `search.title` | Title | the museum’s own title | museum, exhibition, lang |  | yes | app/gallery/[slug]/page.tsx:29 |
| `search.description` | Description | the museum’s own description | museum, exhibition, lang |  | yes | app/gallery/[slug]/page.tsx:30 |
| `search.picture` | Picture of a shared link | the museum’s own picture | museum, exhibition |  | yes | app/gallery/[slug]/page.tsx:31 |
| `search.found` | Search engines may list the museum | true | museum, exhibition |  | yes | src/server/sutradhar.ts:216 |
| `search.forward` | Old addresses that lead to new ones | none | museum, exhibition |  | yes | src/server/gone.ts:16 |

### Look

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `look.accent` | Colour of buttons and links | as made | museum, exhibition |  | yes | app/landing/homePage.ts:25 |
| `look.paper` | Colour of the panels | as made | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:10 |
| `look.ink` | Colour of the letters | as made | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:10 |
| `look.corners` | Roundness of corners | 1 | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:11 |
| `look.headings` | Letters of the headings | own | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:11 |
| `look.letters` | Letters of the text | own | museum, exhibition |  | yes | src/museum/sutradhar/look.ts:11 |
| `look.logo` | First logo | DC Handicrafts | museum, exhibition |  | yes | src/museum/ui/EntryScreen.tsx:262 |
| `look.logoSecond` | Second logo | IIT Kharagpur | museum, exhibition |  | yes | src/museum/ui/EntryScreen.tsx:271 |
| `look.address` | Address of the museum | as built |  |  | An address is bought and joined by people. | src/site.ts:8 |

## metal

### Works

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `sculptures.title` | Title (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/amenities.ts:14 |
| `sculptures.text` | Story (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/grandObjects/crafts.ts:132 |
| `sculptures.place` | Place (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/amenities.ts:126 |
| `sculptures.date` | Date (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/spectacleObjects/court.ts:113 |
| `sculptures.material` | Metal (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/artworks.ts:13 |
| `sculptures.confirmed` | These facts are confirmed (work) | its own in each | exhibition, work |  | yes | museum/src/server/handlers/market.ts:67 |
| `sculptures.model` | 3D model (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/exhibits.ts:15 |
| `sculptures.license` | Licence (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/grandObjects/crafts.ts:135 |
| `sculptures.credit` | Credit (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/grandObjects/crafts.ts:150 |
| `sculptures.source` | Link to the original (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/grandObjects/crafts.ts:135 |
| `sculptures.slot` | Stands at (work) | its own in each | exhibition, work |  | yes | museum/src/server/handlers/stone.ts:102 |
| `sculptures.height` | Height as shown (work) | its own in each | exhibition, work |  | yes | museum/src/museum/config/amenities.ts:19 |
| `sculptures.real` | Real height (work) | its own in each | exhibition, work |  | yes | museum/src/admin/pages/stone/PieceEditor.tsx:159 |
| `sculptures.turn` | Turn (work) | 0 | exhibition, work |  | yes | museum/src/metal/engine/works.ts:176 |
| `sculptures.visible` | On show (work) | its own in each | exhibition, work |  | yes | museum/src/server/pages.ts:25 |
| `sculptures.held` | On hold (work) | its own in each | exhibition, work |  | yes | museum/src/admin/pages/content/stamps.ts:29 |
| `sculptures.releaseNote` | Why the hold can be lifted (work) | its own in each | exhibition, work |  | yes | museum/src/admin/pages/stone/PieceEditor.tsx:181 |
| `sculptures.dims` | Measured size of the model (work) | its own in each |  |  | It is measured from the file of the model. Its size in the room is set with its scale. | museum/src/admin/MediaPicker.tsx:54 |
| `works.spoken` | Recording of its text | the voice of the device | work, lang |  | yes | museum/src/metal/sutradhar/shown.ts:103 |
| `works.lampStrength` | Strength of its lamp | 1 | museum, exhibition, work, hour |  | yes | museum/src/metal/sutradhar/light.ts:39 |
| `works.lampWarmth` | Warmth of its lamp | 0 | museum, exhibition, work, hour |  | yes | museum/src/metal/sutradhar/light.ts:39 |
| `works.finish` | Shine of its surface | 1 | museum, exhibition, work |  | yes | museum/src/metal/sutradhar/light.ts:52 |
| `works.tint` | Colour laid over its metal | as made | museum, exhibition, work |  | yes | museum/src/metal/sutradhar/light.ts:52 |
| `works.lamp` | Its lamp | true | museum, exhibition, work, hour |  | yes | museum/src/metal/sutradhar/light.ts:39 |
| `works.press` | What a press on it does | panel | museum, exhibition, work |  | yes | museum/src/metal/sutradhar/shown.ts:100 |
| `works.from` | Shown from | always | work |  | yes | museum/src/metal/sutradhar/shown.ts:91 |
| `works.until` | Shown until | always | work |  | yes | museum/src/metal/sutradhar/shown.ts:91 |
| `works.order` | Place in lists | 0 | work |  | yes | museum/src/metal/sutradhar/shown.ts:96 |
| `works.related` | Works that belong with it | none | work |  | yes | museum/src/metal/sutradhar/shown.ts:101 |
| `works.sale` | Where it can be bought | nowhere, or the bazaar of the museum | work |  | yes | museum/src/metal/sutradhar/shown.ts:102 |
| `pictures.focus` | Most important place of a picture | as made | work |  | yes | museum/src/metal/sutradhar/focus.ts:10 |
| `works.picture` | Picture of a work | as built |  |  | Works here are vessels, bells and figures in the round. Each shows its own model, and its small pictures are made from it. | museum/src/metal/content/types.ts:12 |
| `works.height` | Height at which it hangs or stands | as built |  |  | It rests on a stand of the building, whose shadow is drawn beforehand. Another stand, under “Stands at”, gives another height. | museum/src/metal/content/types.ts:12 |
| `works.stand` | What it stands on or hangs in | as built |  |  | The stands are part of the building, and their shadows are drawn beforehand. Another one is chosen under “Stands at” of the work. | museum/src/metal/content/types.ts:12 |
| `works.lampAngle` | Angle of its lamp | as built |  |  | The shadows a work throws on itself are drawn beforehand for the direction its lamp has now. From another side the light would fall through the metal. Its strength and warmth can be set. | museum/src/metal/engine/works.ts:55 |
| `works.labelSide` | Side on which its label stands | as built |  |  | No label stands in the room. The name comes up on the screen when one stands at the work, where nothing covers it. | museum/src/metal/ui/WorkLabel.tsx:37 |
| `works.labelSize` | Size of its label | as built |  |  | No label stands in the room; the name comes up on the screen. Larger letters are set for the whole museum under Visitors. | museum/src/metal/ui/WorkLabel.tsx:37 |
| `works.ahead` | How far ahead works are fetched | as built |  |  | The engine finds it by itself from the speed of the line, so that nothing unfinished is seen. | museum/src/metal/engine/works.ts:54 |

### Rooms

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `rooms.light` | Brightness of the room | 1 | museum, exhibition, room, hour |  | yes | museum/src/metal/sutradhar/light.ts:31 |
| `rooms.exposure` | Exposure of the picture | 1 | museum, exhibition, room, hour, quality |  | yes | museum/src/metal/engine/engine.ts:431 |
| `rooms.colour` | Warmth of the picture | 0 | museum, exhibition, room, hour |  | yes | museum/src/metal/sutradhar/light.ts:37 |
| `rooms.lamps` | Strength of the lamps on the works | 1 | museum, exhibition, room, hour |  | yes | museum/src/metal/sutradhar/light.ts:39 |
| `rooms.lampsWarmth` | Warmth of the lamps on the works | 0 | museum, exhibition, room, hour |  | yes | museum/src/metal/sutradhar/light.ts:39 |
| `rooms.sounds` | Loudness of the room’s own sounds | 1 | museum, exhibition, room, hour |  | yes | museum/src/metal/sound/index.ts:120 |
| `rooms.echo` | Echo of the room | 1 | museum, exhibition, room |  | yes | museum/src/metal/sound/index.ts:120 |
| `rooms.name` | Name of a room | its own name | room, lang |  | yes | museum/src/metal/i18n/core.ts:75 |
| `rooms.line` | The line under its name | its own line | room, lang |  | yes | museum/src/metal/i18n/core.ts:75 |
| `rooms.about` | What is told about a room | its own text | room, lang |  | yes | museum/src/metal/i18n/core.ts:75 |
| `rooms.spoken` | Recording of what is told about a room | the voice of the device | room, lang |  | yes | museum/src/metal/sutradhar/shown.ts:104 |
| `rooms.closed` | Rooms closed at present | none | museum, exhibition, quality |  | yes | museum/src/metal/sutradhar/pages.ts:12 |
| `rooms.arrive` | Where one arrives | as built | room |  | yes | museum/src/metal/sutradhar/shown.ts:38 |
| `rooms.turn` | Turned on arriving by | 0 | room |  | yes | museum/src/metal/sutradhar/shown.ts:38 |
| `rooms.order` | Order of the rooms in lists | as one walks | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:14 |
| `rooms.figures` | Figures of people outside the bell | false | museum, exhibition |  | yes | museum/src/metal/engine/folk.ts:7 |
| `rooms.doors` | Doors open or closed | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | museum/src/metal/world/plan.ts:144 |
| `rooms.signs` | Signs in a room | as built |  |  | They carry the name of the room they lead to and follow it when it is changed. | museum/src/metal/ui/Signs.ts:14 |
| `rooms.limits` | Where one can walk | as built |  |  | It follows from the walls and the works. A work that is moved moves its own limit. | museum/src/metal/world/collide.ts:14 |
| `rooms.building` | Shape and size of the rooms | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | museum/src/metal/world/plan.ts:29 |
| `rooms.walls` | Colour and matter of walls and floors | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | museum/src/metal/engine/metal.ts:46 |

### Sky and weather

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `sky.sun` | Brightness round the sun | 1 | museum, exhibition, hour |  | yes | museum/src/metal/sutradhar/light.ts:74 |
| `sky.sunset` | Glow of the evening | 1 | museum, exhibition, hour |  | yes | museum/src/metal/sutradhar/light.ts:74 |
| `sky.clouds` | Veil of cloud over the sky | 0 | museum, exhibition, hour |  | yes | museum/src/metal/sutradhar/light.ts:74 |
| `sky.wind` | Speed of the clouds below | 1 | museum, exhibition | hour, room | yes | museum/src/metal/sutradhar/light.ts:74 |
| `sky.place` | Whose sun is shown | visitor | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:75 |
| `sky.lat` | Place set here: north | 22.32 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:75 |
| `sky.lon` | Place set here: east | 87.31 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:75 |
| `sky.moon` | Size of the moon | 1 | museum, exhibition |  | yes | museum/src/metal/sutradhar/light.ts:74 |
| `sky.moonPhase` | Phase of the moon | full | museum, exhibition |  | yes | museum/src/metal/sutradhar/light.ts:74 |
| `sky.rain` | Visitors may choose rain and storm | true | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:77 |
| `sky.weather` | Weather a visit begins with | clear | museum, exhibition |  | yes | museum/src/metal/ui/session.ts:155 |
| `sky.hourChoice` | Visitors may choose the hour | as built |  |  | Every visitor may choose day, evening or night, always. The hour a visit begins in can be set. | museum/src/metal/ui/Menus.tsx:81 |
| `sky.hours` | Which hours there are | as built |  |  | Day, evening and night. The light of each is drawn beforehand, so another hour needs a new drawing by the workshop. | museum/src/metal/ui/Menus.tsx:81 |
| `sky.night` | How dark the night is | as built |  |  | The light of the night is drawn beforehand. “Brightness of the room” holds for every hour. | museum/src/metal/engine/hours.ts:62 |
| `sky.stormChance` | Chance of a storm in a visit | only when a visitor asks for it |  |  | A storm comes only when a visitor asks for it. | museum/src/metal/sky/sun.ts:6 |

### Walking and camera

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `walking.speed` | Speed of walking | 3.1 | museum, exhibition |  | yes | museum/src/metal/world/body.ts:103 |
| `walking.run` | Speed of running | 5.9 | museum, exhibition |  | yes | museum/src/metal/world/body.ts:103 |
| `walking.eyes` | Height of the eyes | 1.62 | museum, exhibition |  | yes | museum/src/metal/engine/visitor.ts:70 |
| `walking.soft` | Softness of turning | 1 | museum, exhibition |  | yes | museum/src/metal/engine/visitor.ts:272 |
| `walking.click` | A click on the floor walks there | true | museum, exhibition |  | yes | museum/src/metal/engine/visitor.ts:153 |
| `walking.ripple` | Ripples where one clicked | true | museum, exhibition |  | yes | museum/src/metal/engine/walkto.ts:132 |
| `walking.look` | Speed of looking round | 1 | museum, exhibition |  | yes | museum/src/metal/engine/pad.ts:18 |
| `walking.turnKeys` | Speed of turning with the arrow keys | 1.6 | museum, exhibition |  | yes | museum/src/metal/engine/visitor.ts:253 |
| `walking.wide` | How much one sees at once | 60 | museum, exhibition |  | yes | museum/src/metal/engine/visitor.ts:284 |
| `walking.jump` | Jumping | true | museum, exhibition |  | yes | museum/src/metal/engine/visitor.ts:255 |
| `walking.gong` | Speed of the gong that carries visitors | 1 | museum, exhibition |  | yes | museum/src/metal/engine/engine.ts:419 |
| `walking.still` | Less movement from the start | false | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:22 |
| `walking.touch` | The stick on a telephone | true | museum, exhibition |  | yes | museum/src/metal/ui/Help.tsx:44 |
| `walking.buzz` | Trembling of the telephone | true | museum, exhibition |  | yes | museum/src/metal/engine/buzz.ts:7 |
| `walking.headsetTurn` | Turning in a headset | steps | museum, exhibition |  | yes | museum/src/metal/xr/rig.ts:62 |
| `walking.distance` | Distance kept from walls and works | as built |  |  | Narrow doors and ways are measured for this body: another width shuts some of them. | museum/src/metal/world/body.ts:8 |
| `walking.way` | How the way to a place is found | as built |  |  | A safety limit of the engine: finding the way must not hold the picture. | museum/src/metal/world/way.ts:9 |

### Quality

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `quality.start` | Quality at the start | auto | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:52 |
| `quality.startPhone` | Quality at the start on telephones | auto | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:52 |
| `quality.finest` | Ultra can be chosen | true | museum, exhibition |  | yes | museum/src/metal/ui/Menus.tsx:39 |
| `quality.glow` | Glow of bright things | 1 | museum, exhibition, quality |  | yes | museum/src/metal/engine/post.ts:48 |
| `quality.sharp` | Sharpness | 1 | museum, exhibition, quality |  | yes | museum/src/metal/sutradhar/light.ts:58 |
| `quality.grade` | Contrast of the picture | 1 | museum, exhibition, quality |  | yes | museum/src/metal/sutradhar/light.ts:60 |
| `quality.shadows` | Shadows of the sun | as built |  |  | The shadows are drawn beforehand and cost nothing while one walks, so leaving them out would make the picture poorer and nothing faster. | museum/src/metal/engine/engine.ts:57 |
| `quality.mirrors` | Reflections | as built |  |  | Metal is seen by what it reflects: without it every work would look like clay. What it reflects is drawn beforehand and is the same at each level. | museum/src/metal/engine/engine.ts:57 |
| `quality.levels` | What else each level holds | as built |  |  | Shadow sheets, samples and the count of lamps are measured on slow computers; other numbers can empty the memory of a telephone. | museum/src/metal/engine/engine.ts:57 |

### Sound

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `sound.on` | Sound is on when one enters | true | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:22 |
| `sound.all` | Loudness of everything | 1 | museum, exhibition |  | yes | museum/src/metal/sound/index.ts:123 |
| `sound.steps` | Footsteps | 1 | museum, exhibition, room |  | yes | museum/src/metal/sound/index.ts:120 |
| `sound.wind` | Wind | 1 | museum, exhibition, room, hour |  | yes | museum/src/metal/sound/index.ts:120 |
| `sound.bells` | Bells, cymbals and the gong | 1 | museum, exhibition, room |  | yes | museum/src/metal/sound/index.ts:120 |
| `sound.crickets` | Crickets at night | 1 | museum, exhibition, room | hour | yes | museum/src/metal/sound/index.ts:120 |
| `sound.rain` | Rain | 1 | museum, exhibition, room, hour |  | yes | museum/src/metal/sound/index.ts:120 |
| `sound.thunder` | Thunder | 1 | museum, exhibition, room, hour |  | yes | museum/src/metal/sound/index.ts:120 |
| `sound.work` | Tools and fire of the workshop | 1 | museum, exhibition, room, hour |  | yes | museum/src/metal/games/kit.ts:110 |
| `sound.guide` | The film and the guided walk begin with a voice | false | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:22 |
| `sound.pace` | Speed of the voice | 1 | museum, exhibition, lang |  | yes | museum/src/metal/sound/narration.ts:19 |
| `sound.voice` | Which voice speaks | any | museum, exhibition, lang |  | yes | museum/src/metal/sound/voices.ts:8 |
| `sound.captions` | What is heard is written, from the start | false | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:22 |
| `sound.captionStay` | How long such a line stays | 4 | museum, exhibition |  | yes | museum/src/metal/sound/captions.ts:33 |
| `sound.echo` | Visitors may hear their own voice in the gong | true | museum, exhibition | room | yes | museum/src/metal/sutradhar/pages.ts:39 |
| `sound.hush` | How far everything falls while somebody speaks | 1 | museum, exhibition |  | yes | museum/src/metal/sound/index.ts:328 |
| `sound.quietHours` | When it is quiet | as built |  |  | No hour is quieter than another here; at night the crickets come to it. The loudness of each room can be set. | museum/src/metal/sound/index.ts:24 |

### Walks and films

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `film.stops` | Stops (film) | as the code has it | exhibition |  | yes | museum/src/metal/engine/film.ts:103 |
| `film.stops.t` | At (film) | its own in each | exhibition |  | yes | museum/src/museum/config/grandObjects/crafts.ts:16 |
| `film.stops.p` | Camera (film) | its own in each | exhibition |  | yes | museum/src/museum/config/diyas.ts:49 |
| `film.stops.l` | Looks at (film) | its own in each | exhibition |  | yes | museum/src/server/handlers/deepzoom.ts:185 |
| `film.stops.say` | Spoken line (film) | its own in each | exhibition |  | yes | museum/src/admin/pages/stone/FilmEditor.tsx:44 |
| `film.stops.hour` | Hour turns to (film) | its own in each | exhibition |  | yes | museum/src/metal/engine/film.ts:135 |
| `film.stops.sky` | Weather turns to (film) | its own in each | exhibition |  | yes | museum/src/metal/engine/film.ts:135 |
| `film.stops.cut` | Jumps here, without a way (film) | its own in each | exhibition |  | yes | museum/src/metal/engine/film.ts:127 |
| `film.stops.gong` | The gong stands at (film) | its own in each | exhibition |  | yes | museum/src/metal/content/course.ts:26 |
| `film.stops.strike` | The gong is struck (film) | its own in each | exhibition |  | yes | museum/src/metal/engine/film.ts:203 |
| `walks.on` | Offer the guided tour | true | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:38 |
| `walks.main` | The short tour: its stops, and their order | all, as made | museum, exhibition |  | yes | museum/src/metal/tour/stops.ts:33 |
| `walks.long` | The long tour: its stops | every ring, as made | museum, exhibition |  | yes | museum/src/metal/tour/long.ts:29 |
| `walks.stay.link` | Least time at this stop: The last link | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.chain` | Least time at this stop: The Chain | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.gate` | Least time at this stop: The gate with the cymbals | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.hollow` | Least time at this stop: The hollow under the bell | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.copper` | Least time at this stop: The Copper Bell | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.round` | Least time at this stop: The Round | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.gong` | Least time at this stop: The gong | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.images` | Least time at this stop: The images | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.steps` | Least time at this stop: The steps | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.leaves` | Least time at this stop: The leaves before the dancer | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.stay.dancer` | Least time at this stop: The dancer | 0 | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:80 |
| `walks.voice.link` | Recording for this stop: The last link | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.chain` | Recording for this stop: The Chain | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.gate` | Recording for this stop: The gate with the cymbals | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.hollow` | Recording for this stop: The hollow under the bell | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.copper` | Recording for this stop: The Copper Bell | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.round` | Recording for this stop: The Round | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.gong` | Recording for this stop: The gong | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.ride` | Recording for this stop: Up on the gong | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.images` | Recording for this stop: The images | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.steps` | Recording for this stop: The steps | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.leaves` | Recording for this stop: The leaves before the dancer | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.voice.dancer` | Recording for this stop: The dancer | the recording of its room, or the voice of the device | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/shown.ts:81 |
| `walks.first` | Another walk: its stops | none | museum, exhibition |  | yes | museum/src/metal/tour/walks.ts:8 |
| `walks.firstName` | Another walk: its name | it is not offered without a name | museum, exhibition, lang |  | yes | museum/src/metal/tour/walks.ts:8 |
| `walks.second` | A second walk: its stops | none | museum, exhibition |  | yes | museum/src/metal/tour/walks.ts:9 |
| `walks.secondName` | A second walk: its name | it is not offered without a name | museum, exhibition, lang |  | yes | museum/src/metal/tour/walks.ts:9 |
| `walks.third` | A third walk: its stops | none | museum, exhibition |  | yes | museum/src/metal/tour/walks.ts:10 |
| `walks.thirdName` | A third walk: its name | it is not offered without a name | museum, exhibition, lang |  | yes | museum/src/metal/tour/walks.ts:10 |
| `walks.film` | Offer the film | true | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:38 |
| `walks.aloft` | Offer the view from above | true | museum, exhibition |  | yes | museum/src/metal/aloft/lift.ts:13 |
| `walks.views` | High places to look down from | both | museum, exhibition |  | yes | museum/src/metal/aloft/Aloft.tsx:35 |
| `walks.moments` | Moments shown in the help | all | museum, exhibition |  | yes | museum/src/metal/ui/Menus.tsx:168 |
| `walks.photoPlaces` | Good views for photographs | all | museum, exhibition |  | yes | museum/src/metal/ui/framed.ts:12 |

### Games, stations, workshop

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `games.passport` | The passport and its seals | true | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:38 |
| `games.stamps` | Seals of the passport | all | museum, exhibition |  | yes | museum/src/metal/ui/passport.ts:8 |
| `games.trail` | Trail for families and schools | true | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:38 |
| `games.order` | Order of games and stations | as built |  |  | They are listed as one meets them on the way through the rooms. | museum/src/metal/ui/Todo.tsx:12 |

### Map and menu

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `map.open` | Map at the start | wide | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:47 |
| `map.view` | The map at first sight | dial | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:22 |
| `map.letters` | Size of the names on the map | 1 | museum, exhibition |  | yes | museum/src/metal/ui/Map.tsx:77 |
| `map.label` | Short name of a room on the map | its own short name | room, lang |  | yes | museum/src/metal/sutradhar/shown.ts:33 |
| `map.colours` | Colour of the rooms on the map | as made | museum, exhibition |  | yes | museum/src/metal/sutradhar/look.ts:9 |
| `map.here` | Colour of the visitor on the map | as made | museum, exhibition |  | yes | museum/src/metal/sutradhar/look.ts:9 |
| `map.span` | How much the small map shows | 1 | museum, exhibition |  | yes | museum/src/metal/ui/Map.tsx:61 |
| `map.menu` | Entries of the side panel, and their order | all | museum, exhibition |  | yes | museum/src/metal/ui/Panel.tsx:68 |
| `map.side` | The side panel | true | museum, exhibition |  | yes | museum/src/metal/ui/Help.tsx:33 |
| `map.hints` | Hints after entering | true | museum, exhibition |  | yes | museum/src/metal/ui/Hud.tsx:134 |
| `map.indiaOutline` | Outline of India | as built |  |  | It is the outline of the Survey of India and is never changed. | museum/src/metal/world/indiaGeometry.ts:1 |

### Home page and door

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `opening.hour` | The hour a visit begins in (opening hour) | gold | exhibition |  | yes | museum/src/metal/ui/StoneApp.tsx:110 |
| `introduction.title` | Title on the first page (introduction) | its own in each | exhibition |  | yes | museum/app/page.tsx:62 |
| `introduction.subtitle` | Line under the title (introduction) | its own in each | exhibition |  | yes | museum/app/page.tsx:62 |
| `introduction.intro` | Introduction of the guide (introduction) | its own in each | exhibition |  | yes | museum/app/guide/page.tsx:27 |
| `exhibitions.title` | Title (exhibition) | its own in each | museum |  | yes | museum/src/museum/config/amenities.ts:14 |
| `exhibitions.subtitle` | Subtitle (exhibition) | its own in each | museum |  | yes | museum/src/museum/config/infographics.ts:253 |
| `exhibitions.slug` | Web address (exhibition) | its own in each | museum |  | yes | museum/src/museum/config/grandObjects/crafts.ts:66 |
| `exhibitions.status` | Who can visit (exhibition) | its own in each | museum |  | yes | museum/src/museum/content/exhibition.ts:9 |
| `exhibitions.sort` | Order in lists (exhibition) | its own in each | museum |  | yes | museum/src/museum/content/artisans.ts:14 |
| `home.news` | Notice above everything | none | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:48 |
| `home.newsFrom` | Notice from | at once | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:48 |
| `home.newsUntil` | Notice until | it is taken away | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:48 |
| `home.newsLink` | The notice leads to | nowhere | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:51 |
| `home.picture` | Picture at the top | the great bell above the clouds | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:49 |
| `home.film` | Film at the top | true | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:52 |
| `home.sections` | What stands over the picture, and in what order | all, as made | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:52 |
| `home.page` | Sections, and their order | all, as made | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:49 |
| `home.cards` | Cards of rooms, and their order | all, in their groups | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:54 |
| `home.features` | Cards of what one can do, and their order | all, in their groups | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:55 |
| `home.tips` | Tips while the museum loads | all | museum, exhibition, lang |  | yes | museum/src/metal/ui/Threshold.tsx:78 |
| `home.credits` | Page of credits | as built |  |  | It is made from the sources and licences of the works; those are set at each work. | museum/app/credits/page.tsx:26 |
| `home.privacy` | Page of what the museum keeps | as built |  |  | It says what the program does. Words that differ from it would be untrue, so it changes with the program. | museum/app/privacy/page.tsx:11 |
| `front.nav.…` | 6 texts: “The bell” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.enter` | Enter the bell | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.watch` | Watch the film | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.tour` | Take the guided tour | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.textGuide` | Accessible text guide | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.skip` | Skip to content | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.menuOpen` | Open menu | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.menuClose` | Close menu | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.sections` | Sections | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.language` | Language | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.top` | Back to top | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.scroll` | Scroll | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.facts.…` | 6 texts: “{n}, nearly all scanned from the real object” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.about.…` | 5 texts: “A bell you can walk into.” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:748 |
| `front.spaces.…` | 6 texts: “Explore the rooms” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.rooms.…` | 3 texts: “High above the clouds you cross a bridge between two chains, and the…” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.exp.…` | 9 texts: “The experience” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.features.…` | 26 texts: “The gate is a pair of great cymbals. The left one carries a map of I…” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.visit.…` | 12 texts: “Plan your visit” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.access.…` | 9 texts: “Accessibility & languages” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.close.…` | 6 texts: “Presented by” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.foot.…` | 7 texts: “Visit” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/sutradhar/pages.ts:57 |
| `front.picture.…` | 48 texts: “Picture: The Chain” and so on | as in the museum | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:57 |

### Bazaar

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `listings.title` | Title (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/museum/config/amenities.ts:14 |
| `listings.description` | Description (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/museum/config/artworks.ts:16 |
| `listings.category` | Kind (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/admin/pages/stone/market/MarketPage.tsx:11 |
| `listings.piece` | Work in the collection (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/museum/config/objects.ts:204 |
| `listings.photos` | Photographs (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/admin/pages/stone/market/ListingEditor.tsx:55 |
| `listings.photos.src` | Photograph (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/museum/config/videos.ts:11 |
| `listings.photos.alt` | What it shows, in words (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/museum/config/amenities.ts:22 |
| `listings.price.minor` | Price, in the smallest coin (paise, cents) (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/server/handlers/market.ts:232 |
| `listings.price.currency` | Currency (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/server/handlers/market.ts:232 |
| `listings.guide` | The price is only a guide (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/museum/config/spectacleObjects/rooms.ts:233 |
| `listings.availability` | Availability (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/server/handlers/orders.ts:53 |
| `listings.leadTime` | Lead time (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/admin/pages/stone/market/ListingEditor.tsx:65 |
| `listings.material` | Metal (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/museum/config/artworks.ts:13 |
| `listings.size` | Size (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/museum/config/grandObjects/crafts.ts:272 |
| `listings.confirmed` | The workshop has confirmed the metal and the size (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/server/handlers/market.ts:67 |
| `listings.maker` | Maker (listing in the bazaar) | its own in each | museum, work |  | yes | museum/src/museum/config/grandObjects/installations.ts:410 |
| `makers.name` | Name (maker) | its own in each | museum, work |  | yes | museum/src/museum/config/artworks.ts:42 |
| `makers.cluster` | Village or cluster (maker) | its own in each | museum, work |  | yes | museum/src/museum/content/artisans.ts:4 |
| `makers.craft` | Craft (maker) | its own in each | museum, work |  | yes | museum/src/museum/config/grandObjects/crafts.ts:87 |
| `makers.bio` | Their story (maker) | its own in each | museum, work |  | yes | museum/src/museum/content/artisans.ts:6 |
| `makers.portrait` | Portrait (maker) | its own in each | museum, work |  | yes | museum/src/museum/content/artisans.ts:7 |
| `makers.contact` | Contact (maker) | its own in each | museum, work |  | yes | museum/src/museum/content/artisans.ts:8 |
| `makers.website` | Website (maker) | its own in each | museum, work |  | yes | museum/src/museum/content/artisans.ts:9 |
| `makers.shopUrl` | Where to buy (maker) | its own in each | museum, work |  | yes | museum/src/museum/content/artisans.ts:10 |
| `makers.commissionUrl` | Where to order a work (maker) | its own in each | museum, work |  | yes | museum/src/museum/content/artisans.ts:11 |
| `makers.verified` | Details are confirmed (maker) | its own in each | museum, work |  | yes | museum/src/museum/content/artisans.ts:12 |
| `makers.placeholder` | Stand-in, not shown to visitors (maker) | its own in each | museum, work |  | yes | museum/src/museum/config/artworks.ts:34 |
| `makers.sort` | Order in lists (maker) | its own in each | museum, work |  | yes | museum/src/museum/content/artisans.ts:14 |
| `bazaar.on` | The bazaar is open | true | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:17 |
| `bazaar.order` | Place of a thing on the shelf | 0 | work |  | yes | museum/src/server/handlers/market.ts:61 |
| `bazaar.categories` | Kinds of goods to choose from | all | museum, exhibition |  | yes | museum/src/metal/market/Panel.tsx:40 |
| `bazaar.orders` | What can be ordered to be made | all | museum, exhibition |  | yes | museum/src/metal/market/Panel.tsx:40 |
| `bazaar.stones` | Materials to choose from | all | museum, exhibition |  | yes | museum/src/metal/market/Panel.tsx:40 |
| `bazaar.finishes` | Surfaces to choose from | all | museum, exhibition |  | yes | museum/src/metal/market/Panel.tsx:40 |
| `bazaar.tallest` | Greatest height that can be ordered | 300 | museum, exhibition |  | yes | museum/src/metal/market/Panel.tsx:40 |
| `bazaar.delivery` | Words on delivery and payment | Nothing is paid here. Send what you are interested in, and the workshop replies with price and delivery. | museum, exhibition |  | yes | museum/src/metal/market/Panel.tsx:40 |
| `bazaar.paying` | Paying | as built |  |  | Money is for people: no payment is started or changed from here. | museum/src/metal/market/pay.ts:13 |

### Visitors

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `visitors.comments` | Guest book | true | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:70 |
| `visitors.commentsHeld` | Entries wait until somebody has read them | true | museum, exhibition |  | yes | museum/src/server/handlers/comments.ts:66 |
| `visitors.commentsLongest` | Longest entry | 1000 | museum, exhibition |  | yes | museum/src/metal/ui/GuestBook.tsx:11 |
| `visitors.badWords` | More words that are masked | none | museum, exhibition |  | yes | museum/src/metal/live-visitors/protocol.ts:45 |
| `visitors.enquiries` | Enquiries to the bazaar | true | museum, exhibition |  | yes | museum/src/metal/market/Panel.tsx:40 |
| `visitors.share` | Cards and links to send | true | museum, exhibition |  | yes | museum/src/metal/sutradhar/shown.ts:67 |
| `visitors.photo` | Taking photographs | true | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:39 |
| `visitors.live` | Visits together | true | museum, exhibition |  | yes | museum/src/metal/live-visitors/live.ts:15 |
| `visitors.liveMost` | How many visitors one sees | 40 | museum, exhibition |  | yes | museum/src/metal/live-visitors/lights.ts:31 |
| `visitors.school` | Visits led by a guide of the museum | true | museum, exhibition |  | yes | museum/src/metal/live-visitors/Panels.tsx:13 |
| `visitors.contrast` | Strong contrast from the start | false | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:22 |
| `visitors.large` | Larger letters from the start | false | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:22 |
| `visitors.labels` | Name of the work one stands at | true | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:22 |
| `visitors.counting` | Visits are counted | true | museum, exhibition |  | yes | museum/src/metal/ui/StoneApp.tsx:114 |
| `visitors.countingDays` | Days for which counts are kept | 0 | museum, exhibition |  | yes | museum/src/server/handlers/curatorAnalytics.ts:261 |
| `visitors.answer` | Answers to comments | as built |  |  | It is done at each comment, on Visitors, and is not a value of the museum. | museum/src/server/handlers/comments.ts:122 |
| `visitors.prints` | Prints visitors make and hand in | as built |  |  | No visitor can make or hand in a print here: this museum has no printing table. | museum/src/server/handlers/prints.ts:13 |
| `visitors.guidePage` | The museum as a page to read | as built |  |  | It is made from the rooms and works, so it follows every change by itself. | museum/app/guide/page.tsx:20 |

### Languages

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `languages.list` | Languages in the menu, and their order | all | museum, exhibition |  | yes | museum/src/metal/i18n/core.ts:82 |
| `languages.start` | Language at the start | en | museum, exhibition |  | yes | museum/src/metal/ui/prefs.ts:18 |
| `languages.state` | State of the texts | made | museum, exhibition, lang |  | yes | museum/src/metal/i18n/core.ts:77 |
| `words.map.…` | 38 texts: “Plan of this floor. Choose a place to go there” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/museum/i18n/en.ts:166 |
| `words.plan.…` | 3 texts: “The bell, floor by floor” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/core.ts:71 |
| `words.gong.…` | 35 texts: “Strike” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/core.ts:71 |
| `words.door.…` | 7 texts: “A great bell to walk into. Below: what metal is. Above: what it is f…” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:7 |
| `words.account.…` | 23 texts: “Works I kept” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:14 |
| `words.again.…` | 8 texts: “Take me there” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:16 |
| `words.entry.…` | 19 texts: “The Great Bell” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:17 |
| `words.room.…` | 6 texts: “Bringing in the whole room” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:23 |
| `words.hour.…` | 10 texts: “Live” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:42 |
| `words.hud.…` | 21 texts: “Museum controls” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:43 |
| `words.quality.…` | 7 texts: “Auto” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:63 |
| `words.floor.…` | 24 texts: “The Fire” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:76 |
| `words.half.…` | 2 texts: “East half” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:100 |
| `words.shut.…` | 2 texts: “Not open yet” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:102 |
| `words.gate.…` | 2 texts: “This floor cannot be fetched just now. The museum keeps trying.” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:104 |
| `words.way.…` | 11 texts: “Way up in the west wall” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:106 |
| `words.bell.…` | 3 texts: “Strike the bell” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:131 |
| `words.cymbals.…` | 2 texts: “Touch the cymbals” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:134 |
| `words.voice.…` | 6 texts: “Strike the near gong” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:135 |
| `words.note.…` | 8 texts: “Sa” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:142 |
| `words.help.…` | 40 texts: “Visitor guide” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:152 |
| `words.hint.…` | 10 texts: “to look” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:187 |
| `words.more.…` | 21 texts: “Vibration” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:200 |
| `words.prompt.…` | 3 texts: “Press [E] or click for details” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:202 |
| `words.photo.…` | 21 texts: “Photo mode · [Enter] to capture · [Esc] to leave” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:205 |
| `words.panel.…` | 8 texts: “The museum” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:211 |
| `words.sky.…` | 4 texts: “Weather” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:219 |
| `words.torch.…` | 2 texts: “Carry a lamp” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:223 |
| `words.trouble.…` | 10 texts: “This browser cannot draw the museum” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:226 |
| `words.canvas.…` | The museum in three dimensions. Arrow keys and W, A, S, D move you; … | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:236 |
| `words.bar.…` | 5 texts: “Works” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:237 |
| `words.sun.…` | 5 texts: “Where the sun stands” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:248 |
| `words.near.…` | 3 texts: “Watch it being done” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:256 |
| `words.ours.…` | 6 texts: “Made for this museum to show how a vessel is raised; not a historica…” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:259 |
| `words.jump.…` | Jump | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:263 |
| `words.lamp.…` | 15 texts: “More light” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:264 |
| `words.keys.…` | 5 texts: “Jump” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:268 |
| `words.film.…` | 6 texts: “Play” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:270 |
| `words.work.…` | 19 texts: “Read” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:276 |
| `words.sheet.…` | 2 texts: “Close” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:322 |
| `words.count.…` | 8 texts: “1 work” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:325 |
| `words.works.…` | 11 texts: “The works” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:335 |
| `words.todo.…` | 7 texts: “To do” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:346 |
| `words.station.…` | 3 texts: “Laying out the tools” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:353 |
| `words.pass.…` | 14 texts: “Your passport” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:356 |
| `words.mark.…` | 18 texts: “Founders’ marks” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:377 |
| `words.tip.…` | 8 texts: “Stand in one of the eight bells and press B. It is struck, and the b…” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:395 |
| `words.lang.…` | 2 texts: “This translation is a first draft, made by machine. No fluent reader…” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:404 |
| `words.link.…` | Link copied | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:423 |
| `words.card.…` | 25 texts: “A card to share” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:427 |
| `words.update.…` | 3 texts: “A new version of the museum is available.” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:448 |
| `words.book.…` | 13 texts: “Guest book” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:456 |
| `words.live.…` | 45 texts: “Other visitors” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:469 |
| `words.ar.…` | 10 texts: “See it in your own room” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:508 |
| `words.vr.…` | 5 texts: “Enter with a headset” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:518 |
| `words.guide.…` | 15 texts: “The museum as a page” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:525 |
| `words.shared.…` | 13 texts: “Step {n} of {all}” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:540 |
| `words.walk.…` | 22 texts: “Guided tour” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:553 |
| `words.tour.…` | 13 texts: “You stand on the last link of the chain. Ahead hangs the great bell,…” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:575 |
| `words.closer.…` | 11 texts: “A close look” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:589 |
| `words.frame.…` | 12 texts: “Good views” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:600 |
| `words.trail.…` | 22 texts: “Find the animals” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:619 |
| `words.heard.…` | 32 texts: “Sounds in words” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:641 |
| `words.sound.…` | 3 texts: “one small bell” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:673 |
| `words.aloft.…` | 6 texts: “Seen from above” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:676 |
| `words.expo.…` | Exhibitions | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:682 |
| `words.staff.…` | 16 texts: “Curators’ tools” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:683 |
| `words.land.…` | 10 texts: “A great bell hangs above the clouds. You cross a chain and walk in. …” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:699 |
| `words.hall.…` | 7 texts: “The blowing engine that gave a furnace its wind” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:719 |
| `words.do.…` | 12 texts: “Walk up to the great bell” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:736 |
| `words.about.…` | 9 texts: “About this museum” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:748 |
| `words.credits.…` | 12 texts: “Credits and licences” and so on | as in the museum | museum, exhibition, lang |  | yes | museum/src/metal/i18n/en.ts:757 |

### Search engines and sharing

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `search.title` | Title | the museum’s own title | museum, exhibition, lang |  | yes | museum/app/found.ts:10 |
| `search.description` | Description | the museum’s own description | museum, exhibition, lang |  | yes | museum/app/found.ts:10 |
| `search.picture` | Picture of a shared link | the museum’s own picture | museum, exhibition |  | yes | museum/app/found.ts:10 |
| `search.found` | Search engines may list the museum | true | museum, exhibition |  | yes | museum/app/found.ts:13 |
| `search.forward` | Old addresses that lead to new ones | none | museum, exhibition |  | yes | museum/src/server/gone.ts:17 |

### Look

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `look.accent` | Colour of buttons and links | as made | museum, exhibition |  | yes | museum/src/metal/sutradhar/look.ts:9 |
| `look.paper` | Colour of the panels | as made | museum, exhibition |  | yes | museum/src/metal/sutradhar/look.ts:9 |
| `look.ink` | Colour of the letters | as made | museum, exhibition |  | yes | museum/src/metal/sutradhar/look.ts:9 |
| `look.corners` | Roundness of corners | 1 | museum, exhibition |  | yes | museum/src/metal/sutradhar/look.ts:9 |
| `look.headings` | Letters of the headings | own | museum, exhibition |  | yes | museum/src/metal/sutradhar/look.ts:9 |
| `look.letters` | Letters of the text | own | museum, exhibition |  | yes | museum/src/metal/sutradhar/look.ts:9 |
| `look.logo` | First logo | DC Handicrafts | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:29 |
| `look.logoSecond` | Second logo | IIT Kharagpur | museum, exhibition |  | yes | museum/src/metal/sutradhar/pages.ts:29 |
| `look.address` | Address of the museum | as built |  |  | An address is bought and joined by people. | museum/src/site.ts:1 |

## stone

### Works

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `sculptures.title` | Title (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:32 |
| `sculptures.text` | Story (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/grandObjects/crafts.ts:190 |
| `sculptures.place` | Place (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:169 |
| `sculptures.date` | Date (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/spectacleObjects/court.ts:149 |
| `sculptures.material` | Material (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/artworks.ts:40 |
| `sculptures.confirmed` | These facts are confirmed (sculpture) | its own in each | exhibition, work |  | yes | src/stone/content/check.ts:76 |
| `sculptures.model` | 3D model (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/exhibits.ts:28 |
| `sculptures.license` | Licence (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/grandObjects/crafts.ts:193 |
| `sculptures.credit` | Credit (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/grandObjects/crafts.ts:208 |
| `sculptures.source` | Link to the original (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/grandObjects/crafts.ts:193 |
| `sculptures.slot` | Stands at (sculpture) | its own in each | exhibition, work |  | yes | src/stone/content/check.ts:72 |
| `sculptures.height` | Height as shown (sculpture) | its own in each | exhibition, work |  | yes | src/museum/config/amenities.ts:37 |
| `sculptures.real` | Real height (sculpture) | its own in each | exhibition, work |  | yes | src/stone/content/check.ts:35 |
| `sculptures.turn` | Turn (sculpture) | 0 | exhibition, work |  | yes | src/stone/engine/engine.ts:1029 |
| `sculptures.light` | Light (sculpture) | 1 | exhibition, work |  | yes | src/stone/engine/engine.ts:1991 |
| `sculptures.warmth` | Warmth of its light (sculpture) | the colour of the lamps in its room | exhibition, work |  | yes | src/stone/engine/engine.ts:1991 |
| `sculptures.polish` | Polish (sculpture) | 0.08 | exhibition, work |  | yes | src/stone/engine/engine.ts:1036 |
| `sculptures.tint` | Stone colour (sculpture) | the model’s own colours | exhibition, work |  | yes | src/stone/engine/engine.ts:1035 |
| `sculptures.visible` | On show (sculpture) | its own in each | exhibition, work |  | yes | src/stone/content/check.ts:76 |
| `sculptures.held` | On hold (sculpture) | its own in each | exhibition, work |  | yes | src/stone/content/check.ts:83 |
| `sculptures.releaseNote` | Why the hold can be lifted (sculpture) | its own in each | exhibition, work |  | yes | src/stone/content/check.ts:33 |
| `sculptures.dims` | Measured size of the model (sculpture) | its own in each |  |  | It is measured from the file of the model. Its size in the room is set with its scale. | src/stone/content/fit.ts:15 |
| `works.title` | Its title in one language | the title of the work, translated where the museum has it | work, lang |  | yes | src/stone/i18n/core.ts:136 |
| `works.text` | Its text in one language | the text of the work, translated where the museum has it | work, lang |  | yes | src/stone/i18n/core.ts:136 |
| `works.spoken` | Recording of its text | the voice of the device | work, lang |  | yes | src/stone/sutradhar/shown.ts:84 |
| `works.lamp` | Its lamp | true | museum, exhibition, work, hour |  | yes | src/stone/sutradhar/light.ts:58 |
| `works.press` | What a press on it does | panel | museum, exhibition, work |  | yes | src/stone/sutradhar/shown.ts:81 |
| `works.from` | Shown from | always | work |  | yes | src/stone/sutradhar/shown.ts:72 |
| `works.until` | Shown until | always | work |  | yes | src/stone/sutradhar/shown.ts:72 |
| `works.order` | Place in lists | 0 | work |  | yes | src/stone/sutradhar/shown.ts:77 |
| `works.related` | Works that belong with it | none | work |  | yes | src/stone/sutradhar/shown.ts:82 |
| `works.sale` | Where it can be bought | nowhere, or the bazaar of the museum | work |  | yes | src/stone/sutradhar/shown.ts:83 |
| `pictures.focus` | What stays in sight when a picture is cut to fit | as made, mostly the middle | work |  | yes | src/stone/sutradhar/focus.ts:12 |
| `works.picture` | Picture of a work | as built |  |  | Works here are figures in the round. Each shows its own model, and its small pictures are made from it. | src/stone/content/types.ts:12 |
| `works.height` | Height at which it hangs or stands | as built |  |  | It rests on a stand of the building, whose shadow is drawn beforehand. Another stand, under “Stands at”, gives another height. | src/stone/content/types.ts:12 |
| `works.stand` | What it stands on or hangs in | as built |  |  | The stands are part of the building, and their shadows are drawn beforehand. Another one is chosen under “Stands at” of the work. | src/stone/content/types.ts:12 |
| `works.lampAngle` | Angle of its lamp | as built |  |  | An oil flame shines to all sides: there is no beam that could be wider or narrower. Its strength and warmth can be set. | src/stone/engine/alight.ts:19 |
| `works.labelSide` | Side on which its label stands | as built |  |  | No label stands in the room. The name comes up on the visitor’s own screen, always at the same place. | src/stone/engine/panels.ts:16 |
| `works.labelSize` | Size of its label | as built |  |  | No label stands in the room. The name comes up on the visitor’s own screen, and its letters follow “Larger letters from the start”. | src/stone/engine/panels.ts:16 |
| `works.ahead` | How far ahead works are fetched | as built |  |  | The engine finds it by itself from the speed of the line, so that nothing unfinished is seen. | src/stone/engine/ahead.ts:10 |

### Rooms

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `rooms.light` | Brightness of the room | 1 | museum, exhibition, room, hour |  | yes | src/stone/sutradhar/light.ts:21 |
| `rooms.exposure` | Exposure of the picture | 1 | museum, exhibition, room, hour, quality |  | yes | src/stone/sutradhar/light.ts:65 |
| `rooms.colour` | Warmth of the picture | 0 | museum, exhibition, room, hour |  | yes | src/stone/sutradhar/light.ts:65 |
| `rooms.haze` | Haze | 1 | museum, exhibition, room, hour |  | yes | src/stone/sutradhar/light.ts:68 |
| `rooms.lamps` | Strength of the lamps on the works | 1 | museum, exhibition, room, work, hour |  | yes | src/stone/sutradhar/light.ts:58 |
| `rooms.lampsWarmth` | Warmth of the lamps on the works | 0 | museum, exhibition, room, work, hour |  | yes | src/stone/sutradhar/light.ts:58 |
| `rooms.decorLamps` | Strength of the oil lamps | 1 | museum, exhibition, room, hour |  | yes | src/stone/sutradhar/light.ts:21 |
| `rooms.sounds` | Loudness of the room’s own sounds | 1 | museum, exhibition, room, hour |  | yes | src/stone/sound/captions.ts:19 |
| `rooms.echo` | Echo of the room | 1 | museum, exhibition, room |  | yes | src/stone/sound/index.ts:207 |
| `rooms.name` | Name of a room | its own name | room, lang |  | yes | src/stone/i18n/core.ts:150 |
| `rooms.line` | The line under its name | its own line | room, lang |  | yes | src/stone/i18n/core.ts:150 |
| `rooms.about` | What is told about a room | its own text | room, lang |  | yes | src/stone/i18n/core.ts:150 |
| `rooms.sign` | What the boards beside its doors say | the name of the room they lead to | room, lang |  | yes | src/stone/sutradhar/shown.ts:21 |
| `rooms.spoken` | Recording of what is told about a room | the voice of the device | room, lang |  | yes | src/stone/sutradhar/shown.ts:85 |
| `rooms.closed` | Rooms closed at present | none | museum, exhibition, hour, quality |  | yes | src/stone/sutradhar/pages.ts:11 |
| `rooms.arrive` | Where one arrives | as built | room |  | yes | src/stone/sutradhar/shown.ts:26 |
| `rooms.turn` | Turned on arriving by | 0 | room |  | yes | src/stone/sutradhar/shown.ts:26 |
| `rooms.order` | Order of the rooms in lists | as one walks | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:13 |
| `rooms.water` | Waves on the water | 1 | museum, exhibition |  | yes | src/stone/sutradhar/light.ts:94 |
| `rooms.life` | Pigeons, birds and fish | true | museum, exhibition, room, hour |  | yes | src/stone/sutradhar/light.ts:62 |
| `rooms.doors` | Doors open or closed | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/stone/world/plan.ts:52 |
| `rooms.limits` | Where one can walk | as built |  |  | It follows from the walls and the works. A work that is moved moves its own limit. | src/stone/world/collide.ts:14 |
| `rooms.building` | Shape and size of the rooms | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/stone/world/base.ts:13 |
| `rooms.walls` | Colour and matter of walls and floors | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/stone/engine/shaders.ts:588 |
| `rooms.benches` | Benches | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/stone/world/north.ts:270 |
| `rooms.ornament` | Painted and carved ornament | as built |  |  | It is part of the building: the walls, the shadows and the light are drawn beforehand, so it needs a new drawing by the workshop. | src/stone/world/plan.ts:49 |

### Sky and weather

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `sky.sun` | Strength of the direct sun and moon | 1 | museum, exhibition, hour |  | yes | src/stone/sutradhar/light.ts:75 |
| `sky.sunset` | Colour of the evening sun | 1 | museum, exhibition |  | yes | src/stone/sutradhar/light.ts:75 |
| `sky.night` | Light of the night | 1 | museum, exhibition |  | yes | src/stone/sutradhar/light.ts:75 |
| `sky.moon` | Size of the moon | 1 | museum, exhibition |  | yes | src/stone/engine/engine.ts:767 |
| `sky.moonPhase` | Phase of the moon | made | museum, exhibition |  | yes | src/stone/engine/moon.ts:43 |
| `sky.clouds` | Clouds | 0 | museum, exhibition, hour |  | yes | src/stone/engine/clouds.ts:208 |
| `sky.rain` | Visitors may choose rain | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:44 |
| `sky.rainStrength` | Strength of the rain | 1 | museum, exhibition |  | yes | src/stone/engine/rain.ts:108 |
| `sky.storm` | Visitors may choose a storm | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:44 |
| `sky.lightning` | Lightning in the storm | true | museum, exhibition |  | yes | src/stone/engine/storm.ts:52 |
| `sky.lightningGap` | Shortest time between two flashes | 8 | museum, exhibition |  | yes | src/stone/engine/storm.ts:29 |
| `sky.hourChoice` | Visitors may choose the hour | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:44 |
| `sky.hours` | Hours to choose from | all three | museum, exhibition |  | yes | src/stone/sutradhar/shown.ts:33 |
| `sky.place` | The visitor’s own place, by permission | true | museum, exhibition |  | yes | src/stone/ui/daylight.ts:26 |
| `sky.home` | Place whose sun is shown when none is known | clock | museum, exhibition |  | yes | src/stone/ui/daylight.ts:11 |
| `sky.stormChance` | Chance of a storm in a visit | only when a visitor asks for it |  |  | A storm comes only when a visitor asks for it, in this release. One that nobody asked for could hold the picture for about a second on a slow computer. A clock for it may come in an update. | src/stone/sound/storm.ts:37 |
| `sky.stormLength` | Length of a storm | until the visitor chooses another sky |  |  | The visitor who asked for the storm also ends it, in this release: it stays until they choose another sky. A length of its own may come in an update, together with a storm that comes by itself. | src/stone/sound/storm.ts:24 |

### Walking and camera

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `walking.speed` | Speed of walking | 3.1 | museum, exhibition |  | yes | src/stone/world/body.ts:127 |
| `walking.run` | Speed of running | 5.9 | museum, exhibition |  | yes | src/stone/world/body.ts:127 |
| `walking.eyes` | Height of the eyes | 1.66 | museum, exhibition |  | yes | src/stone/engine/engine.ts:408 |
| `walking.soft` | Softness of turning | 1 | museum, exhibition |  | yes | src/stone/engine/visitor.ts:297 |
| `walking.click` | A click on the floor walks there | true | museum, exhibition |  | yes | src/stone/engine/visitor.ts:150 |
| `walking.ripple` | Ripples where one clicked | true | museum, exhibition |  | yes | src/stone/engine/walkto.ts:126 |
| `walking.look` | Speed of looking round | 1 | museum, exhibition |  | yes | src/stone/engine/pad.ts:24 |
| `walking.turnKeys` | Speed of turning with the arrow keys | 1.6 | museum, exhibition |  | yes | src/stone/engine/visitor.ts:263 |
| `walking.wide` | How much one sees at once | 60 | museum, exhibition |  | yes | src/stone/engine/visitor.ts:311 |
| `walking.jump` | Jumping | true | museum, exhibition |  | yes | src/stone/engine/visitor.ts:265 |
| `walking.swim` | Swimming and diving | true | museum, exhibition, room |  | yes | src/stone/engine/visitor.ts:291 |
| `walking.ride` | Speed of the rise to a high place | 1 | museum, exhibition |  | yes | src/stone/aloft/lift.ts:20 |
| `walking.still` | Less movement from the start | false | museum, exhibition |  | yes | src/stone/ui/prefs.ts:21 |
| `walking.touch` | The stick on a telephone | true | museum, exhibition |  | yes | src/stone/ui/Help.tsx:43 |
| `walking.buzz` | Trembling of the telephone | true | museum, exhibition |  | yes | src/stone/engine/buzz.ts:8 |
| `walking.headsetTurn` | Turning in a headset | steps | museum, exhibition |  | yes | src/stone/xr/rig.ts:80 |
| `walking.distance` | Distance kept from walls and works | as built |  |  | Narrow doors and ways are measured for this body: another width shuts some of them. | src/stone/world/body.ts:12 |
| `walking.way` | How the way to a place is found | as built |  |  | A safety limit of the engine: finding the way must not hold the picture. | src/stone/world/way.ts:16 |

### Quality

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `quality.start` | Quality at the start | auto | museum, exhibition |  | yes | src/stone/ui/prefs.ts:49 |
| `quality.startPhone` | Quality at the start on telephones | auto | museum, exhibition |  | yes | src/stone/ui/prefs.ts:49 |
| `quality.finest` | Ultra can be chosen | true | museum, exhibition |  | yes | src/stone/ui/Menus.tsx:43 |
| `quality.mirrors` | Mirrors in the water | true | museum, exhibition, quality |  | yes | src/stone/sutradhar/light.ts:87 |
| `quality.glow` | Glow of bright things | 1 | museum, exhibition, quality |  | yes | src/stone/engine/post.ts:104 |
| `quality.sharp` | Sharpness | 1 | museum, exhibition, quality |  | yes | src/stone/sutradhar/light.ts:87 |
| `quality.grade` | Contrast of the picture | 1 | museum, exhibition, quality |  | yes | src/stone/sutradhar/light.ts:91 |
| `quality.shadows` | Shadows of the sun | as built |  |  | The shadow is what shows the carving. Each level of quality already has the finest one its graphics memory holds. | src/stone/engine/engine.ts:109 |
| `quality.levels` | What else each level holds | as built |  |  | Shadow sheets, samples and the count of lamps are measured on slow computers; other numbers can empty the memory of a telephone. | src/stone/engine/engine.ts:109 |
| `quality.pause` | Rest while nobody moves | as built |  |  | A safety limit of the engine: it saves the battery and is not seen. | src/stone/engine/engine.ts:108 |

### Sound

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `sound.on` | Sound is on when one enters | true | museum, exhibition |  | yes | src/stone/ui/prefs.ts:21 |
| `sound.all` | Loudness of everything | 1 | museum, exhibition |  | yes | src/stone/sound/index.ts:333 |
| `sound.steps` | Footsteps | 1 | museum, exhibition, room |  | yes | src/stone/sound/index.ts:309 |
| `sound.water` | Falling and lapping water | 1 | museum, exhibition, hour |  | yes | src/stone/sound/captions.ts:23 |
| `sound.wind` | Wind | 1 | museum, exhibition, room, hour |  | yes | src/stone/sound/captions.ts:24 |
| `sound.birds` | Birds | 1 | museum, exhibition, hour |  | yes | src/stone/sound/captions.ts:25 |
| `sound.crickets` | Crickets at night | 1 | museum, exhibition, hour |  | yes | src/stone/sound/captions.ts:26 |
| `sound.rain` | Rain | 1 | museum, exhibition, hour |  | yes | src/stone/sound/captions.ts:21 |
| `sound.thunder` | Thunder | 1 | museum, exhibition, hour |  | yes | src/stone/sound/captions.ts:22 |
| `sound.work` | Tools of the workshop | 1 | museum, exhibition, hour |  | yes | src/stone/sound/index.ts:330 |
| `sound.guide` | The film and the guided walk begin with a voice | false | museum, exhibition |  | yes | src/stone/ui/prefs.ts:21 |
| `sound.pace` | Speed of the voice | 1 | museum, exhibition, lang |  | yes | src/stone/sound/narration.ts:26 |
| `sound.voice` | Which voice speaks | any | museum, exhibition, lang |  | yes | src/stone/sound/voices.ts:8 |
| `sound.captions` | What is heard is written, from the start | false | museum, exhibition |  | yes | src/stone/ui/prefs.ts:21 |
| `sound.captionStay` | How long such a line stays | 4 | museum, exhibition |  | yes | src/stone/sound/captions.ts:53 |
| `sound.hush` | How far rain, thunder and crickets fall while a story is read | 1 | museum, exhibition |  | yes | src/stone/sound/index.ts:207 |
| `sound.quietHours` | Hours without the rooms’ own sounds | none | museum, exhibition |  | yes | src/stone/sound/captions.ts:19 |

### Walks and films

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `film.stops` | Stops (film) | as the code has it | exhibition |  | yes | src/stone/engine/film.ts:27 |
| `film.stops.t` | At (film) | its own in each | exhibition |  | yes | src/museum/config/grandObjects/crafts.ts:57 |
| `film.stops.p` | Camera (film) | its own in each | exhibition |  | yes | src/museum/config/diyas.ts:78 |
| `film.stops.l` | Looks at (film) | its own in each | exhibition |  | yes | src/stone/content/film.ts:9 |
| `film.stops.say` | Spoken line (film) | its own in each | exhibition |  | yes | src/stone/content/film.ts:9 |
| `film.stops.id` | Lasting name of the line (film) | its own in each |  |  | The museum gives it, once for all: the translations of the line are kept under it. | src/stone/i18n/core.ts:171 |
| `film.stops.hour` | Hour turns to (film) | its own in each | exhibition |  | yes | src/stone/engine/film.ts:42 |
| `walks.on` | Offer the guided tour | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:42 |
| `walks.main` | The guided tour: its stops, and their order | as made, all | museum, exhibition |  | yes | src/stone/tour/stops.ts:17 |
| `walks.first` | Another walk: its stops | none | museum, exhibition |  | yes | src/stone/tour/walks.ts:11 |
| `walks.firstName` | Another walk: its name | it is not offered without a name | museum, exhibition, lang |  | yes | src/stone/tour/walks.ts:11 |
| `walks.second` | A second walk: its stops | none | museum, exhibition |  | yes | src/stone/tour/walks.ts:12 |
| `walks.secondName` | A second walk: its name | it is not offered without a name | museum, exhibition, lang |  | yes | src/stone/tour/walks.ts:12 |
| `walks.third` | A third walk: its stops | none | museum, exhibition |  | yes | src/stone/tour/walks.ts:13 |
| `walks.thirdName` | A third walk: its name | it is not offered without a name | museum, exhibition, lang |  | yes | src/stone/tour/walks.ts:13 |
| `walks.views` | High places to look down from | both | museum, exhibition |  | yes | src/stone/aloft/Aloft.tsx:35 |
| `walks.aloft` | Offer the view from above | true | museum, exhibition |  | yes | src/stone/aloft/lift.ts:13 |
| `walks.film` | Offer the film | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:42 |
| `walks.moments` | Moments shown in the help | all | museum, exhibition |  | yes | src/stone/ui/Menus.tsx:180 |
| `walks.photoPlaces` | Good views for photographs | all | museum, exhibition |  | yes | src/stone/ui/framed.ts:16 |
| `walks.filmLines` | The lines of the film in one language | {"1":"This palace is imagined. The stone carving inside it i | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:158 |
| `walks.makingFilms` | Speed of the demonstrations | 1 | museum, exhibition |  | yes | src/stone/making/core.ts:26 |
| `walks.stay.cleft` | Guided tour, seconds at “The Cleft” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.cleft` | Guided tour, recording at “The Cleft” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.court` | Guided tour, seconds at “Court of the Monolith” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.court` | Guided tour, recording at “Court of the Monolith” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.nandi` | Guided tour, seconds at “Nandi” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.nandi` | Guided tour, recording at “Nandi” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.sanctum` | Guided tour, seconds at “The Sanctum” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.sanctum` | Guided tour, recording at “The Sanctum” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.durga` | Guided tour, seconds at “Durga Slaying Mahisha” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.durga` | Guided tour, recording at “Durga Slaying Mahisha” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.ring` | Guided tour, seconds at “The Ambulatory” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.ring` | Guided tour, recording at “The Ambulatory” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.dancing-ganesha` | Guided tour, seconds at “Dancing Ganesha” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.dancing-ganesha` | Guided tour, recording at “Dancing Ganesha” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.workshop` | Guided tour, seconds at “The Workshop” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.workshop` | Guided tour, recording at “The Workshop” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.making-figure` | Guided tour, seconds at “Block to figure” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.making-figure` | Guided tour, recording at “Block to figure” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.words.making-figure` | Guided tour, what is told at “Block to figure” | the line of the demonstration | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:41 |
| `walks.stay.making-inlay` | Guided tour, seconds at “Stone set in stone” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.making-inlay` | Guided tour, recording at “Stone set in stone” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.words.making-inlay` | Guided tour, what is told at “Stone set in stone” | the line of the demonstration | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:41 |
| `walks.stay.quarry` | Guided tour, seconds at “The Quarry” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.quarry` | Guided tour, recording at “The Quarry” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.nave` | Guided tour, seconds at “The Nave” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.nave` | Guided tour, recording at “The Nave” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.gandhara-buddha` | Guided tour, seconds at “Seated Buddha” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.gandhara-buddha` | Guided tour, recording at “Seated Buddha” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.cosmic-buddha` | Guided tour, seconds at “Buddha Draped in Robes Portraying the Realms of Existence” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.cosmic-buddha` | Guided tour, recording at “Buddha Draped in Robes Portraying the Realms of Existence” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.marble` | Guided tour, seconds at “The White Gallery” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.marble` | Guided tour, recording at “The White Gallery” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.protective-spirit` | Guided tour, seconds at “Saluting Protective Spirit” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.protective-spirit` | Guided tour, recording at “Saluting Protective Spirit” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.opus-sectile` | Guided tour, seconds at “Floor in Cut Marble” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.opus-sectile` | Guided tour, recording at “Floor in Cut Marble” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.lotus` | Guided tour, seconds at “The Lotus Court” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.lotus` | Guided tour, recording at “The Lotus Court” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.bazaar` | Guided tour, seconds at “The Bazaar” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.bazaar` | Guided tour, recording at “The Bazaar” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.elephant` | Guided tour, seconds at “Elephant in Openwork” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.elephant` | Guided tour, recording at “Elephant in Openwork” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.hall` | Guided tour, seconds at “Hall of Pillars” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.hall` | Guided tour, recording at “Hall of Pillars” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.temple-wall` | Guided tour, seconds at “Outer Wall, Bhoga Nandeeshwara Temple” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.temple-wall` | Guided tour, recording at “Outer Wall, Bhoga Nandeeshwara Temple” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.amaravati` | Guided tour, seconds at “Drum Slab from Amaravati” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.amaravati` | Guided tour, recording at “Drum Slab from Amaravati” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.moon` | Guided tour, seconds at “Court of the Moon” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.moon` | Guided tour, recording at “Court of the Moon” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.star` | Guided tour, seconds at “The Star Chamber” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.star` | Guided tour, recording at “The Star Chamber” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.sun-stone` | Guided tour, seconds at “The Aztec Calendar Stone” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.sun-stone` | Guided tour, recording at “The Aztec Calendar Stone” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.stepwell` | Guided tour, seconds at “The Descent” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.stepwell` | Guided tour, recording at “The Descent” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.high-cross` | Guided tour, seconds at “High Cross, Drumcliff South” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.high-cross` | Guided tour, recording at “High Cross, Drumcliff South” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.cells` | Guided tour, seconds at “The Nine Cells” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.cells` | Guided tour, recording at “The Nine Cells” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.frieze` | Guided tour, seconds at “The Gallery of Reliefs” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.frieze` | Guided tour, recording at “The Gallery of Reliefs” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.ante` | Guided tour, seconds at “The Dark Room” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.ante` | Guided tour, recording at “The Dark Room” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.colossus` | Guided tour, seconds at “Court of the Colossus” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.colossus` | Guided tour, recording at “Court of the Colossus” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.dawn` | Guided tour, seconds at “Court of the Morning” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.dawn` | Guided tour, recording at “Court of the Morning” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.upper` | Guided tour, seconds at “The Upper Walk” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.upper` | Guided tour, recording at “The Upper Walk” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |
| `walks.stay.rim` | Guided tour, seconds at “The Rim” | 0 | museum, exhibition |  | yes | src/stone/tour/stops.ts:47 |
| `walks.voice.rim` | Guided tour, recording at “The Rim” | the recording of the room or the work, or the voice of the device | museum, exhibition, lang |  | yes | src/stone/tour/stops.ts:34 |

### Games, stations, workshop

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `games.on` | Games | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:17 |
| `games.order` | Which games, and their order | all | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:17 |
| `games.makings` | Which demonstrations, and their order | all | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:18 |
| `games.hunt` | The Mason’s Eye: how many works to find | 5 | museum, exhibition |  | yes | src/stone/games/hunt/store.ts:35 |
| `games.mendHard` | Mend: how near a piece must come | 1 | museum, exhibition |  | yes | src/stone/games/mend/scene.ts:69 |
| `games.mendFigures` | Mend: which figures | all | museum, exhibition |  | yes | src/stone/games/mend/Mend.tsx:15 |
| `games.inlay` | The Inlay Table: patterns to begin with | all | museum, exhibition |  | yes | src/stone/games/inlay/Inlay.tsx:41 |
| `games.carve` | Carve: depth of one stroke | 1 | museum, exhibition |  | yes | src/stone/games/carve/scene.ts:163 |
| `games.atlas` | Where in the World: works in one round | 6 | museum, exhibition |  | yes | src/stone/games/atlas/Atlas.tsx:12 |
| `games.trail` | Trail for families and schools | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:43 |
| `games.passport` | The passport and its seals | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:43 |
| `games.stamps` | Seals of the passport | all | museum, exhibition |  | yes | src/stone/ui/passport.ts:14 |

### Map and menu

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `map.open` | Map at the start | wide | museum, exhibition |  | yes | src/stone/ui/prefs.ts:44 |
| `map.letters` | Size of the names on the map | 1 | museum, exhibition |  | yes | src/stone/ui/Map.tsx:30 |
| `map.label` | Short name of a room on the map | its own short name | room, lang |  | yes | src/stone/ui/Map.tsx:68 |
| `map.colours` | Colour of the rooms on the map | as made | museum, exhibition |  | yes | src/stone/sutradhar/look.ts:9 |
| `map.here` | Colour of the visitor on the map | as made | museum, exhibition |  | yes | src/stone/sutradhar/look.ts:9 |
| `map.span` | How much the small map shows | 88 | museum, exhibition |  | yes | src/stone/ui/Map.tsx:28 |
| `map.menu` | Entries of the side panel, and their order | all | museum, exhibition |  | yes | src/stone/ui/Panel.tsx:73 |
| `map.side` | The side panel | true | museum, exhibition |  | yes | src/stone/ui/Help.tsx:32 |
| `map.india` | Names of places on the map of India in the court | true | museum, exhibition |  | yes | src/stone/engine/panels.ts:90 |
| `map.hints` | Hints after entering | true | museum, exhibition |  | yes | src/stone/ui/Hud.tsx:128 |
| `map.indiaOutline` | Outline of India | as built |  |  | It is the outline of the Survey of India and is never changed. | src/stone/world/indiaGeometry.ts:39 |

### Home page and door

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `opening.hour` | The hour a visit begins in (opening hour) | local | exhibition |  | yes | src/stone/ui/StoneApp.tsx:122 |
| `introduction.title` | Title on the first page (introduction) | its own in each | exhibition |  | yes | app/page.tsx:52 |
| `introduction.subtitle` | Line under the title (introduction) | its own in each | exhibition |  | yes | app/page.tsx:163 |
| `introduction.intro` | Introduction of the guide (introduction) | its own in each | exhibition |  | yes | app/guide/page.tsx:25 |
| `exhibitions.title` | Title (exhibition) | its own in each | museum |  | yes | src/museum/config/amenities.ts:32 |
| `exhibitions.subtitle` | Subtitle (exhibition) | its own in each | museum |  | yes | src/museum/config/infographics.ts:286 |
| `exhibitions.slug` | Web address (exhibition) | its own in each | museum |  | yes | src/museum/config/grandObjects/crafts.ts:109 |
| `exhibitions.status` | Who can visit (exhibition) | its own in each | museum |  | yes | src/museum/content/exhibition.ts:14 |
| `exhibitions.sort` | Order in lists (exhibition) | its own in each | museum |  | yes | src/museum/content/artisans.ts:28 |
| `home.news` | Notice above everything | none | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:53 |
| `home.newsFrom` | Notice from | at once | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:53 |
| `home.newsUntil` | Notice until | it is taken away | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:53 |
| `home.newsLink` | The notice leads to | nowhere | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:56 |
| `home.picture` | Picture at the top | the tower at evening | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:54 |
| `home.film` | Film at the top | true | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:57 |
| `home.sections` | Sections, and their order | all, as made | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:54 |
| `home.cards` | Cards of rooms, and their order | all, in their groups | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:59 |
| `home.features` | Cards of what one can do, and their order | all, in their groups | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:60 |
| `home.tips` | Tips while the museum loads | all | museum, exhibition, lang |  | yes | src/stone/ui/Threshold.tsx:88 |
| `home.credits` | Page of credits | as built |  |  | It is made from the sources and licences of the works; those are set at each work. | app/credits/page.tsx:44 |
| `home.privacy` | Page of what the museum keeps | as built |  |  | It says what the program does. Words that differ from it would be untrue, so it changes with the program. | app/privacy/page.tsx:11 |
| `front.nav.…` | 6 texts: “The mountain” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.enter` | Enter the mountain | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.watch` | Watch the film | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.tour` | Take the guided tour | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.textGuide` | Accessible text guide | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.skip` | Skip to content | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.menuOpen` | Open menu | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.menuClose` | Close menu | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.sections` | Sections | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.language` | Language | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.top` | Back to top | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.kicker` | A virtual museum of stone | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.sub` | A palace with nothing built in it. Somebody took the rest of the mou… | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.scroll` | Scroll | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.heroAlt` | Evening over the carved mountain: a waterfall, and small stairs goin… | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.facts.…` | 5 texts: “Sculptures” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.about.…` | 7 texts: “The mountain” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.spaces.…` | 8 texts: “Explore the rooms” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.rooms.…` | 21 texts: “You come in through a crack in the rock. It turns, and turns again, …” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.exp.…` | 13 texts: “The experience” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.features.…` | 58 texts: “The whole mountain at evening” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.visit.…` | 12 texts: “Plan your visit” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.access.…` | 10 texts: “Accessibility & languages” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.close.…` | 4 texts: “Presented by” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.foot.…` | 8 texts: “A virtual museum of stone, presented by DC Handicrafts and IIT Khara…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/sutradhar/pages.ts:62 |
| `front.picture.…` | 50 texts: “Picture: The Cleft” and so on | as in the museum | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:62 |

### Bazaar

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `listings.title` | Title (listing in the bazaar) | its own in each | museum, work |  | yes | src/museum/config/amenities.ts:32 |
| `listings.description` | Description (listing in the bazaar) | its own in each | museum, work |  | yes | src/museum/config/artworks.ts:43 |
| `listings.category` | Kind (listing in the bazaar) | its own in each | museum, work |  | yes | src/stone/market/rules.ts:47 |
| `listings.piece` | Piece in the collection (listing in the bazaar) | its own in each | museum, work |  | yes | src/museum/config/objects.ts:235 |
| `listings.photos` | Photographs (listing in the bazaar) | its own in each | museum, work |  | yes | src/stone/market/rules.ts:44 |
| `listings.photos.src` | Photograph (listing in the bazaar) | its own in each | museum, work |  | yes | src/museum/config/videos.ts:20 |
| `listings.photos.alt` | What it shows, in words (listing in the bazaar) | its own in each | museum, work |  | yes | src/museum/config/amenities.ts:40 |
| `listings.price.minor` | Price, in the smallest coin (paise, cents) (listing in the bazaar) | its own in each | museum, work |  | yes | src/stone/market/pay.ts:11 |
| `listings.price.currency` | Currency (listing in the bazaar) | its own in each | museum, work |  | yes | src/stone/market/pay.ts:13 |
| `listings.guide` | The price is only a guide (listing in the bazaar) | its own in each | museum, work |  | yes | src/museum/config/spectacleObjects/rooms.ts:274 |
| `listings.availability` | Availability (listing in the bazaar) | its own in each | museum, work |  | yes | src/stone/market/rules.ts:49 |
| `listings.leadTime` | Lead time (listing in the bazaar) | its own in each | museum, work |  | yes | src/stone/market/rules.ts:49 |
| `listings.material` | Stone (listing in the bazaar) | its own in each | museum, work |  | yes | src/museum/config/artworks.ts:40 |
| `listings.size` | Size (listing in the bazaar) | its own in each | museum, work |  | yes | src/museum/config/grandObjects/crafts.ts:393 |
| `listings.confirmed` | The workshop has confirmed the stone and the size (listing in the bazaar) | its own in each | museum, work |  | yes | src/stone/content/check.ts:76 |
| `listings.maker` | Maker (listing in the bazaar) | its own in each | museum, work |  | yes | src/museum/config/grandObjects/installations.ts:544 |
| `makers.name` | Name (maker) | its own in each | museum, work |  | yes | src/museum/config/artworks.ts:90 |
| `makers.cluster` | Village or cluster (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:14 |
| `makers.craft` | Craft (maker) | its own in each | museum, work |  | yes | src/museum/config/grandObjects/crafts.ts:132 |
| `makers.bio` | Their story (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:16 |
| `makers.portrait` | Portrait (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:18 |
| `makers.contact` | Contact (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:19 |
| `makers.website` | Website (maker) | its own in each | museum, work |  | yes | src/stone/market/parts.tsx:158 |
| `makers.shopUrl` | Where to buy (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:23 |
| `makers.commissionUrl` | Where to order a work (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:25 |
| `makers.verified` | Details are confirmed (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:26 |
| `makers.placeholder` | Stand-in, not shown to visitors (maker) | its own in each | museum, work |  | yes | src/museum/config/artworks.ts:79 |
| `makers.sort` | Order in lists (maker) | its own in each | museum, work |  | yes | src/museum/content/artisans.ts:28 |
| `bazaar.on` | The bazaar is open | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:20 |
| `bazaar.title` | The title of a thing in one language | its own title, translated where the museum has it | work, lang |  | yes | src/stone/i18n/core.ts:137 |
| `bazaar.text` | The text of a thing in one language | its own text, translated where the museum has it | work, lang |  | yes | src/stone/i18n/core.ts:137 |
| `bazaar.material` | The material of a thing in one language | its own, translated where the museum has it. Shown once the workshop has confirmed it | work, lang |  | yes | src/stone/i18n/core.ts:137 |
| `bazaar.size` | The size of a thing in one language | its own, translated where the museum has it. Shown once the workshop has confirmed it | work, lang |  | yes | src/stone/i18n/core.ts:137 |
| `bazaar.time` | How long a thing takes, in one language | its own, translated where the museum has it | work, lang |  | yes | src/stone/i18n/core.ts:137 |
| `bazaar.order` | Place of a thing on the shelf | 0 | work |  | yes | src/server/handlers/market.ts:96 |
| `bazaar.categories` | Kinds of goods to choose from | all | museum, exhibition |  | yes | src/stone/market/Panel.tsx:34 |
| `bazaar.orders` | What can be ordered to be made | all | museum, exhibition |  | yes | src/stone/market/Panel.tsx:34 |
| `bazaar.stones` | Stones to choose from | all | museum, exhibition |  | yes | src/stone/market/Panel.tsx:34 |
| `bazaar.finishes` | Surfaces to choose from | all | museum, exhibition |  | yes | src/stone/market/Panel.tsx:34 |
| `bazaar.tallest` | Greatest height that can be ordered | 300 | museum, exhibition |  | yes | src/stone/market/Panel.tsx:34 |
| `makers.spelled` | The name of a maker in one script | the name as it is written at the maker | work, lang |  | yes | src/stone/i18n/core.ts:138 |
| `makers.from` | Where a maker works, in one language | as it is written at the maker | work, lang |  | yes | src/stone/i18n/core.ts:138 |
| `makers.work` | The craft of a maker in one language | as it is written at the maker | work, lang |  | yes | src/stone/i18n/core.ts:138 |
| `makers.story` | The story of a maker in one language | as it is written at the maker | work, lang |  | yes | src/stone/i18n/core.ts:138 |
| `bazaar.paying` | Paying | as built |  |  | Money is for people: no payment is started or changed from here. | src/stone/market/pay.ts:15 |

### Visitors

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `visitors.comments` | Guest book | true | museum, exhibition |  | yes | src/server/handlers/comments.ts:45 |
| `visitors.commentsHeld` | Entries wait until somebody has read them | true | museum, exhibition |  | yes | src/server/handlers/comments.ts:73 |
| `visitors.commentsLongest` | Longest entry | 1000 | museum, exhibition |  | yes | src/server/handlers/comments.ts:66 |
| `visitors.badWords` | More words that are masked | none | museum, exhibition |  | yes | src/stone/live-visitors/protocol.ts:62 |
| `visitors.enquiries` | Enquiries to the bazaar | true | museum, exhibition |  | yes | src/stone/market/Panel.tsx:34 |
| `visitors.share` | Cards and links to send | true | museum, exhibition |  | yes | src/stone/sutradhar/shown.ts:57 |
| `visitors.photo` | Taking photographs | true | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:45 |
| `visitors.live` | Visits together | true | museum, exhibition |  | yes | src/server/handlers/live.ts:88 |
| `visitors.liveMost` | How many visitors one sees | 40 | museum, exhibition |  | yes | src/stone/live-visitors/lights.ts:34 |
| `visitors.school` | Visits led by a guide of the museum | true | museum, exhibition |  | yes | src/server/handlers/live.ts:88 |
| `visitors.contrast` | Strong contrast from the start | false | museum, exhibition |  | yes | src/stone/ui/prefs.ts:21 |
| `visitors.large` | Larger letters from the start | false | museum, exhibition |  | yes | src/stone/ui/prefs.ts:21 |
| `visitors.labels` | Name of the work one stands at | true | museum, exhibition |  | yes | src/stone/ui/prefs.ts:21 |
| `visitors.counting` | Visits are counted | true | museum, exhibition |  | yes | src/server/handlers/analytics.ts:116 |
| `visitors.countingDays` | Days for which counts are kept | 0 | museum, exhibition |  | yes | src/server/handlers/curatorAnalytics.ts:320 |
| `visitors.answer` | Answers to comments | as built |  |  | It is done at each comment, on Visitors, and is not a value of the museum. | src/server/handlers/comments.ts:140 |
| `visitors.prints` | Prints visitors make and hand in | as built |  |  | No visitor can make or hand in a print here: this museum has no printing table. | src/server/handlers/prints.ts:30 |
| `visitors.guidePage` | The museum as a page to read | as built |  |  | It is made from the rooms and works, so it follows every change by itself. | app/guide/page.tsx:18 |

### Languages

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `languages.list` | Languages in the menu, and their order | all | museum, exhibition |  | yes | src/stone/i18n/core.ts:165 |
| `languages.start` | Language at the start | en | museum, exhibition |  | yes | src/stone/ui/prefs.ts:17 |
| `languages.state` | State of the texts | made | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:160 |
| `languages.digits` | Figures | own | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:159 |
| `words.door.…` | 9 texts: “One mountain. Nothing in it was built; everything was taken away.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:4 |
| `words.account.…` | 23 texts: “Works I kept” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:13 |
| `words.again.…` | 10 texts: “Take me there” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:15 |
| `words.entry.…` | 16 texts: “A museum cut from one mountain” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:16 |
| `words.room.…` | 2 texts: “Bringing in this room, whole” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:20 |
| `words.works.…` | 12 texts: “Some sculptures could not be downloaded. Trying again” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:21 |
| `words.hour.…` | 10 texts: “Live” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:36 |
| `words.hud.…` | 21 texts: “Museum controls” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:47 |
| `words.quality.…` | 7 texts: “Auto” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:78 |
| `words.map.…` | 33 texts: “Map” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:177 |
| `words.help.…` | 41 texts: “Visitor guide” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:184 |
| `words.hint.…` | 10 texts: “to look” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:111 |
| `words.more.…` | 21 texts: “Vibration” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:124 |
| `words.prompt.…` | 3 texts: “Press [E] or click for details” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:236 |
| `words.photo.…` | 24 texts: “Photo mode · [Enter] to capture · [Esc] to leave” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:129 |
| `words.panel.…` | 10 texts: “The museum” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:156 |
| `words.sky.…` | 4 texts: “Weather” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:164 |
| `words.torch.…` | 2 texts: “Carry a lamp” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:168 |
| `words.trouble.…` | 10 texts: “This browser cannot draw the museum” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:173 |
| `words.canvas.…` | The museum in three dimensions. Arrow keys and W, A, S, D move you; … | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:184 |
| `words.bar.…` | 5 texts: “Works” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:185 |
| `words.sun.…` | 5 texts: “Where the sun stands” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:196 |
| `words.near.…` | 3 texts: “Watch it being done” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:204 |
| `words.stairs.…` | 2 texts: “Climb to the rim” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:207 |
| `words.swim.…` | [Space] to rise, [C] to dive | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:209 |
| `words.jump.…` | Jump | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:210 |
| `words.lamp.…` | 15 texts: “More light” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:211 |
| `words.keys.…` | 5 texts: “Jump and climb” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:215 |
| `words.film.…` | 6 texts: “Play” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:217 |
| `words.work.…` | 19 texts: “Read” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:224 |
| `words.sheet.…` | 2 texts: “Close” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:272 |
| `words.plan.…` | 3 texts: “The plan” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:274 |
| `words.count.…` | 4 texts: “1 work” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:277 |
| `words.todo.…` | 7 texts: “To do” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:291 |
| `words.station.…` | 3 texts: “Laying out the tools” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:298 |
| `words.pass.…` | 14 texts: “Your passport” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:302 |
| `words.mark.…` | 18 texts: “Masons’ marks” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:325 |
| `words.tip.…` | 8 texts: “Run off the edge of the moat. The water will catch you.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:343 |
| `words.link.…` | Link copied | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:370 |
| `words.card.…` | 5 texts: “A card to share” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:376 |
| `words.book.…` | 13 texts: “Guest book” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:404 |
| `words.live.…` | 45 texts: “Other visitors” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:418 |
| `words.ar.…` | 10 texts: “See it in your own room” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:458 |
| `words.vr.…` | 5 texts: “Enter with a headset” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:468 |
| `words.guide.…` | 15 texts: “The museum as a page” and so on | as in the museum | museum, exhibition, lang |  | yes | src/museum/i18n/en.ts:392 |
| `words.shared.…` | 13 texts: “Step {n} of {all}” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:492 |
| `words.way.…` | 3 texts: “There is no way there on foot. We go as near as we can.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:506 |
| `words.walk.…` | 19 texts: “Guided tour” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:509 |
| `words.closer.…` | 11 texts: “A close look” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:530 |
| `words.frame.…` | 20 texts: “Good views” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:542 |
| `words.heard.…` | 19 texts: “Sounds in words” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:569 |
| `words.trail.…` | 22 texts: “Find the animals” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:588 |
| `words.aloft.…` | 6 texts: “Seen from above” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:610 |
| `words.expo.…` | 4 texts: “Exhibitions” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:616 |
| `words.staff.…` | 16 texts: “Curators’ tools” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/en.ts:617 |
| `words.site.…` | 5 texts: “The Carved Mountain” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.language.…` | 3 texts: “Choose a language” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.update.…` | 3 texts: “A new version of the museum is available.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.city.…` | 10 texts: “Kolkata” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.wall.…` | 7 texts: “FIRST COURT · MAP WALL” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.place.…` | 15 texts: “Mathura” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.unit.…` | 3 texts: “{n} mm” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.date.…` | 2 texts: “{day} {month} {year}” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.month.…` | 12 texts: “January” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.game.…` | 11 texts: “Tools” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.atlas.…` | 22 texts: “Turn the globe and tap where you think this sculpture comes from. Th…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.carve.…` | 44 texts: “There is a figure inside, drawn in chalk. Drag to carve down to it: …” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.hunt.…` | 53 texts: “A close detail of one carving” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.inlay.…` | 68 texts: “Drag across the table, from the foot of a stone to its tip. It is cu…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.mend.…` | 35 texts: “Drag each piece to its place in the figure. Start from the base and …” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.making.…` | 12 texts: “The tools are being laid out…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.quarry.…` | 12 texts: “Read the stone” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.figure.…` | 14 texts: “Draw on the block” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.jali.…` | 12 texts: “Draw the circles” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.lathe.…` | 14 texts: “Fix the stone” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.parchin.…` | 14 texts: “Wash and draw” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.gold.…` | 14 texts: “A cup of jade” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.tool.…` | 52 texts: “Abrasive stones” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.market.…` | 79 texts: “Sculpture” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.basket.…` | 14 texts: “Your basket” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.wish.…` | 18 texts: “Choose a kind of piece, a stone, a size next to a person, a finish a…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.form.…` | 40 texts: “Write to the workshop” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.thanks.…` | 5 texts: “Thank you. The workshop has it.” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.pay.…` | 33 texts: “Payment” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/core.ts:145 |
| `words.page.…` | 9 texts: “Skip to the page” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/more/pages.ts:4 |
| `words.missing.…` | 4 texts: “Page not found” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/more/pages.ts:14 |
| `words.stopped.…` | 2 texts: “The museum stopped” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/more/pages.ts:18 |
| `words.maker.…` | 16 texts: “Maker not found” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/more/pages.ts:24 |
| `words.label.…` | 11 texts: “Label for {title}” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/more/pages.ts:41 |
| `words.credits.…` | 27 texts: “Who scanned the sculpture, photographed the stone and the sky, and s…” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/more/pages.ts:53 |
| `words.privacy.…` | 15 texts: “What the museum keeps” and so on | as in the museum | museum, exhibition, lang |  | yes | src/stone/i18n/more/pages.ts:81 |

### Search engines and sharing

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `search.title` | Title | the museum’s own title | museum, exhibition, lang |  | yes | app/found.ts:10 |
| `search.description` | Description | the museum’s own description | museum, exhibition, lang |  | yes | app/found.ts:10 |
| `search.picture` | Picture of a shared link | the museum’s own picture | museum, exhibition |  | yes | app/found.ts:10 |
| `search.found` | Search engines may list the museum | true | museum, exhibition |  | yes | app/found.ts:13 |
| `search.forward` | Old addresses that lead to new ones | none | museum, exhibition |  | yes | src/server/gone.ts:17 |

### Look

| Line | What | Now | Reaches | Still wanted | In Sutradhar | Code |
| --- | --- | --- | --- | --- | --- | --- |
| `look.accent` | Colour of buttons and links | as made | museum, exhibition |  | yes | src/stone/sutradhar/look.ts:9 |
| `look.paper` | Colour of the panels | as made | museum, exhibition |  | yes | src/stone/sutradhar/look.ts:9 |
| `look.ink` | Colour of the letters | as made | museum, exhibition |  | yes | src/stone/sutradhar/look.ts:9 |
| `look.corners` | Roundness of corners | 1 | museum, exhibition |  | yes | src/stone/sutradhar/look.ts:9 |
| `look.headings` | Letters of the headings | own | museum, exhibition |  | yes | src/stone/sutradhar/look.ts:9 |
| `look.letters` | Letters of the text | own | museum, exhibition |  | yes | src/stone/sutradhar/look.ts:9 |
| `look.logo` | First logo | DC Handicrafts | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:33 |
| `look.logoSecond` | Second logo | IIT Kharagpur | museum, exhibition |  | yes | src/stone/sutradhar/pages.ts:33 |
| `look.address` | Address of the museum | as built |  |  | An address is bought and joined by people. | src/site.ts:7 |
