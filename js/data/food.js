// Ingredients + recipes. Owner: Agent 2. Validate with: node tools/validate-data.mjs
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const ING = (MAX.INGREDIENTS = {});
  const REC = (MAX.RECIPES = {});
  const ing = (id, name, color, artist, states, look) => { ING[id] = { id, name, color, states, artist, look }; };
  const dish = (world, tier, id, name, parts, price, time, look, blurb, fact) => {
    REC[id] = { id, name, world, tier, parts, price, time, look, blurb, fact };
    if (tier === 'L') { REC[id].tier = 3; REC[id].legendary = true; }
  };

  // ---- ARTIST A ---------------------------------------------------------
  ing('bun', 'Burger Bun', '#f0a03c', 'A', ['raw'],
    'raw: closed two-part bun, tall glossy golden-orange dome with 6 cream sesame seeds, thin cream cut line, flat tan base. Fat and bouncy.');
  ing('beef', 'Beef', '#d8344a', 'A', ['raw', 'grill', 'pot', 'pan'],
    'raw: thick crimson steak slab with a cream fat rim and 3 white marbling squiggles. grill: round chocolate-brown burger patty, lacy crispy edge, 3 black diagonal grill bars, amber juice glints. pot: heap of shredded mahogany stew beef dripping brick-red broth. pan: tall seared fillet drum, dark crust on the sides, rosy pink cut top.');
  ing('cheese', 'Cheese', '#ffc928', 'A', ['raw', 'pan'],
    'raw: classic bright yellow wedge with 3 round darker holes, pale front face. pan: molten golden-orange puddle with fat drips, one stretchy strand pulled upward and a toasted lacy rim.');
  ing('potato', 'Potato', '#b98248', 'A', ['raw', 'chopped', 'chopped.fryer'],
    'raw: lumpy brown potato with dimple eyes and a pale scuffed patch. chopped: neat bundle of pale cream batons, sharp square ends. chopped.fryer: wild upright fan of saturated golden fries with orange-brown tips and salt sparkles.');
  ing('chicken', 'Chicken', '#f7a6a0', 'A', ['raw', 'fryer'],
    'raw: smooth pale-pink drumstick, white bone knob pointing up-right. fryer: same drumstick in craggy deep-amber crust, jagged bumpy outline, light gold crumb highlights, white bone still showing.');
  ing('chili', 'Chili', '#f01f2d', 'A', ['raw', 'chopped', 'grill'],
    'raw: one big curved fire-red chili shaped like a devil horn, bright green cap and stem. chopped: scatter of 6 chunky red rings with cream centres and seeds. grill: same curved chili, dark maroon and wrinkled with black blisters, orange ember edge and small smoke curl.');
  ing('egg', 'Egg', '#fff1d8', 'A', ['raw', 'pan', 'pot', 'oven'],
    'raw: one whole cream egg standing upright with peach shading. pan: sunny-side-up, wobbly white splat, huge domed orange yolk, brown lace rim. pot: two soft-boiled halves face up, white ovals with jammy orange yolks. oven: tall swirled white meringue peak, three tiers, caramel-toasted tips.');
  ing('tortilla', 'Tortilla', '#f6dc9a', 'A', ['raw', 'grill', 'fryer'],
    'raw: soft pale-yellow disc, slightly folded at one side, few tan freckles. grill: wide flat crisp disc, deep gold, big charred leopard spots, cracked edge. fryer: pile of 4 orange-gold triangle chips with bubbles and salt.');
  ing('corn', 'Corn', '#ffd91f', 'A', ['raw', 'grill'],
    'raw: plump diagonal cob, bright lemon-yellow kernel grid, two open green husk leaves. grill: husk peeled back as a tan handle, darker amber kernels with brown-black char patches.');
  ing('pineapple', 'Pineapple', '#f7b51b', 'A', ['raw', 'chopped'],
    'raw: whole golden pineapple, diamond crosshatch, big spiky teal-green crown. chopped: 4 wet bright-yellow wedges with orange-brown rind edge, piled in a fan.');
  ing('avocado', 'Avocado', '#6fae35', 'A', ['raw', 'chopped'],
    'raw: cut half facing us, dark green skin, lime rim, pale yellow-green flesh, big shiny brown stone. chopped: fan of 5 overlapping crescent slices, lime to pale yellow, no stone.');
  ing('lobster', 'Lobster', '#3d5f9e', 'A', ['raw', 'pot'],
    'raw: dark navy-blue lobster seen from above, two oversized claws raised, fan tail, small surprised eyes. pot: identical pose, blazing scarlet-orange with white highlights and steam wisp. The blue-to-red change is the whole joke.');

  // ---- ARTIST B ---------------------------------------------------------
  ing('rice', 'Rice', '#f4f1e6', 'B', ['raw', 'pot'],
    'raw: small tied burlap sack, tan, open top spilling tiny white grains. pot: fluffy bright-white mound with bumpy cloud outline, a few oval grains picked out, steam curl.');
  ing('seaweed', 'Nori', '#1f5a45', 'B', ['raw'],
    'raw: two stacked square sheets of very dark green nori, slightly rotated, one curled corner, thin teal shine streaks.');
  ing('noodle', 'Noodles', '#ffe08a', 'B', ['raw', 'pot'],
    'raw: upright bundle of straight pale-yellow strands flared at both ends, tied with a red paper band. pot: glossy swirled nest of thick butter-yellow noodles, one loop lifting off the top.');
  ing('pork', 'Pork', '#ff8fa8', 'B', ['raw', 'chopped', 'chopped.pan', 'grill'],
    'raw: rectangular pink belly block with thick white fat stripes on the front. chopped: 3 raw pink and white striped slices, overlapped. chopped.pan: 3 round chashu slices, caramel brown rim, pinkish-tan swirl centre, sticky glaze. grill: pile of red-orange marinated shavings with dark charred edges, al pastor style.');
  ing('shrimp', 'Shrimp', '#8fb3bd', 'B', ['raw', 'fryer'],
    'raw: grey-blue translucent curled shrimp, C shape, segment lines, long whiskers, black eye. fryer: long straight tempura shrimp, pale-gold frilly spiky batter, bright coral tail fan sticking out.');
  ing('dough', 'Dough', '#f3e2c2', 'B', ['raw', 'oven'],
    'raw: soft cream ball with a finger dent, flour dust puff. oven: puffed round golden bread, blistered brown bubbles, flaky layered edge, glossy top.');
  ing('tomato', 'Tomato', '#ff4631', 'B', ['raw', 'chopped', 'pot'],
    'raw: round tomato-red fruit, green star leaf, big white highlight. chopped: 3 overlapping round slices showing pale seed chambers. pot: thick glossy red sauce blob with splash crown and two drips, no visible skin.');
  ing('mushroom', 'Mushroom', '#c99a73', 'B', ['raw', 'chopped', 'chopped.pan'],
    'raw: one chubby mushroom, round tan cap, fat cream stem, gills just visible. chopped: 4 pale cream mushroom-silhouette slices with tan edges. chopped.pan: same slices, rich dark brown, buttery golden rim, glossy.');
  ing('basil', 'Basil', '#2fae4a', 'B', ['raw'],
    'raw: sprig of 5 cupped vivid-green leaves, two large in front, pale centre veins, short stem.');
  ing('chocolate', 'Chocolate', '#6b3524', 'B', ['raw', 'oven', 'pot'],
    'raw: chunky dark bar, 2 by 3 squares, one bitten corner, violet foil half peeled. oven: small round dark cake, cracked top, bright glossy chocolate lava leaking down the front. pot: shiny pool of melted chocolate with a curled ribbon peak and drips.');
  ing('icecream', 'Ice Cream', '#ffd3e6', 'B', ['raw'],
    'raw: three-scoop pyramid, pink, mint and vanilla, frilly scoop skirts, frosty blue-white sparkle and one drip. No cone.');
  ing('strawberry', 'Strawberry', '#ff2f5e', 'B', ['raw', 'chopped'],
    'raw: single fat hot-pink-red heart-shaped berry, yellow seeds, green leaf hat. chopped: 4 heart-shaped slices, red rim, pale pink centre with white core.');

  // ---- 1. MAX'S DINER: grill, fryer, pan ---------------------------------
  dish('diner', 1, 'smash', 'Smash Burger', ['bun.raw', 'beef.grill'], 40, 70,
    'Chrome-rim white plate. Short wide burger: golden sesame dome, very dark patty with lacy crisp skirt poking past the bun all round. No cheese, so brown on gold reads first.',
    'We hit it until it was delicious.',
    'One popular origin tale says a Kentucky cook first smashed a patty on the grill with a big No. 10 food can.');
  dish('diner', 1, 'cheesefries', 'Cheese Avalanche Fries', ['potato.chopped.fryer', 'cheese.raw'], 50, 70,
    'Red and white checked paper boat, tall spiky mountain of golden fries, thick yellow cheese sliding down the front in three fat drips. Silhouette: spiky triangle.',
    'Warning: cheese may move faster than you.',
    'Nobody knows who invented cheese fries. Philadelphia and Chicago have both claimed them.');
  dish('diner', 2, 'lucy', 'Lava-Core Lucy', ['bun.raw', 'beef.grill', 'cheese.raw'], 80, 75,
    'Teal plate. Burger cut in half and turned to face us: golden bun, thick brown patty, bright yellow molten core gushing out of the MIDDLE of the patty into a puddle.',
    'The cheese is inside. It wants out.',
    'Two Minneapolis bars on the same avenue have argued for decades over who invented the cheese-stuffed Juicy Lucy.');
  dish('diner', 2, 'hotchicken', 'Revenge Hot Chicken', ['bun.raw', 'chicken.fryer', 'chili.chopped'], 90, 75,
    'Black oval plate. Huge craggy red-orange fried chicken piece bursting far out of both sides of a small gold bun, red chili rings on top, one tiny flame on a toothpick.',
    'Served with milk and regret.',
    'Legend says Nashville hot chicken began as revenge: a spurned lover over-spiced Thornton Prince\'s chicken, and he loved it.');
  dish('diner', 3, 'horseshoe', 'The Horseshoe', ['bun.raw', 'beef.grill', 'potato.chopped.fryer', 'cheese.pan'], 140, 90,
    'Wide steel platter. Open toasted bun with patty in the centre, fries piled in a clear U-shaped horseshoe around it, glossy orange cheese sauce poured over the middle.',
    'Lucky for you. Less so for your belt.',
    'The horseshoe sandwich was first served in 1928 at the Leland Hotel in Springfield, Illinois.');
  dish('diner', 'L', 'skyscraper', 'The Max Tower', ['bun.raw', 'beef.grill', 'cheese.raw', 'egg.pan', 'chicken.fryer'], 200, 90,
    'Chrome cake stand. Absurdly tall leaning burger filling the full height: bun base, dark patty, yellow cheese drape, amber fried chicken, white egg with orange yolk dripping, bun dome, tiny red MAX flag.',
    'Needs planning permission.',
    'In 2015 a cafe in Finland stacked up a burger tower 16 feet tall and claimed the world record.');

  // ---- 2. NEON NOODLE ALLEY: pot, pan, fryer ------------------------------
  dish('neon', 1, 'onigiri', 'Midnight Onigiri', ['rice.pot', 'seaweed.raw'], 50, 70,
    'Small black square tray with pink neon rim. One big rounded white rice triangle, dark nori rectangle wrapped at the bottom centre. Pure white triangle silhouette.',
    'A triangle of pure confidence.',
    'Archaeologists in Ishikawa, Japan found a carbonised rice lump about 2,000 years old, once hailed as the oldest onigiri.');
  dish('neon', 1, 'soba', 'Zaru Zap Noodles', ['noodle.pot', 'seaweed.raw'], 55, 70,
    'Square bamboo slat tray in a red lacquer frame. Flat coiled mound of cold butter-yellow noodles, heap of dark green nori shreds on top, small black dipping cup at lower right. No soup.',
    'Cold noodles. Cool customer.',
    'Zaru soba is named after the zaru, the bamboo strainer used to drain and serve the noodles.');
  dish('neon', 2, 'tonkotsu', 'Happy Accident Ramen', ['noodle.pot', 'pork.chopped.pan', 'egg.pot'], 100, 80,
    'Red bowl with white zigzag rim. Creamy ivory broth, yellow noodle swirl, two brown round pork slices on the left, two jammy egg halves on the right, chopsticks resting across the rim.',
    'Slurp like the rent depends on it.',
    'Milky tonkotsu broth is said to be a 1947 accident: a stall in Kurume, Japan left its pork bones boiling too long.');
  dish('neon', 2, 'tempuraudon', 'Thunder Tempura Udon', ['noodle.pot', 'shrimp.fryer', 'seaweed.raw'], 95, 80,
    'Deep blue bowl. Clear amber broth, thick pale noodles, two long golden tempura shrimp crossed in an X and sticking well out of the bowl, coral tails up, one dark nori sheet at the back.',
    'Crispy on top. Cosy underneath.',
    'Portuguese missionaries brought batter-frying to Nagasaki in the 1500s, and it grew into tempura.');
  dish('neon', 3, 'dragonroll', 'Neon Dragon Roll', ['rice.pot', 'seaweed.raw', 'shrimp.fryer', 'avocado.chopped'], 150, 90,
    'Long black slate. S-curved dragon made of 7 roll pieces: overlapping lime avocado scales on top, white rice sides, dark nori rings; tempura shrimp head with coral tail crest at left, two sesame eyes.',
    'Eat it before it eats you.',
    'The dragon roll is a Western invention. Its thin, overlapping avocado slices are meant to look like dragon scales.');
  dish('neon', 'L', 'dragonramen', 'Ramen of a Thousand Signs', ['noodle.pot', 'pork.chopped.pan', 'egg.pot', 'shrimp.fryer', 'seaweed.raw'], 200, 90,
    'Giant black bowl with glowing cyan and magenta rim. Purple-tinted broth, noodle mountain, fan of 3 nori sheets behind like a crown, two tempura shrimp as horns, pork slices and egg halves in front like a face.',
    'Visible from the next city.',
    'Yokohama has a ramen museum with an indoor street that recreates 1958, the year instant ramen was invented.');

  // ---- 3. TAQUERIA INFERNO: grill, fryer, pot, pan ------------------------
  dish('inferno', 1, 'guac', 'Guac-cano', ['avocado.chopped', 'tortilla.fryer'], 55, 70,
    'Dark stone bowl. Bright lime-green chunky guacamole peaked like a volcano with a crater, ring of orange triangle chips stuck in around the rim like a sunburst.',
    'Yes, the guac is extra. Extra MAX.',
    'Guacamole comes from the Nahuatl word ahuacamolli, which simply means avocado sauce.');
  dish('inferno', 1, 'elote', 'Elote Torch', ['corn.grill', 'cheese.raw'], 50, 70,
    'Turquoise oval plate. One huge diagonal charred cob on a stick, thick snowy-yellow cheese crumble coating the upper half, red chili dust, husk handle flared like a torch.',
    'Hold it high. Run. Eat.',
    'The word elote comes from elotl, Nahuatl for a fresh ear of corn.');
  dish('inferno', 2, 'alpastor', 'Al Pastor Blasters', ['tortilla.raw', 'pork.grill', 'pineapple.chopped'], 95, 75,
    'Hot-pink plate. Two open soft pale tortillas side by side in a U fold, heaped with red-orange pork, a big bright-yellow pineapple wedge standing on each like a fin.',
    'Pineapple belongs. Meeting over.',
    'Tacos al pastor descend from spit-roasted shawarma that Lebanese immigrants brought to Mexico.');
  dish('inferno', 2, 'quesabirria', 'Birria Dunk Tacos', ['tortilla.raw', 'beef.pot', 'cheese.pan'], 105, 80,
    'Yellow plate. Two closed half-moon tacos stained brick red, crispy orange cheese skirt, dark beef showing, long cheese strands between them; small cup of deep red broth at right.',
    'Dunk first. Ask questions later.',
    'Birria is a centuries-old stew from Jalisco, usually goat. Tijuana cooks made the soupy beef version famous.');
  dish('inferno', 3, 'tlayuda', 'Tlayuda Colossal', ['tortilla.grill', 'cheese.raw', 'avocado.chopped', 'pork.grill'], 150, 90,
    'Thin wooden board, hardly visible under one enormous flat round charred tortilla. Dark bean layer, white-yellow cheese strings, red-orange pork strips, a pinwheel of lime avocado slices. Wide flat disc silhouette.',
    'It has its own postcode.',
    'A proper Oaxacan tlayuda is brushed with asiento, the toasty lard left over from frying chicharron.');
  dish('inferno', 'L', 'molcajete', 'Molcajete of Doom', ['tortilla.raw', 'pork.grill', 'cheese.pan', 'avocado.chopped', 'chili.grill'], 200, 90,
    'Three-legged black lava-stone bowl with glowing orange cracks. Bubbling molten cheese inside, red pork, avocado fan on one side, rolled tortillas standing at the back, two blistered chilies as devil horns. Flames around the base.',
    'The bowl is angrier than the food.',
    'A traditional molcajete is carved from one block of volcanic basalt and seasons with use, like cast iron.');

  // ---- 4. NONNA'S VOLCANO: pot, oven, fryer -------------------------------
  dish('volcano', 1, 'cacio', 'Cacio e Pepe Twister', ['noodle.pot', 'cheese.raw'], 60, 70,
    'Served inside a hollowed golden cheese wheel with tan rind. Tall twisted tornado of creamy pale pasta rising from the middle, bold black pepper specks.',
    'Three ingredients. Zero mercy.',
    'Tradition credits Roman shepherds with cacio e pepe: pecorino, pepper and dried pasta all travelled well.');
  dish('volcano', 1, 'focaccia', 'Focaccia Eruption', ['dough.oven', 'tomato.chopped'], 60, 70,
    'Olive-wood board. Thick puffy golden rectangle of bread, deep dimples full of oil, 5 bright red round tomato slices pressed in, one corner torn off. Rectangle silhouette.',
    'Bread, but with ambition.',
    'Focaccia gets its name from the Latin focus, meaning hearth, where Romans baked flat bread.');
  dish('volcano', 2, 'arrabbiata', 'Furious Arrabbiata', ['noodle.pot', 'tomato.pot', 'chili.chopped'], 100, 75,
    'White marble bowl. Round nest of pasta drenched in blazing red sauce, chili rings on top, two whole sauce streaks forming angry eyebrows, small steam puffs at both sides.',
    'The pasta is mad. Eat it anyway.',
    'Arrabbiata means angry in Italian, a nod to the fierce chili heat of the sauce.');
  dish('volcano', 2, 'parm', 'Chicken Parm Landslide', ['chicken.fryer', 'tomato.pot', 'cheese.raw'], 105, 80,
    'Green-rim oval plate. Wide flat breaded golden cutlet, stripe of red sauce across the middle, blanket of melted white-yellow cheese with brown blisters sliding off one side. No pasta, no bun.',
    'Gravity did the plating.',
    'Chicken parm evolved from eggplant parmigiana in Italian-American kitchens.');
  dish('volcano', 3, 'margherita', 'Magma Margherita', ['dough.oven', 'tomato.pot', 'cheese.raw', 'basil.raw'], 155, 90,
    'Round pizza peel. Whole pizza from above, puffy leopard-charred crust, bright red sauce, 5 white mozzarella pools, 4 vivid green basil leaves; one slice pulled out with a cheese string.',
    'Round, red and extremely dramatic.',
    'True Neapolitan pizza bakes for just 60 to 90 seconds, under an oven dome of about 485 C (905 F).');
  dish('volcano', 'L', 'timpano', 'Il Timpano Supremo', ['dough.oven', 'noodle.pot', 'tomato.pot', 'chicken.fryer', 'cheese.raw'], 200, 90,
    'Gold pedestal platter. Giant golden pastry drum, volcano shaped, with a wedge cut out: layers of yellow pasta, red sauce, amber chicken chunks and stretchy cheese inside; red sauce erupting from the top.',
    'A drum full of pasta. Boom.',
    'Timpano is a huge drum-shaped pasta pie. Timpani, the orchestra drums, share its name.');

  // ---- 5. ORBITAL BISTRO: oven, pot, pan ----------------------------------
  dish('orbit', 1, 'lavacake', 'Black Hole Lava Cake', ['chocolate.oven', 'icecream.raw'], 70, 70,
    'Glossy violet plate with thin orbit ring. Round dark cake, glowing chocolate lava pouring from the front, single pink scoop perched on top at a tilt.',
    'Not even light escapes. Or diets.',
    'One chef who claims to have invented lava cake says it was an accident: he pulled a cake out too early.');
  dish('orbit', 1, 'pavlova', 'Zero-G Pavlova', ['egg.oven', 'strawberry.chopped'], 70, 70,
    'Pale cyan plate. Wide crisp white meringue cloud with toasted peaks, dip of cream, crown of red-pink strawberry slices, three berries floating just above it with tiny motion ticks.',
    'So light we had to tie it down.',
    'Pavlova is named after ballerina Anna Pavlova. Australia and New Zealand still both claim it.');
  dish('orbit', 2, 'croquembouche', 'Croquem-Boosters', ['dough.oven', 'icecream.raw', 'chocolate.pot'], 120, 80,
    'Silver launch-pad plate. Tall cone of round golden choux buns shaped like a rocket, pink and mint ice cream peeking between, dark chocolate poured from the tip, spun-sugar threads, small flame puff at the base.',
    'T-minus three bites to lift-off.',
    'Croquembouche comes from a French phrase meaning it crunches in the mouth.');
  dish('orbit', 2, 'volauvent', 'Lobster Vol-au-Vent', ['dough.oven', 'lobster.pot', 'mushroom.chopped.pan'], 130, 80,
    'White plate with gold star rim. Tall flaky golden pastry cylinder, big scarlet lobster claw waving out of the top, brown mushrooms in cream spilling over the edge, pastry lid tilted like a hat.',
    'The claw waves back. Be polite.',
    'Vol-au-vent is French for windblown, because the puff pastry is so light.');
  dish('orbit', 3, 'wellington', 'Surf & Turf Wellington', ['dough.oven', 'beef.pan', 'mushroom.chopped.pan', 'lobster.pot'], 170, 90,
    'Long dark slate. Horizontal golden lattice-pastry log, right end sliced to show a round rose-pink beef centre with dark mushroom ring; scarlet lobster tail fan and claws sticking out of the left end.',
    'A steak wearing a lobster costume.',
    'The earliest known mention of beef Wellington is a 1903 newspaper line: fillet of beef, a la Wellington.');
  dish('orbit', 'L', 'supernova', 'Supernova Alaska', ['icecream.raw', 'egg.oven', 'chocolate.pot', 'strawberry.chopped', 'dough.oven'], 200, 90,
    'Floating saucer plate with blue glow. Big spiky dome of toasted meringue, wedge removed to show pink, mint and vanilla layers on a golden base, chocolate ring around it like Saturn, strawberry slices orbiting, blue-violet flames on the peaks.',
    'Frozen. Toasted. On fire. Perfect.',
    'Baked Alaska works because whipped egg white resists heat, so the ice cream inside stays frozen in a hot oven.');
})();
