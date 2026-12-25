# The finale (MAX-179)

What happens after the last boss, in order:

1. The routed ending plays (story.js, `S.endings`), as before.
2. **THE PARTY**: one picture for the ending the road earned. The leads stand at the front, everyone else from the story cast stands behind the table, and the band plays on the riser once Max has met them. If he has not met them, a sign says THE BAND: BACK SOON. The caption, the leads and the prop on the table come from `MAX.CREDITS.party[endingId]`. SPACE moves on; after 11 s it moves on by itself.
3. **THE CREDITS**: about 80 s, to the concert song. The first time they cannot be skipped, only hurried with SPACE or FASTER. After that, ESC or SKIP leaves. The CREDITS button on ENDINGS plays them again.
4. **THE END / WHO WANTS SECONDS?**: what is open now: endless, the other endings, chapter replay, the credits again.
5. The title. If the reunion concert is waiting, the town instead, so the concert starts there.

The upgrade draft and the map are no longer the last thing the player sees. The old ending fell through to them (ui.js `onward`), which is why the client landed on a silent map.

## Adding to the credits

Everything lives in `src/content/credits.js`:

- A worker is `crew('The Role who did the funny thing', 'what / they / built')`.
- A cast member is `{ cast: id, line }`. They are drawn with their full-body figure, or with the stage portrait if they have no figure.
- Update `numbers` with the game.
- Never write a real name, an email, a path or an id. `tests/unit/credits.test.js` checks for these.
- The R-word is spelled R*CCOONS on purpose: the making-of page counts that word in the source code.
