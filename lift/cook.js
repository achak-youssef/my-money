/* ===== cook: what to cook today =====
   A built-in set of simple recipes, rotated by date so each day is different, and sized to the day's calories.
   Works offline. With photo recognition on, "New ideas" also asks for fresh recipes from what's in the kitchen. */
/* per 100 g, raw or as sold: kcal, protein, carbs, fat, fibre | group | [name for one, grams for one] | p = usually in the cupboard */
const ING={
 chicken:['Chicken breast',120,22.5,0,2.6,0,'poultry'],thigh:['Chicken thigh, skinless',121,19.7,0,4.1,0,'poultry'],turkey:['Turkey breast',114,23.7,0,1.5,0,'poultry'],
 kefta:['Lean minced beef',176,20,0,10,0,'red'],beef:['Beef strips, lean',143,21.5,0,6,0,'red'],stew:['Beef for stewing, lean',150,21,0,7,0,'red'],
 tuna:['Tuna, canned, drained',116,25.5,0,0.8,0,'fish',['can',110]],sardine:['Sardines, canned, drained',208,24.6,0,11.5,0,'fish',['can',90]],whitefish:['White fish fillet',86,18,0,1.3,0,'fish'],salmon:['Salmon fillet',208,20.4,0,13.4,0,'fish'],shrimp:['Peeled shrimp',85,20,0,0.5,0,'fish'],
 egg:['Egg',143,12.6,0.7,9.5,0,'eggs',['egg',50]],
 yogurt:['Plain yogurt',61,3.5,4.7,3.3,0,'dairy'],greek:['Greek yogurt, 0–2% fat',68,10,3.8,1.6,0,'dairy'],milk:['Semi-skimmed milk',47,3.4,4.8,1.6,0,'dairy'],jben:['Fresh cheese (jben)',160,11,3.5,11.5,0,'dairy'],feta:['Feta or white cheese',265,14.2,4,21.3,0,'dairy'],mozz:['Grated mozzarella',280,27,3,17,0,'dairy'],cottage:['Cottage cheese',98,11.1,3.4,4.3,0,'dairy'],
 whey:['Whey protein',400,78,8,6,0,'dairy',['scoop',30]],
 rice:['Rice, dry',360,7,79,0.7,1.3,''],pasta:['Pasta, dry',360,12.5,72,1.5,3,'gluten'],couscous:['Couscous, dry',376,12.8,77,0.6,5,'gluten'],bulgur:['Bulgur, dry',342,12.3,76,1.3,12.5,'gluten'],oats:['Oats',379,13.2,67.7,6.5,10,'gluten'],khobz:['Khobz (whole wheat bread)',250,9.5,47,2.5,6,'gluten'],toast:['Whole wheat toast',250,12,43,3.5,7,'gluten',['slice',35]],wrap:['Tortilla wrap',300,8,50,7.5,4,'gluten',['wrap',62]],vermicelli:['Thin noodles, dry',350,8,78,1,2,'gluten'],
 potato:['Potato',77,2,17.5,0.1,2.2,'',['potato',170]],sweet:['Sweet potato',86,1.6,20,0.1,3,''],
 lentils:['Lentils, dry',352,24.6,63,1.1,10.7,''],chickpeas:['Chickpeas, cooked, drained',150,8,24,2.5,7,''],beans:['White beans, cooked, drained',114,8.2,20,0.5,6,''],kidney:['Red beans, cooked, drained',115,8,20,0.5,6.5,''],
 tomato:['Tomato',18,0.9,3.9,0.2,1.2,'',['tomato',120]],sauce:['Crushed tomatoes',32,1.6,7,0.3,1.9,''],onion:['Onion',40,1.1,9.3,0.1,1.7,'',['onion',110]],pepper:['Bell pepper',26,1,6,0.3,2,'',['pepper',120]],zucchini:['Courgette',17,1.2,3.1,0.3,1,'',['courgette',200]],eggplant:['Aubergine',25,1,5.9,0.2,3,'',['aubergine',300]],carrot:['Carrot',41,0.9,9.6,0.2,2.8,'',['carrot',70]],cucumber:['Cucumber',15,0.7,3.6,0.1,0.5,'',['cucumber',200]],spinach:['Spinach',23,2.9,3.6,0.4,2.2,''],broccoli:['Broccoli',34,2.8,6.6,0.4,2.6,''],cauli:['Cauliflower',25,1.9,5,0.3,2,''],peas:['Peas, frozen',77,5.2,13.6,0.4,4.5,''],greenbeans:['Green beans',31,1.8,7,0.2,2.7,''],mushroom:['Mushrooms',22,3.1,3.3,0.3,1,''],lettuce:['Lettuce',15,1.4,2.9,0.2,1.3,''],cabbage:['Cabbage',25,1.3,5.8,0.1,2.5,''],corn:['Sweetcorn, drained',86,3,17,1.3,2.4,''],
 banana:['Banana',89,1.1,22.8,0.3,2.6,'',['banana',120]],apple:['Apple',52,0.3,13.8,0.2,2.4,'',['apple',180]],orange:['Orange',47,0.9,11.8,0.1,2.4,'',['orange',150]],berries:['Strawberries or berries',38,0.8,9,0.4,3,''],dates:['Dates',282,2.5,75,0.4,8,'',['date',8]],avocado:['Avocado',160,2,8.5,14.7,6.7,'',['avocado',150]],lemon:['Lemon',29,1.1,9.3,0.3,2.8,'',['lemon',60]],
 oil:['Olive oil',884,0,0,100,0,'p'],honey:['Honey',304,0.3,82,0,0,'p'],pb:['Peanut butter',600,24,20,50,6,'nuts'],almonds:['Almonds',579,21,21.6,50,12.5,'nuts'],walnuts:['Walnuts',654,15,13.7,65,6.7,'nuts'],tahini:['Tahini',595,17,21,54,9,''],olives:['Olives',145,1,3.8,15,3.3,''],harissa:['Harissa',70,3,9,3,4,'p'],soy:['Soy sauce',55,8,5,0.1,0.5,'p'],garlic:['Garlic',149,6.4,33,0.5,2,'p',['clove',5]],choc:['Dark chocolate, 70%',590,8,46,43,11,''],cocoa:['Cocoa powder',228,20,58,14,33,'p'],
};
/* id | name | slot: b breakfast, m main, s snack | minutes | ingredient:grams | steps */
const DISHES=`
b1|Moroccan eggs in tomato|b|12|egg:150 tomato:120 onion:50 oil:5 khobz:60|Soften the onion in the oil for 4 minutes.;Add chopped tomato, cumin, salt and pepper; cook 4 minutes.;Crack in the eggs, cover, and cook until the whites are set.;Eat straight from the pan with the bread.
b2|Peanut butter banana oats|b|7|oats:55 milk:200 banana:100 pb:15 whey:30|Simmer the oats in the milk for 4 minutes, stirring.;Take off the heat and let it cool for 1 minute.;Stir in the whey, then top with banana and peanut butter.
b3|Turkey and cheese egg wrap|b|10|egg:100 turkey:70 wrap:62 mozz:20 spinach:40 oil:4|Slice the turkey thin and fry in the oil until cooked through, 4 minutes.;Add the spinach until it wilts, then the beaten eggs; scramble.;Fill the wrap, add the cheese, roll and toast in the dry pan.
b4|Yogurt bowl with oats and fruit|b|4|greek:250 oats:40 berries:100 honey:10 almonds:12|Spoon the yogurt into a bowl.;Top with oats, fruit and chopped almonds.;Finish with the honey.
b5|Avocado toast with two eggs|b|10|toast:70 avocado:75 egg:100 tomato:60 lemon:10|Boil the eggs for 7 minutes, then cool under the tap and peel.;Toast the bread. Mash the avocado with lemon, salt and chilli.;Spread, then top with sliced tomato and egg.
b6|Protein pancakes|b|15|oats:50 egg:100 banana:100 whey:15 greek:80 oil:3|Blend the oats, eggs, banana and whey to a batter.;Fry small pancakes in a little oil, 2 minutes a side.;Serve with the yogurt.
b7|Jben, tomato and egg plate|b|9|khobz:70 jben:80 egg:100 tomato:120 cucumber:100 olives:15|Boil the eggs for 8 minutes.;Slice the tomato and cucumber; salt them.;Plate with the cheese, olives, eggs and bread.
b8|Overnight chocolate oats|b|5|oats:55 milk:150 greek:120 whey:20 cocoa:6 banana:60|The night before: mix the oats, milk, yogurt, whey and cocoa in a jar.;Leave in the fridge overnight.;Slice the banana on top and eat cold.
b9|Mushroom and cheese omelette|b|11|egg:150 mushroom:100 mozz:25 toast:70 oil:5|Fry the sliced mushrooms in the oil until golden, 5 minutes.;Pour in the beaten eggs; pull the edges in as they set.;Add the cheese, fold, and serve with the toast.
b10|Bissara-style bean toast with egg|b|12|beans:150 toast:70 egg:100 oil:7 garlic:5 lemon:10|Warm the beans with garlic, cumin and a splash of water; mash well.;Fry or boil the eggs.;Spread the beans on toast, top with egg, oil, lemon and paprika.
b11|Cottage cheese fruit bowl|b|4|cottage:220 apple:120 walnuts:15 honey:10 oats:30|Chop the apple.;Mix with the cottage cheese and oats.;Top with walnuts, honey and cinnamon.
b12|Tuna breakfast sandwich|b|8|tuna:90 greek:40 khobz:80 tomato:80 lettuce:30 egg:50|Boil the egg for 9 minutes and chop it.;Mix with the tuna, yogurt, lemon and pepper.;Fill the bread with it, plus tomato and lettuce.
b13|Banana date shake with oats|b|4|milk:300 banana:100 dates:24 oats:40 whey:30|Put everything in the blender with a few ice cubes.;Blend for a full minute until smooth.
b14|Spinach and feta scramble|b|9|egg:150 spinach:100 feta:30 khobz:60 oil:4|Wilt the spinach in the oil, 2 minutes.;Add the beaten eggs and stir slowly over low heat.;Crumble in the feta and serve with the bread.
m1|Lemon chicken, rice and green beans|m|25|chicken:180 rice:70 greenbeans:150 lemon:30 garlic:5 oil:9|Start the rice.;Slice the chicken thin; season with salt, paprika and garlic.;Sear in the oil 4 minutes a side, until no pink is left inside.;Boil the green beans 5 minutes.;Squeeze the lemon into the hot pan, scrape, and pour it over everything.
m2|Kefta and egg tagine|m|25|kefta:150 egg:100 sauce:250 onion:80 garlic:5 oil:5 khobz:70|Mix the beef with cumin, paprika, salt and parsley; roll small balls.;Soften the onion and garlic in the oil, add the tomatoes, simmer 8 minutes.;Drop in the meatballs and cook 8 minutes, until brown right through.;Crack in the eggs, cover until just set. Eat with the bread.
m3|Turkey rice bowl with soy and broccoli|m|20|turkey:180 rice:70 broccoli:180 soy:20 garlic:5 oil:8 honey:6|Start the rice.;Cut the turkey into strips and fry hot in the oil, 6 minutes, until cooked through.;Add small broccoli florets and a splash of water; cover 3 minutes.;Stir in soy, garlic and honey; bubble for 1 minute and spoon over rice.
m4|Tuna pasta with tomato and olives|m|18|tuna:120 pasta:80 sauce:200 olives:25 garlic:5 oil:7|Boil the pasta.;Warm the garlic in the oil, add the tomatoes and chilli, simmer 8 minutes.;Add the tuna and olives, then the drained pasta with a splash of its water.
m5|Chicken shawarma wraps|m|22|thigh:180 wrap:124 greek:60 tomato:80 lettuce:40 garlic:5 oil:5|Slice the chicken; toss with cumin, paprika, turmeric, salt and oil.;Fry in a very hot pan 8 minutes, until charred and cooked through.;Stir the garlic into the yogurt with lemon and salt.;Fill the wraps with everything.
m6|Tomato lentils with eggs|m|35|lentils:80 sauce:150 onion:80 carrot:70 egg:100 oil:7 garlic:5|Soften the onion, carrot and garlic in the oil.;Add the lentils, tomatoes, cumin, and three times their volume of water.;Simmer 25–30 minutes until soft; salt at the end.;Boil the eggs 8 minutes and serve on top.
m7|Beef and pepper stir-fry|m|20|beef:170 rice:70 pepper:150 onion:80 soy:20 garlic:5 oil:8|Start the rice.;Get a pan very hot; sear the beef in the oil 2 minutes and take it out.;Fry the pepper and onion 4 minutes.;Return the beef with soy and garlic for 1 minute.
m8|Baked white fish with potatoes|m|40|whitefish:220 potato:280 tomato:120 pepper:100 lemon:30 oil:12 garlic:5|Heat the oven to 200°C. Slice the potatoes thin, toss with half the oil and salt, bake 20 minutes.;Lay the fish, tomato and pepper on top with garlic, cumin, paprika and lemon.;Bake 15 minutes more, until the fish flakes.
m9|Chicken couscous in one pan|m|25|chicken:170 couscous:70 zucchini:150 carrot:100 chickpeas:80 oil:8|Brown the diced chicken in the oil with ginger, turmeric and salt.;Add the carrot, courgette, chickpeas and a glass of water; cover 10 minutes, until the chicken is cooked.;Stir in the couscous, take off the heat, cover 5 minutes and fluff.
m10|Lean burger with oven potatoes|m|35|kefta:170 potato:300 toast:70 lettuce:40 tomato:80 onion:30 oil:7|Cut the potatoes into wedges, toss with oil and paprika, bake at 220°C for 30 minutes.;Shape the beef into a patty with salt and pepper.;Cook 4–5 minutes a side, until no pink is left.;Build it on the toast with the salad.
m11|Sardine and tomato rice|m|20|sardine:135 rice:70 tomato:180 onion:60 lemon:20 oil:3 harissa:8|Start the rice.;Soften the onion in the oil, add chopped tomato and harissa, cook 6 minutes.;Add the sardines to warm through; finish with lemon and parsley.
m12|Creamy chicken and mushroom pasta|m|25|chicken:170 pasta:75 mushroom:150 greek:80 garlic:5 oil:7|Boil the pasta and keep a cup of its water.;Brown the sliced chicken in the oil until cooked through; take it out.;Fry the mushrooms and garlic until golden.;Off the heat, stir in the yogurt, some pasta water, the pasta and chicken.
m13|Chilli with beans and rice|m|30|kefta:140 kidney:150 sauce:200 rice:50 onion:80 pepper:80 oil:4|Start the rice.;Brown the beef with the onion and pepper in the oil.;Add tomatoes, beans, cumin, paprika and chilli.;Simmer 18 minutes until thick.
m14|Harissa chicken tray bake|m|45|thigh:200 potato:250 pepper:120 onion:80 harissa:20 oil:9|Heat the oven to 210°C.;Toss everything with the harissa, oil and salt on one tray.;Bake 35–40 minutes, turning once, until the chicken juices run clear.
m15|Shrimp garlic noodles|m|15|shrimp:200 vermicelli:75 zucchini:150 garlic:10 soy:15 oil:10 lemon:15|Soak or boil the noodles as the pack says.;Fry the garlic and thin courgette in the oil for 3 minutes.;Add the shrimp; cook until pink all over, 3 minutes.;Toss in the noodles, soy and lemon.
m16|Chicken bulgur salad|m|25|chicken:170 bulgur:70 cucumber:150 tomato:120 feta:30 oil:8 lemon:20|Boil the bulgur 12 minutes; drain and cool.;Fry the chicken with oregano and salt until cooked through; slice.;Mix with chopped cucumber, tomato, lemon and oil; crumble over the feta.
m17|Turkey meatballs in tomato sauce|m|30|turkey:180 sauce:250 onion:60 egg:25 oats:20 pasta:55 oil:7|Mince or finely chop the turkey; mix with egg, oats, garlic and salt; roll balls.;Brown them in the oil.;Add onion and tomatoes; simmer 12 minutes until cooked through.;Serve over the pasta.
m18|Potato and tuna salad|m|25|tuna:130 potato:280 egg:50 greenbeans:120 olives:20 oil:9 lemon:15|Boil the potatoes in chunks 12 minutes; add the beans for the last 5.;Boil the egg 9 minutes.;Drain, then toss everything with the tuna, olives, oil, lemon and mustard.
m19|Beef tagine with peas|m|75|stew:180 peas:150 carrot:100 onion:80 oil:7 garlic:5 khobz:70|Brown the beef in the oil with onion, garlic, ginger, turmeric and pepper.;Add water to just cover; simmer 50–60 minutes, until tender.;Add the carrot for the last 20 minutes and peas for the last 10.;Reduce the sauce and eat with the bread.
m20|Chicken fried rice|m|20|chicken:150 rice:70 egg:50 peas:80 carrot:60 soy:18 oil:9|Cook the rice, or use yesterday’s from the fridge.;Fry the small-diced chicken in the oil until cooked through.;Push aside, scramble the egg, then add the carrot and peas.;Add the rice and soy; fry hot for 3 minutes until steaming.
m21|Loaded sweet potato with turkey chilli|m|25|turkey:160 sweet:300 kidney:80 sauce:120 greek:40 oil:7|Prick the sweet potato and microwave 9–10 minutes until soft (or bake it 45).;Fry the chopped turkey in the oil until cooked through.;Add beans, tomatoes, cumin and chilli; simmer 10 minutes.;Split the potato, fill it and add the yogurt.
m22|Salmon, rice and cucumber bowl|m|20|salmon:150 rice:70 cucumber:150 carrot:60 soy:15 lemon:15|Start the rice.;Cook the salmon skin-side down 5 minutes, then 3 on the other side, until it flakes.;Slice the cucumber and grate the carrot.;Build the bowl and dress with soy and lemon.
m23|Zaalouk with grilled chicken|m|35|chicken:190 eggplant:300 tomato:180 garlic:10 oil:12 khobz:70|Peel and dice the aubergine; boil 12 minutes and drain well.;Cook it down with tomato, garlic, cumin, paprika and oil, mashing, 12 minutes.;Grill or fry the seasoned chicken until cooked through.;Serve with lemon and the bread.
m24|Cheesy chicken quesadillas|m|15|chicken:140 wrap:124 mozz:40 pepper:80 corn:40 oil:3|Fry the thin-sliced chicken and pepper in the oil until cooked through.;Fill the wraps with it, plus corn and cheese; fold.;Toast in a dry pan 2 minutes a side.
m25|White beans in tomato with kefta|m|25|beans:220 kefta:130 sauce:180 onion:60 garlic:5 oil:4 khobz:50|Brown the beef with the onion in the oil.;Add garlic, tomatoes, beans, cumin, paprika and a little water.;Simmer 15 minutes until thick; finish with parsley and eat with the bread.
m26|Cauliflower chicken curry|m|30|chicken:180 cauli:200 yogurt:100 sauce:120 rice:55 onion:70 oil:8|Start the rice.;Soften the onion in the oil with curry powder and ginger.;Add the diced chicken, cauliflower, tomatoes and a splash of water; cover 15 minutes.;Check the chicken is cooked, take off the heat and stir in the yogurt.
m27|Shrimp in spicy tomato (pil-pil style)|m|15|shrimp:220 sauce:200 garlic:10 harissa:8 oil:12 khobz:90|Warm the garlic in the oil, add tomatoes, harissa and paprika; reduce 7 minutes.;Add the shrimp; cook until pink all over, 3–4 minutes.;Finish with parsley and lemon; mop up with the bread.
m28|Beef and broccoli noodles|m|18|beef:160 vermicelli:70 broccoli:200 soy:20 garlic:5 oil:9 honey:5|Cook the noodles.;Sear the beef in the oil 2 minutes; take it out.;Fry the broccoli with a splash of water, 4 minutes.;Return everything with soy, garlic and honey; toss 1 minute.
m29|Stuffed courgettes with kefta|m|45|kefta:160 zucchini:400 rice:40 sauce:150 mozz:25 onion:50 oil:3|Boil the rice. Halve the courgettes and scoop out the middle.;Brown the beef, onion and scooped courgette in the oil; mix with rice and half the sauce.;Fill, top with sauce and cheese.;Bake 25 minutes at 200°C.
m30|Chicken Caesar-style salad|m|18|chicken:190 lettuce:200 toast:70 greek:60 mozz:20 oil:8 lemon:15|Cube the toast and crisp it in half the oil.;Fry the chicken in the rest until cooked through; slice.;Whisk yogurt, lemon, garlic, mustard and pepper.;Toss it all and add the cheese.
m31|Lentil and beef soup|m|45|lentils:60 stew:120 sauce:150 carrot:80 onion:60 oil:6 khobz:40|Brown the small-diced beef and onion in the oil.;Add everything else except the bread, with ginger, turmeric and a litre of water.;Simmer 40 minutes until the lentils and beef are tender.;Finish with lemon and coriander; eat with the bread.
m32|Fish tacos with cabbage|m|20|whitefish:200 wrap:124 cabbage:120 greek:50 avocado:50 lemon:20 oil:5|Season the fish with paprika, cumin and salt.;Fry in the oil 3 minutes a side, until it flakes.;Shred the cabbage; dress with lemon and salt.;Fill the wraps and add yogurt and avocado.
m33|Turkey and vegetable skewers with couscous|m|25|turkey:190 couscous:65 pepper:120 onion:60 greek:50 oil:9 lemon:15|Cube the turkey; coat with half the oil, paprika, cumin, garlic and lemon.;Thread with the vegetables and grill 10–12 minutes, turning, until cooked through.;Pour hot water on the couscous, cover 5 minutes, fluff with the rest of the oil.;Serve with the yogurt.
m34|Baked eggs with chickpeas|m|22|egg:150 chickpeas:160 sauce:250 pepper:100 feta:25 oil:6 khobz:50|Fry the pepper in the oil, add tomatoes, chickpeas, cumin and chilli.;Simmer 10 minutes.;Make wells, crack in the eggs and cover until set.;Crumble over the feta; eat with the bread.
m35|Chicken with preserved-lemon and olives|m|45|thigh:210 onion:120 olives:30 lemon:20 oil:5 potato:220|Brown the chicken in the oil; take it out.;Soften the onion with ginger, turmeric and garlic.;Return the chicken with potato chunks and water halfway up; cover 30 minutes, until cooked through.;Add the olives and lemon and reduce the sauce.
m36|Tuna and corn stuffed peppers|m|30|tuna:130 pepper:300 rice:50 corn:60 mozz:30 sauce:80|Boil the rice. Halve and clean the peppers.;Mix the rice, tuna, corn, tomatoes and half the cheese.;Fill, top with the rest and bake 20 minutes at 200°C.
m37|Steak-style beef with mash and beans|m|30|beef:180 potato:300 milk:50 greenbeans:150 oil:9|Boil the potatoes 15 minutes; mash with the milk, salt and half the oil.;Boil the beans 5 minutes.;Sear the seasoned beef in the rest of the oil, to your liking.;Rest it 2 minutes before serving.
m38|Spinach, chickpea and chicken stew|m|28|chicken:160 chickpeas:150 spinach:150 sauce:150 onion:60 oil:8|Soften the onion in the oil; add the diced chicken and brown.;Add tomatoes, chickpeas, cumin and paprika; simmer 12 minutes, until the chicken is cooked.;Stir in the spinach until it wilts.
m39|Sardine kefta-style patties with salad|m|25|sardine:180 egg:50 oats:25 potato:200 lettuce:80 tomato:100 lemon:15|Boil the potatoes in small chunks and mash.;Mix with the mashed sardines, egg, oats, garlic, cumin and parsley; shape patties.;Fry in a non-stick pan 3–4 minutes a side until crisp.;Serve with the salad and lemon.
m40|Turkey bolognese|m|30|turkey:170 pasta:80 sauce:250 carrot:60 onion:60 oil:8|Finely chop or mince the turkey.;Soften the onion and carrot in the oil, add the turkey and brown.;Add the tomatoes, garlic and oregano; simmer 15 minutes until cooked through.;Toss with the boiled pasta.
s1|Greek yogurt with honey and walnuts|s|2|greek:200 honey:8 walnuts:10|Spoon, drizzle, top. Done.
s2|Apple with peanut butter|s|2|apple:180 pb:20|Slice the apple and dip.
s3|Protein shake and banana|s|3|whey:30 milk:200 banana:60|Shake the whey with cold milk; eat the banana with it.
s4|Two boiled eggs and cucumber|s|9|egg:100 cucumber:150 olives:15|Boil the eggs for 8 minutes.;Salt, cumin, and cucumber on the side.
s5|Dates and almonds|s|1|dates:32 almonds:15 milk:150|Eat the dates and almonds with a glass of milk.
s6|Hummus and carrot sticks|s|8|chickpeas:100 tahini:12 lemon:10 garlic:3 carrot:140|Blend the chickpeas, tahini, lemon, garlic and a splash of water.;Dip the carrots.
s7|Cottage cheese on toast|s|4|cottage:120 toast:35 tomato:80|Toast, spread, top with tomato and pepper.
s8|Chocolate protein yogurt|s|3|greek:170 whey:12 cocoa:4 berries:80|Stir the whey and cocoa into the yogurt until smooth.;Top with the fruit.
s9|Tuna on cucumber|s|5|tuna:90 greek:30 cucumber:150 lemon:10|Mix the tuna, yogurt, lemon and pepper.;Spoon onto thick cucumber slices.
s10|Orange, dark chocolate and yogurt|s|2|orange:150 choc:12 greek:120|Peel the orange, break the chocolate, eat with the yogurt.
`.trim().split('\n').map(l=>{const [id,name,slot,min,ing,st]=l.split('|');return{id,name,slot,min:+min,ing:ing.split(' ').map(x=>{const [k,g]=x.split(':');return[k,+g]}),steps:st.split(';').map(s=>s.trim())}});
const DISH=Object.fromEntries(DISHES.map(d=>[d.id,d]));
const SLOTS=[['b','Breakfast','b',.25],['l','Lunch','m',.33],['d','Dinner','m',.32],['s','Snack','s',.10]];
const AVOID=[['fish','Fish and seafood'],['eggs','Eggs'],['dairy','Dairy'],['red','Beef'],['poultry','Chicken and turkey'],['nuts','Nuts'],['gluten','Wheat and oats']];
const cook=()=>S.cook||(S.cook={});

/* ----- choosing: the date decides, so the plan is the same all day and new every morning ----- */
function rng(seed){let h=2166136261;for(const c of seed){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function shuffled(ids,seed){const a=[...ids].sort(),r=rng(seed);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const dayNo=k=>Math.round((Date.UTC(...k.split('-').map((v,i)=>+v-(i===1?1:0)))-Date.UTC(2026,0,1))/864e5);
/* the whole set is used before anything repeats. Each round reshuffles only within quarters of one fixed order,
   so a dish always waits about three quarters of the set before it returns */
function deckAt(ids,seed,pos){
  const L=ids.length,c=Math.floor(pos/L),i=pos-c*L,q=Math.max(1,Math.ceil(L/4)),from=Math.floor(i/q)*q;
  return shuffled(shuffled(ids,seed).slice(from,from+q),seed+c+'/'+from)[i-from];
}
const okDish=d=>{const c=cook();return!(c.no||[]).includes(d.id)&&(!c.t||d.min<=c.t)&&!d.ing.some(([k])=>(c.av||[]).includes(ING[k][6]))};
function planFor(k){
  const seed=(ME?ME.id:'')+':',n=dayNo(k),out={},used=new Set(),sw=(cook().sw||{})[k]||{};
  for(const [slot,,pool] of SLOTS){
    const ids=DISHES.filter(d=>d.slot===pool&&okDish(d)).map(d=>d.id);if(!ids.length){out[slot]=null;continue}
    const per=pool==='m'?2:1,pos=n*per+(slot==='d'?1:0);
    let id=deckAt(ids,seed+pool,pos),tries=sw[slot]||0;
    // swaps draw from the far side of the deck, so they don't use up the coming days
    if(tries||used.has(id)){const alt=shuffled(ids,seed+k+pool).filter(x=>x!==id&&!used.has(x)&&x!==deckAt(ids,seed+pool,n*per+(per>1&&slot==='l'?1:0)));if(alt.length)id=alt[(Math.max(1,tries)-1)%alt.length]}
    used.add(id);out[slot]=id;
  }
  return out;
}
/* ----- portions: sized to this meal's share of the day, in amounts you can actually measure ----- */
function amount(k,g){const u=ING[k][7];if(u){const step=['egg','can','slice','wrap'].includes(u[0])?1:.5,n=Math.max(step,Math.round(g/u[1]/step)*step);return n*u[1]}return g<20?Math.max(1,Math.round(g)):Math.round(g/5)*5}
const itemOf=(k,g)=>{const [n,kc,p,c,f,fib]=ING[k],s=g/100;return{name:n,g,kcal:kc*s,p:p*s,c:c*s,f:f*s,fib:fib*s}};
const itemsAt=(d,s)=>d.ing.map(([k,g])=>({k,...itemOf(k,amount(k,g*s))}));
function sized(d,slot,k){
  if(d.items)return{items:d.items,t:sumItems(d.items)};
  const share=(SLOTS.find(s=>s[0]===slot)||SLOTS[1])[3],want=dayTargets(k).kcal*share;let best=null;
  for(let s=.6;s<=1.81;s+=.05){const items=itemsAt(d,s),t=sumItems(items),e=Math.abs(t.kcal-want);if(!best||e<best.e)best={items,t,e}}
  return best;
}
const frac=n=>{const w=Math.floor(n);return(w||'')+(n%1?'½':'')||'0'};
function amountText(i,ppl=1){const g=i.g*ppl,u=i.k&&ING[i.k][7];
  if(u){const n=g/u[1];return frac(Math.round(n*2)/2)+' '+u[0]+(n>1&&!/s$/.test(u[0])?(u[0]==='tomato'||u[0]==='potato'?'es':'s'):'')+(['egg','slice','scoop','clove'].includes(u[0])?'':' ('+r0(g)+' g)')}
  if(i.k==='oil')return(g>=14?frac(Math.round(g/14*2)/2)+' tbsp':Math.max(1,Math.round(g/4.7))+' tsp')+' ('+r0(g)+' g)';
  return r0(g)+' g'}

/* ----- the card on the dashboard ----- */
let CD=null,CR=null,HAVE=[],IDEAS=null;                // day shown, recipe open, ingredients picked, fresh ideas
const cookedOn=k=>new Set(getDay(k).meals.map(m=>m.ck).filter(Boolean));
function cookCard(k){
  const plan=planFor(k),done=cookedOn(k),rows=SLOTS.map(([s,l])=>{const d=DISH[plan[s]];if(!d)return`<div class="li nt"><span class="t mute">${l}</span><span class="s">Nothing fits your filters</span></div>`;const z=sized(d,s,k);
    return`<button class="li" data-act="cookOpen" data-id="${d.id}" data-s="${s}" data-k="${k}"><span class="th${done.has(d.id)?' tile" style="--tc:#1f9d55':''}">${done.has(d.id)?'<span class="sr">Eaten: ✓</span>'+ICON.check:ICON[{b:'rise',l:'sun',d:'moon',s:'apple'}[s]]}</span><span class="t">${esc(d.name)}</span><span class="k num">${fmt(z.t.kcal)}<small> kcal</small></span><span class="s">${l} · ${d.min} min · ${r0(z.t.p)} g protein</span></button>`}).join('');
  return`<h2>What to cook<small>${seg('cookDay',[['0','Today'],['1','Tomorrow']],k===today()?'0':'1')}</small></h2>
  <div class="list" id="cookList">${rows}</div>
  <div class="grid2" style="margin-top:10px;gap:8px"><button class="btn" data-act="cookHave">Use what I have</button><button class="btn" data-act="cookShop">Shopping list</button></div>
  <button class="ghost" style="padding:0 4px" data-act="cookPrefs">${(cook().av||[]).length||cook().t?'Filters on':'Time and foods to avoid'}</button>`;
}
const cookK=()=>CD==='1'?addDays(today(),1):today();
ACT.cookDay=b=>{CD=b.dataset.v;render()};
ACT.goCook=()=>{closeSheet();tab='dash';day=today();CD=null;render();const e=$('#cookList');if(e)e.scrollIntoView({block:'center'})};

/* ----- one recipe ----- */
ACT.cookOpen=b=>openDish(DISH[b.dataset.id],b.dataset.s,b.dataset.k||today(),b.dataset.push);
function openDish(d,slot,k,push){if(!d)return;CR={d,slot:slot||(d.slot==='m'?(new Date().getHours()<16?'l':'d'):d.slot),k:k||today(),plan:!!slot&&!push};(push?pushSheet:sheet)(dishSheet)}
function dishSheet(){const {d,slot,k}=CR,z=sized(d,slot,k),n=cook().n||1,saved=S.recipes.some(r=>r.name===d.name);
  return`${shead(d.name)}
  <div class="hero"><div class="num" style="font-size:32px">${fmt(z.t.kcal)} kcal</div><div class="small">your portion · ${d.min} min · ${macroDots(z.t)}</div></div>
  <div class="row" style="margin:14px 0 6px"><b class="grow">Ingredients</b><span class="small mute">Cook for</span>${seg('cookN',[1,2,3,4].map(x=>[x,String(x)]),n)}</div>
  <div class="card" style="padding:4px 14px">${z.items.map(i=>`<div class="row" style="justify-content:space-between;padding:9px 0;border-top:1px solid var(--line)"><span>${esc(i.name)}</span><b class="num" style="white-space:nowrap">${esc(amountText(i,n))}</b></div>`).join('')}</div>
  <div class="small mute" style="margin:6px 4px">Raw weights${n>1?', for '+n+' people. Only your own portion is logged':''}. Salt and spices as you like. Nutrition is an estimate.</div>
  <h2>Steps</h2><ol style="margin:0;padding-left:22px;line-height:1.5">${d.steps.map(s=>`<li style="margin-bottom:9px">${esc(s)}</li>`).join('')}</ol>
  <div class="grid2" style="gap:8px;margin-top:10px">${CR.plan&&DISH[d.id]?'<button class="btn flat" data-act="cookSwap">Swap for another</button><button class="btn flat danger" data-act="cookNo">Never suggest</button>':`<button class="btn flat" data-act="cookSave" ${saved?'disabled':''}>${saved?'Saved':'Save recipe'}</button>`}</div>
  <div class="act"><button class="btn flat" data-act="close">Close</button><button class="pri" data-act="cookLog">I ate this: log it</button></div>`}
ACT.cookN=b=>{cook().n=+b.dataset.v;persist('lib');drawSheet(true)};
const setSwap=(k,s)=>{const c=cook(),sw={};for(const d in c.sw||{})if(d>=today())sw[d]=c.sw[d];sw[k]={...sw[k],[s]:((sw[k]||{})[s]||0)+1};c.sw=sw};
ACT.cookSwap=()=>{const {slot,k}=CR;setSwap(k,slot);persist('lib');CR.d=DISH[planFor(k)[slot]]||CR.d;drawSheet();render()};
ACT.cookNo=()=>{const {d,slot,k}=CR,c=cook(),was=clone(c);c.no=[...(c.no||[]),d.id];persist('lib');closeSheet();render();toast('Won’t suggest it again',()=>{S.cook=was;persist('lib');render()})};
ACT.cookLog=()=>{if(!ready())return;const {d,slot,k}=CR,z=sized(d,slot,k),items=z.items.map(roundItem),dk0=today(),m={id:uid(),t:Date.now(),name:d.name.slice(0,60),items,tot:sumItems(items),src:'cook',est:1,ck:d.id};
  dayDoc(dk0).meals.push(m);persist('d-'+dk0);closeSheet();render();toast(`${m.name} logged · ${fmt(m.tot.kcal)} kcal`,()=>{const x=dayDoc(dk0);x.meals=x.meals.filter(y=>y.id!==m.id);persist('d-'+dk0);render()})};
ACT.cookSave=()=>{const {d,slot,k}=CR,items=sized(d,slot,k).items.map(roundItem);S.recipes.unshift({id:uid(),name:d.name.slice(0,60),servings:1,items,tot:sumItems(items),steps:d.steps,min:d.min});persist('lib');drawSheet(true);toast('Saved in Recipes')};
ACT.cookSaved=b=>{const r=S.recipes.find(x=>x.id===b.dataset.id);if(r)openDish({id:r.id,name:r.name,min:r.min||0,steps:r.steps||[],items:r.items.map(i=>scaleItem(i,1/(r.servings||1))),slot:'m'},null,null,true)};

/* ----- shopping list ----- */
function shopItems(k){const plan=planFor(k),n=cook().n||1,m=new Map();for(const [s] of SLOTS){const d=DISH[plan[s]];if(d)for(const i of sized(d,s,k).items)m.set(i.k,(m.get(i.k)||0)+i.g*n)}
  return[...m].map(([k,g])=>({k,g,name:ING[k][0],p:ING[k][6]==='p'})).sort((a,b)=>a.p-b.p||a.name.localeCompare(b.name))}
const shopText=k=>shopItems(k).filter(i=>!i.p).map(i=>'- '+i.name+': '+amountText(i)).join('\n');
ACT.cookShop=()=>sheet(()=>{const k=cookK(),n=cook().n||1,all=shopItems(k),row=i=>`<label class="check" style="border-top:1px solid var(--line);margin:0;padding:9px 0"><input type="checkbox"> <span class="grow">${esc(i.name)}</span><b class="num">${esc(amountText(i))}</b></label>`;
  return`${shead('Shopping list')}<div class="row" style="margin-bottom:10px"><span class="grow small mute">${k===today()?'Today':'Tomorrow'}’s four meals</span><span class="small mute">For</span>${seg('cookN',[1,2,3,4].map(x=>[x,String(x)]),n)}</div>
  <div class="card" style="padding:2px 14px">${all.filter(i=>!i.p).map(row).join('')}</div><h2>Check your cupboard</h2><div class="card" style="padding:2px 14px">${all.filter(i=>i.p).map(row).join('')||'<div class="small mute" style="padding:10px 0">Just salt and spices.</div>'}</div>
  <div class="act"><button class="btn flat" data-act="close">Done</button><button class="pri" data-act="shopCopy">Copy list</button></div>`});
ACT.shopCopy=async()=>{try{await navigator.clipboard.writeText(shopText(cookK()));toast('List copied')}catch(e){toast('Copying was blocked here')}};

/* ----- filters ----- */
ACT.cookPrefs=()=>sheet(()=>{const c=cook();return`${shead('Suggestions')}<label>Longest cooking time</label>${seg('cookT',[[0,'Any'],[15,'15 min'],[30,'30 min']],c.t||0,'full')}
  <label style="margin-top:14px">Don’t suggest</label><div class="chips" style="flex-wrap:wrap">${AVOID.map(([k,l])=>`<button class="chip${(c.av||[]).includes(k)?' on':''}" data-act="cookAv" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="note">This hides recipes that list these foods. If you have an allergy, still check every label.</div>
  ${(c.no||[]).length?`<button class="btn flat" style="width:100%" data-act="cookClear">Bring back ${c.no.length} hidden recipe${c.no.length>1?'s':''}</button>`:''}<div class="act"><button class="pri" data-act="close">Done</button></div>`});
ACT.cookT=b=>{cook().t=+b.dataset.v;persist('lib');drawSheet(true);render()};
ACT.cookAv=b=>{const c=cook(),v=b.dataset.v,a=c.av||[];c.av=a.includes(v)?a.filter(x=>x!==v):[...a,v];persist('lib');drawSheet(true);render()};
ACT.cookClear=()=>{cook().no=[];persist('lib');drawSheet();render()};

/* ----- use what's in the kitchen ----- */
const MAINS=['chicken','thigh','turkey','kefta','beef','tuna','sardine','whitefish','shrimp','egg','greek','lentils','chickpeas','beans','rice','pasta','couscous','oats','potato','khobz','wrap','tomato','onion','pepper','zucchini','eggplant','carrot','spinach','broccoli','mushroom','banana','avocado','mozz'];
function matches(have){return DISHES.filter(okDish).map(d=>{const need=d.ing.map(x=>x[0]).filter(k=>ING[k][6]!=='p'&&k!=='lemon'),miss=need.filter(k=>!have.includes(k)),hit=need.length-miss.length;return{d,miss,hit}}).filter(x=>x.hit).sort((a,b)=>a.miss.length-b.miss.length||b.hit-a.hit).slice(0,8)}
ACT.cookHave=()=>{IDEAS=null;sheet(haveSheet)};
function haveSheet(){const m=HAVE.length?matches(HAVE):[];
  return`${shead('What do you have?')}<div class="chips" style="flex-wrap:wrap">${MAINS.map(k=>`<button class="chip${HAVE.includes(k)?' on':''}" data-act="have" data-v="${k}">${esc(ING[k][0].split(',')[0].split(' (')[0])}</button>`).join('')}</div>
  ${ai==='ok'?`<div class="row" style="margin-top:12px"><input id="haveTxt" class="grow" placeholder="Anything else? e.g. leftover rice" autocomplete="off"><button class="pri" data-act="cookNew" ${IDEAS==='busy'?'disabled':''}>New ideas</button></div>`:ALONE?'<div class="note">Turn on photo recognition in More to also get brand-new recipes made from these.</div>':''}
  ${IDEAS==='busy'?`<div class="loading"><div class="spin"></div>${AIN} is thinking of something new…</div>`:Array.isArray(IDEAS)?`<h2>New ideas</h2><div class="list">${IDEAS.map((d,i)=>`<button class="li nt" data-act="ideaOpen" data-i="${i}"><span class="t">${esc(d.name)}</span><span class="k num">${fmt(sumItems(d.items).kcal)}<small> kcal</small></span><span class="s">${d.min} min · ${r0(sumItems(d.items).p)} g protein · estimate</span></button>`).join('')}</div>`:IDEAS?`<div class="note" style="color:var(--ink)">${esc(IDEAS.err)}</div>`:''}
  ${m.length?`<h2>You can cook</h2><div class="list">${m.map(x=>`<button class="li nt" data-act="cookOpen" data-id="${x.d.id}" data-s="" data-push="1"><span class="t">${esc(x.d.name)}</span><span class="k small mute">${x.d.min} min</span><span class="s">${x.miss.length?'Missing: '+esc(x.miss.map(k=>ING[k][0].split(',')[0]).join(', ')):'You have everything'}</span></button>`).join('')}</div>`:HAVE.length?'<div class="empty">No recipe uses these yet. Pick one more.</div>':'<div class="empty">Tap what’s in your kitchen.</div>'}`}
ACT.have=b=>{const v=b.dataset.v;HAVE=HAVE.includes(v)?HAVE.filter(x=>x!==v):[...HAVE,v];drawSheet(true)};
ACT.ideaOpen=b=>openDish(IDEAS[+b.dataset.i],null,null,true);
ACT.cookNew=async()=>{
  const extra=($('#haveTxt').value||'').trim().slice(0,200),t=dayTargets(today()),e=dayTotals(today()),left=Math.max(400,Math.min(900,t.kcal-e.kcal)),av=(cook().av||[]).map(k=>AVOID.find(a=>a[0]===k)[1]);
  IDEAS='busy';drawSheet(true);let res;
  try{const o=await aiJSON(`Suggest 3 different simple home-cooked meals for one person who trains and tracks macros. Each about ${r0(left)} kcal with at least 35 g protein, ${cook().t?'at most '+cook().t+' minutes':'ideally under 35 minutes'}, using ingredients easy to find in Morocco. ${HAVE.length||extra?'Build them around what is in the kitchen: '+[...HAVE.map(k=>ING[k][0]),extra].filter(Boolean).join(', ')+'.':''} ${av.length?'Never use: '+av.join(', ')+'.':''} Do not suggest any of these: ${[...new Set([...Object.values(planFor(today())).map(id=>(DISH[id]||{}).name),...S.recipes.slice(0,15).map(r=>r.name)])].filter(Boolean).join('; ')}. Meat, fish and eggs must be cooked through, and the steps must say how to tell. Reply with JSON only: {"recipes":[{"name":"short name","minutes":20,"items":[{"name":"ingredient","grams":0,"kcal":0,"protein":0,"carbs":0,"fat":0,"fiber":0}],"steps":["short step"]}]}`);
    const list=(Array.isArray(o.recipes)?o.recipes:[]).slice(0,3).map(r=>{const m=cleanMeal(r);return{id:'ai'+uid(),name:m.name,min:Math.min(240,Math.round(num(r.minutes)))||30,items:m.items.map(roundItem),steps:(Array.isArray(r.steps)?r.steps:[]).slice(0,12).map(s=>String(s).slice(0,300)),slot:'m'}}).filter(r=>r.steps.length);
    if(!list.length)throw{message:'Nothing usable came back. Try again.'};res=list;
  }catch(x){res={err:aiErr(x)}}
  IDEAS=res;if(SH[SH.length-1]===haveSheet)drawSheet(true);
};
