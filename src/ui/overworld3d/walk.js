// FIVE STOVE STREET's plan (MAX-126): where the kitchens and the shifts stand, as the town map draws them. No drawing, no DOM.
// One street, one picture: five kitchens in a row, each with two plates on the pavement (shifts 1 and 2) and its front door (the boss).
// Nobody walks here any more (MAX-191): PAPER TOWN walks the 3D square (hood.js) and maps each stop onto it.

export const LANE = 618; // the middle of the street
export const KX = [190, 495, 800, 1105, 1410]; // the kitchens, left to right
export const DOOR_Y = 478, PAD_Y = 548; // the boss is at the door, the two shifts on plates in front

/** Where shift s of world w is: shifts 1 and 2 on plates either side of the door, the boss at the door. */
export const STOPS = []; for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) { const x = KX[w]; STOPS.push(s === 2 ? { x, y: DOOR_Y, w, s } : { x: x + (s ? 92 : -92), y: PAD_Y, w, s }); }
/** The one object for each stop, so that stops can be compared with ===. */
export const stopAt = (w, s) => STOPS[w * 3 + s];

/** Where a friend who asks for something (the dare, a mini-game) stands on the plan: beside the next stop, never on it or under the NEXT
 *  arrow (MAX-168). PAPER TOWN stands her just out of the next shift's kitchen (hood.js asker). */
export const ASIDE = { dx: 150, y: LANE + 80 };
export function inTheWay(next) { const p = stopAt(next.world, next.shift); return { x: p.x + (p.x > 1300 ? -ASIDE.dx : ASIDE.dx), y: ASIDE.y }; }
