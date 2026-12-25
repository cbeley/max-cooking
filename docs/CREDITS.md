# Credits for recorded sounds
The game's music is original. Its recorded instruments come from these libraries, all released under **CC0 1.0** (public domain dedication), checked 2026-12-13 in each repository's licence file or GitHub licence field. `tools/make-samples.py` downloads the single notes it needs, trims and shapes them, and writes `src/audio/samples.js` (about 156 seconds, one MP3 inside the script, about 1.65 MB in the build).

| Used for | Library | By | Source |
|---|---|---|---|
| Drums, cymbals, tambourine, shaker, congas, cowbell | Virtuosity Drums | Versilian Studios and Karoryfer Samples, drummer Austin McMahon | github.com/sfzinstruments/virtuosity_drums |
| Hand claps, finger snaps | Body Percussion | sfzinstruments | github.com/sfzinstruments/body_percussion |
| Electric bass | Black And Blue Basses | Karoryfer Samples | github.com/sfzinstruments/karoryfer.black-and-blue-basses |
| Double bass, plucked | Meatbass | Karoryfer Samples | github.com/sfzinstruments/karoryfer.meatbass |
| Electric guitar | Black And Green Guitars | Karoryfer Samples | github.com/sfzinstruments/karoryfer.black-and-green-guitars |
| Alto saxophone | Weresax | Karoryfer Samples | github.com/sfzinstruments/karoryfer.weresax |
| Ocarina, marimba, kettledrum, güiro, vibraslap; castanets (made from recordings of claves: only the first crack, and a second, softer crack 4.5 ms later, checked 2026-12-16); accordion (made from recordings of a harmonica: each note layered with two slightly detuned copies and a soft octave below) | Versilian Community Sample Library (VCSL), checked 2026-12-14 | Versilian Studios and contributors | github.com/sgossner/VCSL |
| Acoustic guitar; mandolin (made from the same notes: an octave higher, a shorter ring, two strings per note slightly apart, checked 2026-12-16) | Emilyguitar, checked 2026-12-14 | Karoryfer Samples | github.com/sfzinstruments/karoryfer.emilyguitar |
| Trumpet, muted trumpet, trombone, upright piano, violin section (checked 2026-12-16) | VS Chamber Orchestra: Community Edition | Versilian Studios (Sam Gossner, Simon Dalzell) | github.com/sgossner/VSCO-2-CE |

Everything else you hear is computed by the game.

## Fonts

Three small Latin subsets are built into the game file (src/app/fonts.js, made by `node tools/make-fonts.mjs` from assets/fonts), so lettering looks the same on every machine. All three are under the SIL Open Font License 1.1; the licence texts sit beside the font files in `assets/fonts`.

| Font | Used for | Authors | Source |
|---|---|---|---|
| Archivo Black | the big lettering (stands in for Arial Black) | The Archivo Black Project Authors (Omnibus-Type) | github.com/Omnibus-Type/ArchivoBlack |
| Nunito (ExtraBold) | the small rounded text | The Nunito Project Authors | github.com/googlefonts/nunito |
| Anton | the tall narrow lettering (stands in for Impact) | The Anton Project Authors | github.com/googlefonts/AntonFont |
