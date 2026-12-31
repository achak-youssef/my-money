/* ===== cook: what to cook today, in Morocco =====
   Everything here is sold in an ordinary Moroccan souk, hanout, butcher or supermarket. Each day is different, sized to
   the day's calories and built from affordable basics. Works offline, photos included. With photo recognition on,
   "New ideas" adds more. */
/* per 100 g as bought: kcal, protein, carbs, fat, fibre | group | [one, grams for one] | name in Darija
   Bone-in chicken and whole sardines count only the part you eat. */
const ING={
 leg:['Chicken legs, skin off (with bone)',82,13.4,0,2.8,0,'poultry',['leg',250],'fkhad djaj'],chicken:['Chicken breast',120,22.5,0,2.6,0,'poultry',,'sder djaj'],
 kefta:['Minced beef (kefta)',200,19,0,13.5,0,'red',,'kefta'],stew:['Beef in pieces',160,20.5,0,8.5,0,'red',,'l7em begri'],
 sardine:['Fresh sardines, whole',94,12.4,0,4.9,0,'fish',,'sardin'],tuna:['Tuna in oil, drained',190,26,0,9,0,'fish',['small can',56],'ton'],fish:['White fish fillet (merlan, frozen is fine)',84,17.8,0,1.2,0,'fish',,'7out, merla'],
 egg:['Eggs',143,12.6,0.7,9.5,0,'eggs',['egg',50],'bid'],
 yogurt:['Plain yogurt',62,3.6,5,3.2,0,'dairy',['pot',110],'yaghort / danone'],milk:['Milk',56,3.2,4.7,2.7,0,'dairy',,'7lib'],jben:['Fresh cheese (jben)',165,10,4,12,0,'dairy',,'jben'],cheese:['Red cheese (Edam), grated',340,25,2,26,0,'dairy',,'fromage rouge'],
 rice:['Rice, dry',360,7,79,0.7,1.3,'',,'rouz'],pasta:['Pasta, dry',360,12.5,72,1.5,3,'gluten',,'m9aronya'],vermicelli:['Thin vermicelli, dry',355,11.5,74,1.3,3,'gluten',,'cha3riya'],couscous:['Couscous, dry',370,12.5,75,1.5,5,'gluten',,'seksu'],barley:['Cracked barley (belboula), dry',350,10,74,1.5,13,'gluten',,'belboula'],oats:['Oats',375,13,60,7,10,'gluten',,'choufan'],
 khobz:['Khobz (bread)',255,9,51,1.5,4,'gluten',['loaf',220],'khobz'],batbout:['Batbout',260,8.5,52,1.8,3,'gluten',['batbout',80],'batbout'],harcha:['Harcha (semolina bread)',330,7.5,46,12.5,3,'gluten',['piece',80],'7archa'],chickflour:['Chickpea flour',385,22,58,6.5,11,'',,'d9i9 l7emmes'],
 potato:['Potatoes',77,2,17.5,0.1,2.2,'',['potato',170],'batata'],
 lentils:['Lentils, dry',352,24.6,63,1.1,10.7,'',,'3des'],chickpeas:['Chickpeas, cooked, drained',160,8.9,27,2.6,7.6,'',,'7ommes'],beans:['White beans, cooked, drained',125,8.7,22.5,0.5,6.3,'',,'loubia bida'],fava:['Split dried fava beans',341,26,58,1.5,25,'',,'ful m9echer'],peas:['Peas (fresh or frozen)',79,5.4,14,0.4,5,'',,'jelbana'],
 tomato:['Tomatoes',18,0.9,3.9,0.2,1.2,'',['tomato',120],'matisha'],onion:['Onions',40,1.1,9.3,0.1,1.7,'',['onion',110],'besla'],pepper:['Green peppers',22,0.9,4.8,0.2,1.7,'',['pepper',120],'felfla khedra'],zucchini:['Courgettes',17,1.2,3.1,0.3,1,'',['courgette',180],'9er3a khedra'],eggplant:['Aubergines',25,1,5.9,0.2,3,'',['aubergine',280],'denjal'],carrot:['Carrots',41,0.9,9.6,0.2,2.8,'',['carrot',80],'khizzo'],cucumber:['Cucumber',15,0.7,3.6,0.1,0.5,'',['cucumber',180],'khyar'],cauli:['Cauliflower',25,1.9,5,0.3,2,'',,'chiflor'],cabbage:['Cabbage',25,1.3,5.8,0.1,2.5,'',,'krom'],pumpkin:['Pumpkin',26,1,6.5,0.1,0.5,'',,'ger3a 7emra'],greenbeans:['Green beans',31,1.8,7,0.2,2.7,'',,'loubia khedra'],lettuce:['Lettuce',15,1.4,2.9,0.2,1.3,'',,'khess'],turnip:['Turnips',28,0.9,6.4,0.1,1.8,'',['turnip',120],'left'],
 banana:['Bananas',89,1.1,22.8,0.3,2.6,'',['banana',120],'banan'],apple:['Apples',52,0.3,13.8,0.2,2.4,'',['apple',170],'teffa7'],orange:['Oranges',47,0.9,11.8,0.1,2.4,'',['orange',160],'limoun'],dates:['Dates',282,2.5,75,0.4,8,'',['date',9],'tmer'],avocado:['Avocado',160,2,8.5,14.7,6.7,'',['avocado',150],'lavoca'],lemon:['Lemon',29,1.1,9.3,0.3,2.8,'',['lemon',70],'7amed'],
 oil:['Olive oil',884,0,0,100,0,'p',,'zit l3oud'],almonds:['Almonds',579,21,21.6,50,12.5,'nuts',,'louz'],peanut:['Peanuts',585,25,18,49.5,8.5,'nuts',,'kawkaw'],olives:['Olives',145,1,3.8,15,3.3,'',,'zitoun'],garlic:['Garlic',149,6.4,33,0.5,2,'p',['clove',5],'touma'],
};
const SHOPS=[['Butcher','leg chicken kefta stew'],['Fish seller','sardine fish'],['Vegetables and fruit','potato tomato onion pepper zucchini eggplant carrot cucumber cauli cabbage pumpkin greenbeans lettuce turnip peas banana apple orange avocado lemon garlic'],['Bread','khobz batbout harcha'],['Hanout or supermarket','']].map(([n,k])=>[n,k.split(' ')]);
const shopOf=k=>(SHOPS.find(x=>x[1].includes(k))||SHOPS[4])[0];
const ipic=k=>`p/i_${k}.jpg`,dpic=id=>`p/${id}.jpg`;
/* id | name | what it is, in one line | slot: b breakfast, m main, s snack | minutes | ingredient:grams | steps */
const DISHES=`
b1|Eggs in tomato|Matisha w l-bid: eggs cooked in a spiced tomato sauce|b|15|egg:150 tomato:240 garlic:5 oil:6 khobz:85|Grate or chop the tomatoes. Cook them in the oil with garlic, cumin, paprika and salt for 8 minutes, until thick.;Make small wells and crack in the eggs.;Cover on low heat until the whites are set, about 4 minutes.;Eat from the pan with the bread.
b2|Bissara|Thick fava bean soup with olive oil and cumin|b|45|fava:80 garlic:10 oil:9 khobz:70 egg:50|Rinse the fava beans. Boil with the garlic in plenty of water for 35 minutes, until they fall apart.;Blend with salt until smooth; add water if it is too thick.;Top with olive oil, cumin and paprika.;Eat with the bread and a boiled egg (9 minutes).;Cook a big pot: it keeps 3 days in the fridge.
b3|Banana oats|Warm oats with milk and banana|b|8|oats:60 milk:280 banana:120 peanut:12 egg:50|Cook the oats in the milk for 5 minutes, stirring.;Slice the banana on top, add crushed peanuts and cinnamon.;Eat with a boiled egg on the side for protein.
b4|Moroccan breakfast plate|Eggs, jben, olives and bread|b|10|egg:100 jben:50 olives:20 tomato:120 khobz:85 oil:3|Fry or boil the eggs until the whites are firm.;Slice the tomato; add salt and cumin.;Put everything on one plate with the bread.
b5|Cheese omelette|Folded omelette with red cheese and tomato|b|9|egg:150 cheese:25 tomato:80 oil:4 khobz:70|Beat the eggs with salt and pepper.;Pour into a hot oiled pan and pull the edges in as they set.;Add the cheese, fold, and cook 1 more minute.;Eat with tomato and bread.
b6|Harcha with jben and egg|Semolina bread filled with fresh cheese and egg|b|10|harcha:80 jben:50 egg:100 tomato:80|Boil the eggs for 9 minutes and slice them.;Warm the harcha in a dry pan.;Open it and fill with the jben, egg and tomato.
b7|Avocado and egg on bread|Mashed avocado on toasted khobz with eggs|b|11|avocado:75 egg:100 khobz:90 tomato:60 lemon:10|Boil the eggs for 8 minutes.;Toast the bread in a dry pan.;Mash the avocado with lemon, salt and cumin, and spread it.;Top with sliced egg and tomato.
b8|Banana oat pancakes|Small pancakes with only oats, egg and banana|b|15|oats:60 egg:100 banana:120 milk:80 yogurt:110 oil:4|Blend the oats, eggs, banana and milk.;Fry small pancakes in a little oil, 2 minutes on each side.;Eat with the yogurt.
b9|Eggs, bread and olive oil|The 10-minute breakfast|b|10|egg:150 khobz:85 oil:7 cheese:15 orange:160|Boil the eggs for 8 to 9 minutes.;Dip the bread in olive oil with cumin and salt.;Finish with the cheese and an orange.
b10|Hssoua belboula|Hot barley soup with milk|b|25|barley:50 milk:250 egg:100 dates:18|Rinse the barley. Boil it in 3 glasses of water with salt for 18 minutes.;Add the milk and simmer 4 minutes.;Eat with the boiled eggs and the dates.
m1|Chicken tagine with olives and lemon|Djaj m7emmer style: soft chicken, onion sauce, olives|m|55|leg:375 onion:165 olives:30 lemon:20 garlic:5 oil:6 khobz:85|Soften the chopped onion in the oil with garlic, ginger, turmeric, pepper and salt.;Add the chicken and turn it in the spices for 5 minutes.;Add a glass of water, cover, and cook 40 minutes on low heat, until the meat comes off the bone.;Add the olives and lemon, take the lid off and let the sauce thicken 5 minutes.
m2|Kefta and egg tagine|Meatballs in tomato sauce with eggs|m|30|kefta:140 egg:100 tomato:300 onion:55 garlic:5 oil:3 khobz:85|Grate the tomatoes. Cook with the oil, garlic, paprika, cumin and salt for 10 minutes.;Mix the meat with grated onion, cumin and parsley; roll small balls.;Put them in the sauce, cover, and cook 10 minutes until brown right through.;Crack in the eggs and cover until set.
m3|Couscous with vegetables and chicken|Friday couscous, simple version|m|70|leg:250 couscous:75 carrot:80 zucchini:90 pumpkin:100 cabbage:80 turnip:60 onion:55 chickpeas:50 oil:6|Brown the chicken and onion in half the oil with ginger, turmeric, pepper and salt.;Cover with water. Add carrot, turnip and cabbage; cook 25 minutes.;Add the courgette, pumpkin and chickpeas; cook 20 minutes more, until all is soft and the chicken is cooked through.;Pour boiling salted water on the couscous, cover 6 minutes, and fluff with the rest of the oil.;Serve the couscous with the vegetables, chicken and broth on top.
m4|Peas and beef tagine|Jelbana b l7em|m|70|stew:150 peas:170 carrot:80 onion:80 garlic:5 oil:5 khobz:85|Brown the beef with onion, garlic, ginger, turmeric and salt.;Add water to just cover. Simmer covered for 45 minutes, until tender (20 in a pressure cooker).;Add the peas and sliced carrot; cook 18 minutes.;Take the lid off to thicken the sauce.
m5|Loubia|White beans in red sauce, with kefta|m|35|beans:260 kefta:90 tomato:200 onion:80 garlic:8 oil:5 khobz:70|Cook the onion and garlic in the oil until soft. Add the meat and brown it.;Add grated tomato, paprika, cumin, salt and a little chilli.;Add the cooked beans and a glass of water; simmer 20 minutes until thick.;Using dry beans? Soak overnight and boil 60 minutes first.
m6|Lentils with egg|3des: the cheap one that always works|m|40|lentils:95 tomato:150 onion:80 carrot:80 garlic:8 oil:7 egg:100 khobz:40|Put the lentils, grated tomato, chopped onion, carrot, garlic, cumin, paprika and oil in a pot.;Cover with 3 glasses of water. Simmer 30 minutes, until soft.;Salt at the end.;Eat with boiled eggs (9 minutes) and bread.
m7|Harira with eggs and dates|Tomato, lentil and chickpea soup|m|60|stew:80 lentils:40 chickpeas:80 tomato:250 onion:80 vermicelli:20 oil:4 egg:100 dates:18|Brown the small-cut beef and onion in the oil with ginger, turmeric, pepper and salt.;Add blended tomatoes, lentils, celery and coriander, and 4 glasses of water. Simmer 40 minutes, until the beef is tender.;Add the chickpeas and vermicelli; cook 8 minutes.;Eat with boiled eggs and dates.
m8|Grilled sardines and salad|Sardines, tomato salad, bread|m|25|sardine:330 tomato:180 onion:40 pepper:80 lemon:20 oil:5 khobz:110|Ask the fish seller to clean the sardines. Rub with cumin, paprika, garlic, salt and lemon.;Grill or pan-fry 3 to 4 minutes on each side, until the flesh is white and comes off the bone.;Chop the tomato, onion and pepper; dress with oil, salt and cumin.;Eat with bread.
m9|Sardine balls in tomato sauce|Kefta made with sardines|m|40|sardine:320 rice:25 tomato:300 garlic:8 oil:6 khobz:85|Have the sardines cleaned and the bones removed. Mince with garlic, parsley, cumin, paprika, salt and the uncooked rice.;Grate the tomatoes and cook with the oil, garlic and spices for 8 minutes.;Roll small balls, put them in the sauce, cover and cook 22 minutes, until the rice is soft and the fish cooked through.
m10|Rfissa|Chicken and lentils over torn bread, with fenugreek|m|75|leg:330 lentils:40 onion:165 khobz:85 oil:6 garlic:5|Cook the sliced onion and chicken in the oil with ginger, turmeric, ras el hanout, fenugreek (7elba) and salt for 10 minutes.;Add the lentils and 4 glasses of water. Cover 45 minutes, until the chicken comes off the bone.;Tear the bread (or msemen) onto a plate.;Pour the sauce, lentils and chicken over it.
m11|Kefta skewers with salad|Grilled minced beef with bread|m|25|kefta:165 onion:40 tomato:180 cucumber:90 khobz:110 oil:2|Mix the meat with grated onion, parsley, cumin, paprika and salt.;Shape onto skewers or into flat fingers.;Grill or pan-fry 8 minutes, turning, until no pink is left.;Serve with chopped tomato and cucumber, and the bread.
m12|Chicken skewers with potatoes|Marinated chicken breast and oven potatoes|m|40|chicken:180 potato:300 pepper:80 onion:55 tomato:100 lemon:15 oil:9|Cut the chicken into cubes. Mix with half the oil, lemon, garlic, paprika, cumin and salt.;Cut the potatoes into sticks, toss with the rest of the oil and salt, and bake 30 minutes at 220°C.;Thread the chicken with pepper and onion; grill or fry 10 to 12 minutes, until white in the middle.;Serve with the potatoes and tomato.
m13|Roast chicken with potatoes|One oven tray|m|60|leg:375 potato:300 onion:80 garlic:8 lemon:15 oil:9|Heat the oven to 200°C.;Cut the potatoes and onion. Mix with the oil, garlic, paprika, cumin and salt.;Rub the chicken with the same spices and lemon; put it on top.;Bake 45 to 50 minutes, until the potatoes are golden and the chicken juices run clear.
m14|Beef and potato tagine|Batata b l7em, with olives|m|75|stew:150 potato:250 tomato:120 onion:80 olives:20 oil:4 khobz:45|Brown the beef and onion in the oil with ginger, turmeric, cumin and salt.;Add grated tomato and water to cover. Simmer 45 minutes, until nearly tender.;Add the potato pieces and olives; cook 20 minutes until soft.
m15|Fish tagine|White fish with potato, pepper and chermoula|m|45|fish:230 potato:220 tomato:150 pepper:100 carrot:60 lemon:15 garlic:8 oil:11 khobz:40|Make the chermoula: garlic, coriander, cumin, paprika, lemon, salt and oil. Rub half on the fish.;Layer sliced carrot, potato, tomato and pepper in a pan with the rest and half a glass of water. Cover 25 minutes.;Put the fish on top, cover, and cook 12 minutes, until it flakes.
m16|Spaghetti with kefta|Pasta with a meat and tomato sauce|m|30|kefta:120 pasta:85 tomato:250 onion:60 carrot:40 garlic:5 oil:2|Brown the meat with chopped onion, carrot and garlic.;Add grated tomatoes, salt, pepper and thyme; simmer 18 minutes.;Boil the pasta, drain, and mix with the sauce.
m17|Tuna pasta|The 20-minute lunch|m|20|tuna:112 pasta:90 tomato:200 onion:55 garlic:5 olives:15 oil:3|Boil the pasta.;Cook the onion and garlic in the oil, add grated tomato, and simmer 10 minutes.;Add the drained tuna and olives, then the pasta.
m19|Chicken and vegetable rice|One pan, everything together|m|35|chicken:180 rice:75 peas:60 carrot:80 pepper:60 onion:60 oil:10|Fry the small-cut chicken in the oil with turmeric, ginger, salt and pepper until white.;Add the onion, carrot, pepper and peas; cook 4 minutes.;Add the rice and 1.5 times its volume of water.;Cover on low heat 15 minutes, until the water is gone and the chicken is cooked through.
m20|Chickpeas with chicken|7ommes b djaj in a thick sauce|m|45|leg:300 chickpeas:180 onion:110 tomato:120 garlic:5 oil:5 khobz:45|Brown the chicken in the oil with onion, garlic, ginger, turmeric and salt.;Add grated tomato and a glass of water. Cover 30 minutes, until the chicken is cooked through.;Add the cooked chickpeas and simmer 10 minutes.
m21|Tuna, egg and potato sandwich|The hanout bocadillo, made at home|m|25|tuna:112 egg:50 potato:150 tomato:80 lettuce:30 khobz:140 olives:10|Boil the potato in pieces for 15 minutes and the egg for 9.;Open the bread. Spread a little harissa if you like it hot.;Fill with potato, tuna, sliced egg, tomato, lettuce and olives.
m22|Peppers stuffed with kefta and rice|Baked in the oven|m|55|kefta:130 pepper:360 rice:55 tomato:180 onion:50 cheese:12 oil:3|Half-cook the rice, 8 minutes.;Brown the meat with onion, cumin, paprika and salt; mix with the rice and half the grated tomato.;Fill the peppers. Put them in a dish with the rest of the tomato and a little water.;Cover and bake 35 minutes at 190°C; add the cheese for the last 5.
m23|Aubergine and kefta bake|Moroccan-style moussaka|m|60|kefta:130 eggplant:350 tomato:200 potato:120 onion:55 cheese:20 oil:8|Slice the aubergine and potato. Brush with the oil and bake 20 minutes at 200°C.;Brown the meat with onion, garlic, cumin and paprika; add the grated tomato and cook 10 minutes.;Layer the vegetables and meat, add the cheese on top, and bake 20 minutes.
m24|Cauliflower with chicken|Chiflor in chermoula sauce|m|45|leg:330 cauli:300 tomato:120 onion:55 garlic:8 oil:8 khobz:70|Brown the chicken in the oil with onion, garlic, turmeric, cumin and salt.;Add the grated tomato and a glass of water; cover 20 minutes.;Add the cauliflower, coriander and lemon. Cover 15 minutes, until soft and the chicken is cooked through.
m25|Seffa with chicken|Steamed vermicelli over saffron chicken, with cinnamon|m|60|leg:330 vermicelli:80 onion:165 almonds:12 oil:5|Cook the chicken with a lot of sliced onion, the oil, ginger, turmeric, pepper and salt. Add a glass of water and cover 40 minutes, until the meat comes off the bone.;Steam or boil the vermicelli until soft and drain it well.;Put the chicken in the middle and cover it with vermicelli.;Finish with crushed toasted almonds and cinnamon.
m26|Chicken escalope, potatoes and salad|Pan-grilled chicken breast with oven potatoes|m|35|chicken:185 potato:300 lettuce:60 tomato:120 lemon:15 oil:12|Cut the potatoes into sticks, toss with half the oil and salt, and bake 30 minutes at 220°C.;Flatten the chicken and season it with garlic, paprika, lemon and salt.;Fry in the rest of the oil 3 to 4 minutes each side, until white in the middle.;Serve with the salad.
m27|Beef and vegetable chorba|A full soup with vermicelli|m|55|stew:140 potato:120 carrot:100 zucchini:120 turnip:80 tomato:150 vermicelli:35 onion:55 oil:5 khobz:40|Cut everything small.;Brown the beef and onion in the oil with ginger, turmeric, pepper and salt.;Add the vegetables, tomato and 5 glasses of water. Simmer 40 minutes, until the beef is tender.;Add the vermicelli for the last 5 minutes.
m28|Fried fish with salad|7out me9li, with less oil|m|25|fish:230 tomato:180 onion:40 cucumber:90 lemon:20 oil:14 khobz:110|Rub the fish with garlic, cumin, paprika, salt and lemon. Dust with a little flour.;Fry in the hot oil 3 to 4 minutes each side, until golden and flaky.;Serve with chopped tomato, onion and cucumber, and the bread.
m29|Potato omelette (tortilla)|The Tangier and Tetouan classic|m|35|egg:200 potato:280 onion:80 oil:13 tomato:120 khobz:40|Slice the potatoes thin. Cook slowly with the onion in the oil, covered, 15 minutes, until soft.;Mix with the beaten eggs and salt.;Pour back in the pan on low heat 6 minutes. Turn it with a plate; cook 4 minutes more, until set.;Eat with tomato.
m30|Chicken paella|Northern-style yellow rice|m|45|leg:300 rice:80 pepper:100 peas:50 tomato:100 onion:55 garlic:5 oil:7|Brown the chicken in the oil with salt and turmeric.;Add onion, pepper, garlic and grated tomato; cook 8 minutes.;Add the rice, peas and 2.5 times the rice volume of hot water.;Do not stir. Cook 20 minutes, until the rice is dry and the chicken cooked through. Rest 5 minutes.
m31|Batbout with chicken|Stuffed Moroccan pocket bread|m|25|batbout:160 chicken:150 pepper:80 onion:55 tomato:80 lettuce:30 yogurt:40 oil:5|Slice the chicken thin. Fry in the oil with onion, pepper, cumin, paprika and salt, until cooked through.;Mix the yogurt with garlic, lemon and salt.;Warm the batbout, open them, and fill with everything.
m32|Green beans with beef|Loubia khedra b l7em|m|65|stew:150 greenbeans:250 tomato:180 onion:55 garlic:8 oil:6 khobz:85|Brown the beef with onion and garlic in the oil, with ginger, turmeric and salt.;Add grated tomato and water to cover. Simmer 45 minutes, until tender.;Add the beans; cook 15 minutes and let the sauce thicken.
m33|Homemade burger with potatoes|Kefta patty in khobz or batbout|m|35|kefta:140 batbout:80 potato:220 cheese:15 lettuce:30 tomato:80 onion:30 oil:5|Cut the potatoes into wedges, toss with the oil and paprika, and bake 30 minutes at 220°C.;Shape the meat into a flat patty with salt, pepper and cumin.;Cook 4 to 5 minutes each side, until no pink is left. Melt the cheese on top.;Build it in the warm batbout.
m34|Big salad with tuna, egg and potato|Like a Niçoise|m|25|tuna:112 egg:100 potato:220 greenbeans:80 tomato:120 lettuce:60 olives:20 oil:4 lemon:15|Boil the potatoes 15 minutes, with the green beans for the last 6.;Boil the eggs 9 minutes.;Put everything on the lettuce with tomato, tuna and olives.;Dress with oil, lemon and salt.
s1|Yogurt with banana|Two pots of yogurt and a banana|s|2|yogurt:220 banana:60|Slice the banana into the yogurt. Add cinnamon.
s2|Peanuts and an orange|Kawkaw and a limouna|s|1|peanut:25 orange:160|Eat them together. Choose unsalted peanuts if you can.
s3|Milk and dates|7lib w tmer|s|1|milk:250 dates:36|A glass of cold milk with the dates.
s4|Two boiled eggs|With cumin and salt|s|10|egg:100 cucumber:90|Boil the eggs 9 minutes.;Eat with cumin, salt and cucumber.
s5|Apple and almonds|Nothing to cook|s|2|apple:170 almonds:15 yogurt:110|Slice the apple; eat with the almonds and yogurt.
s6|Banana milkshake|Jus banane, without sugar|s|3|milk:250 banana:90|Blend the milk and banana with a few ice cubes.
s7|Kalinté|Tangier’s baked chickpea flour cake|s|50|chickflour:45 egg:25 oil:5|Whisk the chickpea flour with 3 times its weight of water, the egg, oil and salt. Rest 30 minutes if you can.;Pour into an oiled dish and bake 35 minutes at 220°C, until golden on top.;Eat with cumin and harissa.
s8|Warm chickpeas with cumin|7ommes b l-kamoun|s|6|chickpeas:150 oil:2 lemon:10|Warm the cooked chickpeas in a little water.;Drain; add cumin, salt, lemon and a little oil.
`.trim().split('\n').map(l=>{const [id,name,sub,slot,min,ing,st]=l.split('|');return{id,name,sub,slot,min:+min,ing:ing.split(' ').map(x=>{const [k,g]=x.split(':');return[k,+g]}),steps:st.split(';').map(s=>s.trim())}});
const DISH=Object.fromEntries(DISHES.map(d=>[d.id,d]));
const SLOTS=[['b','Breakfast','b',.25],['l','Lunch','m',.33],['d','Dinner','m',.32],['s','Snack','s',.10]];
const AVOID=[['fish','Fish'],['eggs','Eggs'],['dairy','Dairy'],['red','Beef'],['poultry','Chicken'],['nuts','Nuts'],['gluten','Wheat and oats']];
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
function amount(k,g){const u=ING[k][7];if(u){const step=['egg','small can','triangle'].includes(u[0])?1:u[0]==='loaf'?.25:.5,n=Math.max(step,Math.round(g/u[1]/step)*step);return n*u[1]}return g<20?Math.max(1,Math.round(g)):Math.round(g/5)*5}
const itemOf=(k,g)=>{const [n,kc,p,c,f,fib]=ING[k],s=g/100;return{name:n,g,kcal:kc*s,p:p*s,c:c*s,f:f*s,fib:fib*s}};
const MEATY=new Set(['leg','chicken','kefta','stew','sardine','tuna','fish','egg','yogurt','jben']);
const itemsAt=(d,s,q=1)=>d.ing.map(([k,g])=>({k,...itemOf(k,amount(k,g*s*(MEATY.has(k)?q:1)))}));
/* calories first; then a bit more of the meat, fish, egg or yogurt when the meal is short of its share of protein */
function sized(d,slot,k){
  if(d.items)return{items:d.items,t:sumItems(d.items)};
  const share=(SLOTS.find(s=>s[0]===slot)||SLOTS[1])[3],tg=dayTargets(k),want=tg.kcal*share,wp=tg.p*share;let best=null;
  for(const q of[1,1.15,1.3,1.5,1.75,2])for(let s=.5;s<=1.81;s+=.05){const items=itemsAt(d,s,q),t=sumItems(items),e=Math.abs(t.kcal-want)/want+Math.max(0,wp-t.p)/wp*.9+(q-1)*.03;if(!best||e<best.e)best={items,t,e}}
  return best;
}
const frac=n=>{const w=Math.floor(n),q=Math.round((n-w)*4);return(w||'')+['','¼','½','¾'][q]||'0'};
function amountText(i,ppl=1){const g=i.g*ppl,u=i.k&&ING[i.k][7];
  if(u){const n=g/u[1];const m=Math.round(n*4)/4;return frac(m)+' '+(m>1?u[0]==='loaf'?'loaves':u[0]+(/o$/.test(u[0])?'es':'s'):u[0])+(['egg','clove','triangle','leg'].includes(u[0])?'':' ('+r0(g)+' g)')}
  if(i.k==='oil')return(g>=14?frac(Math.round(g/14*2)/2)+' tbsp':Math.max(1,Math.round(g/4.7))+' tsp')+' ('+r0(g)+' g)';
  return r0(g)+' g'}

/* ----- the card on the dashboard ----- */
let CD=null,CR=null,HAVE=[],IDEAS=null;                // day shown, recipe open, ingredients picked, fresh ideas
const cookedOn=k=>new Set(getDay(k).meals.map(m=>m.ck).filter(Boolean));
function cookCard(k){
  const plan=planFor(k),done=cookedOn(k),rows=SLOTS.map(([s,l])=>{const d=DISH[plan[s]];if(!d)return`<div class="li nt"><span class="t mute">${l}</span><span class="s">Nothing fits your filters</span></div>`;const z=sized(d,s,k);
    return`<button class="li dish" data-act="cookOpen" data-id="${d.id}" data-s="${s}" data-k="${k}"><span class="dimg"><img src="${dpic(d.id)}" alt="" loading="lazy">${done.has(d.id)?'<i class="eaten">'+ICON.check+'</i><span class="sr">Eaten ✓</span>':''}</span><span class="t"><small>${l}</small>${esc(d.name)}</span><span class="k chev" aria-hidden="true"></span><span class="s">${fmt(z.t.kcal)} kcal · ${r0(z.t.p)} g protein · ${d.min} min</span></button>`}).join('');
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
/* pictures: every ingredient has one; brand-new ideas borrow them by matching the name */
const WORDS={leg:/chicken (leg|thigh|drum)/i,chicken:/chicken/i,kefta:/minced|ground|kefta/i,stew:/beef|lamb|meat/i,sardine:/sardine/i,tuna:/tuna/i,fish:/fish|merlan|hake/i,egg:/^eggs?\b| eggs?\b/i,yogurt:/yog/i,milk:/milk/i,jben:/jben|fresh cheese/i,cheese:/cheese/i,rice:/rice/i,vermicelli:/vermicelli/i,pasta:/pasta|spaghetti|penne|macaroni/i,couscous:/couscous/i,barley:/barley/i,oats:/oat/i,batbout:/batbout/i,harcha:/harcha/i,khobz:/bread|khobz/i,chickflour:/chickpea flour/i,potato:/potato/i,lentils:/lentil/i,chickpeas:/chickpea/i,greenbeans:/green bean/i,fava:/fava|broad bean/i,beans:/bean/i,peas:/\bpeas?\b/i,tomato:/tomato/i,onion:/onion/i,pepper:/(bell|green|red|sweet) pepper|peppers/i,zucchini:/courgette|zucchini/i,eggplant:/aubergine|eggplant/i,carrot:/carrot/i,cucumber:/cucumber/i,cauli:/cauliflower/i,cabbage:/cabbage/i,pumpkin:/pumpkin|squash/i,lettuce:/lettuce|salad/i,turnip:/turnip/i,banana:/banana/i,apple:/apple/i,orange:/orange/i,dates:/\bdates?\b/i,avocado:/avocado/i,lemon:/lemon/i,oil:/oil/i,almonds:/almond/i,peanut:/peanut/i,olives:/olives/i,garlic:/garlic/i};
const keyOf=i=>i.k||Object.keys(WORDS).find(k=>WORDS[k].test(i.name))||null;
function ingTile(i,n){const k=keyOf(i),nm=i.k?ING[i.k][0].split(' (')[0]:i.name;return`<${k?`button data-act="ingOpen" data-k="${k}"`:'div'} class="ing">${k?`<img src="${ipic(k)}" alt="" loading="lazy">`:`<span class="noimg">${ICON.apple}</span>`}<b>${esc(amountText(i,n))}</b><span>${esc(nm)}</span></${k?'button':'div'}>`}
const collage=items=>{const ks=[...new Set(items.map(keyOf).filter(Boolean))].slice(0,4);return ks.length>1?`<div class="collage n${ks.length}">${ks.map(k=>`<img src="${ipic(k)}" alt="">`).join('')}</div>`:''};
/* the things a step uses, shown next to it */
function stepPics(s,items){const t=s.toLowerCase(),ks=[...new Set(items.map(keyOf).filter(k=>k&&(k==='kefta'?/meat|kefta/:k==='stew'?/beef|meat/:k==='khobz'?/bread/:k==='leg'?/chicken/:WORDS[k]).test(t)))].slice(0,4);return ks.length?`<span class="spics">${ks.map(k=>`<img src="${ipic(k)}" alt="" loading="lazy">`).join('')}</span>`:''}
ACT.ingOpen=b=>{const k=b.dataset.k,g=ING[k];if(g)pushSheet(()=>`${shead(g[0])}<img class="dhero" src="${ipic(k)}" alt="${esc(g[0])}"><div class="list" style="margin-top:12px"><div class="li nt"><span class="t">In Darija</span><span class="k" style="font-size:16px">${esc(g[8])}</span></div><div class="li nt"><span class="t">Where to buy</span><span class="k" style="font-size:16px">${esc(shopOf(k))}</span></div></div>`)};
function dishSheet(){const {d,slot,k}=CR,z=sized(d,slot,k),n=cook().n||1,saved=S.recipes.some(r=>r.name===d.name);
  return`${shead(d.name)}
  ${DISH[d.id]?`<img class="dhero" src="${dpic(d.id)}" alt="${esc(d.name)}">`:collage(z.items)}
  ${d.sub?`<p class="dsub">${esc(d.sub)}</p>`:''}
  <div class="facts"><div><b>${fmt(z.t.kcal)}</b><span>kcal</span></div><div><b>${r0(z.t.p)} g</b><span>protein</span></div><div><b>${r0(z.t.c)} g</b><span>carbs</span></div><div><b>${r0(z.t.f)} g</b><span>fat</span></div><div><b>${d.min||'–'}</b><span>min</span></div></div>
  <div class="row" style="margin:16px 0 8px"><b class="grow" style="font-size:19px">Ingredients</b><span class="small mute">Cook for</span>${seg('cookN',[1,2,3,4].map(x=>[x,String(x)]),n)}</div>
  <div class="igrid">${z.items.map(i=>ingTile(i,n)).join('')}</div>
  <div class="small mute" style="margin:8px 4px">${n>1?'Amounts for '+n+' people. Only your own portion is logged. ':''}Plus salt and spices. Nutrition is an estimate.</div>
  <h2>Steps</h2><ol class="steps">${d.steps.map(s=>`<li><span>${esc(s)}</span>${stepPics(s,z.items)}</li>`).join('')}</ol>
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
const shopText=k=>{const all=shopItems(k).filter(i=>!i.p);return SHOPS.map(([n])=>{const l=all.filter(i=>shopOf(i.k)===n);return l.length?n.toUpperCase()+'\n'+l.map(i=>'- '+i.name.split(' (')[0]+' ('+ING[i.k][8]+'): '+amountText(i)).join('\n'):''}).filter(Boolean).join('\n\n')};
ACT.cookShop=()=>sheet(()=>{const k=cookK(),n=cook().n||1,all=shopItems(k),row=i=>`<label class="check shop"><input type="checkbox"><img src="${ipic(i.k)}" alt="" loading="lazy"><span class="grow">${esc(i.name.split(' (')[0])}<small>${esc(ING[i.k][8])}</small></span><b class="num">${esc(amountText(i))}</b></label>`;
  return`${shead('Shopping list')}<div class="row" style="margin-bottom:4px"><span class="grow small mute">${k===today()?'Today':'Tomorrow'}’s four meals</span><span class="small mute">For</span>${seg('cookN',[1,2,3,4].map(x=>[x,String(x)]),n)}</div>
  ${SHOPS.map(([nm])=>{const l=all.filter(i=>!i.p&&shopOf(i.k)===nm);return l.length?`<h2>${nm}</h2><div class="card" style="padding:2px 14px">${l.map(row).join('')}</div>`:''}).join('')}${all.some(i=>i.p)?`<h2>Check your kitchen first</h2><div class="card" style="padding:2px 14px">${all.filter(i=>i.p).map(row).join('')}</div>`:''}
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
const MAINS=['egg','leg','chicken','kefta','stew','sardine','fish','tuna','lentils','chickpeas','beans','fava','rice','pasta','couscous','oats','khobz','batbout','potato','tomato','onion','pepper','zucchini','eggplant','carrot','cauli','peas','greenbeans','pumpkin','milk','yogurt','jben','cheese','banana'];
function matches(have){return DISHES.filter(okDish).map(d=>{const need=d.ing.map(x=>x[0]).filter(k=>ING[k][6]!=='p'&&!['lemon','garlic'].includes(k)),miss=need.filter(k=>!have.includes(k)),hit=need.length-miss.length;return{d,miss,hit}}).filter(x=>x.hit).sort((a,b)=>a.miss.length-b.miss.length||b.hit-a.hit).slice(0,8)}
ACT.cookHave=()=>{IDEAS=null;sheet(haveSheet)};
function haveSheet(){const m=HAVE.length?matches(HAVE):[];
  return`${shead('What do you have?')}<div class="igrid pick">${MAINS.map(k=>`<button class="ing${HAVE.includes(k)?' on':''}" aria-pressed="${HAVE.includes(k)}" data-act="have" data-v="${k}"><img src="${ipic(k)}" alt="" loading="lazy"><span>${esc(ING[k][0].split(',')[0].split(' (')[0])}</span></button>`).join('')}</div>
  ${ai==='ok'?`<div class="row" style="margin-top:12px"><input id="haveTxt" class="grow" placeholder="Anything else? e.g. leftover rice" autocomplete="off"><button class="pri" data-act="cookNew" ${IDEAS==='busy'?'disabled':''}>New ideas</button></div>`:ALONE?'<div class="note">Turn on photo recognition in More to also get brand-new recipes made from these.</div>':''}
  ${IDEAS==='busy'?`<div class="loading"><div class="spin"></div>${AIN} is thinking of something new…</div>`:Array.isArray(IDEAS)?`<h2>New ideas</h2><div class="list">${IDEAS.map((d,i)=>`<button class="li nt" data-act="ideaOpen" data-i="${i}"><span class="t">${esc(d.name)}</span><span class="k num">${fmt(sumItems(d.items).kcal)}<small> kcal</small></span><span class="s">${d.min} min · ${r0(sumItems(d.items).p)} g protein · estimate</span></button>`).join('')}</div>`:IDEAS?`<div class="note" style="color:var(--ink)">${esc(IDEAS.err)}</div>`:''}
  ${m.length?`<h2>You can cook</h2><div class="list">${m.map(x=>`<button class="li dish" data-act="cookOpen" data-id="${x.d.id}" data-s="" data-push="1"><span class="dimg"><img src="${dpic(x.d.id)}" alt="" loading="lazy"></span><span class="t">${esc(x.d.name)}</span><span class="k small mute">${x.d.min} min</span><span class="s">${x.miss.length?'Missing: '+esc(x.miss.map(k=>ING[k][0].split(',')[0]).join(', ')):'You have everything'}</span></button>`).join('')}</div>`:HAVE.length?'<div class="empty">No recipe uses these yet. Pick one more.</div>':'<div class="empty">Tap what’s in your kitchen.</div>'}`}
ACT.have=b=>{const v=b.dataset.v;HAVE=HAVE.includes(v)?HAVE.filter(x=>x!==v):[...HAVE,v];drawSheet(true)};
ACT.ideaOpen=b=>openDish(IDEAS[+b.dataset.i],null,null,true);
ACT.cookNew=async()=>{
  const extra=($('#haveTxt').value||'').trim().slice(0,200),t=dayTargets(today()),e=dayTotals(today()),left=Math.max(400,Math.min(900,t.kcal-e.kcal)),av=(cook().av||[]).map(k=>AVOID.find(a=>a[0]===k)[1]);
  IDEAS='busy';drawSheet(true);let res;
  try{const o=await aiJSON(`Suggest 3 different simple home-cooked meals for one person who trains and tracks macros. Each about ${r0(left)} kcal with at least 35 g protein, ${cook().t?'at most '+cook().t+' minutes':'ideally under 35 minutes'}, for a normal Moroccan household on a budget. Use ONLY foods from this list, plus salt, common Moroccan spices, fresh herbs, flour, tomato paste and vinegar: ${Object.values(ING).map(g=>g[0]).join('; ')}. Prefer Moroccan and everyday family dishes, no imported or specialty products. ${HAVE.length||extra?'Build them around what is in the kitchen: '+[...HAVE.map(k=>ING[k][0]),extra].filter(Boolean).join(', ')+'.':''} ${av.length?'Never use: '+av.join(', ')+'.':''} Do not suggest any of these: ${[...new Set([...Object.values(planFor(today())).map(id=>(DISH[id]||{}).name),...S.recipes.slice(0,15).map(r=>r.name)])].filter(Boolean).join('; ')}. Meat, fish and eggs must be cooked through, and the steps must say how to tell. Reply with JSON only: {"recipes":[{"name":"short name","minutes":20,"items":[{"name":"ingredient","grams":0,"kcal":0,"protein":0,"carbs":0,"fat":0,"fiber":0}],"steps":["short step"]}]}`);
    const list=(Array.isArray(o.recipes)?o.recipes:[]).slice(0,3).map(r=>{const m=cleanMeal(r);return{id:'ai'+uid(),name:m.name,min:Math.min(240,Math.round(num(r.minutes)))||30,items:m.items.map(roundItem),steps:(Array.isArray(r.steps)?r.steps:[]).slice(0,12).map(s=>String(s).slice(0,300)),slot:'m'}}).filter(r=>r.steps.length);
    if(!list.length)throw{message:'Nothing usable came back. Try again.'};res=list;
  }catch(x){res={err:aiErr(x)}}
  IDEAS=res;if(SH[SH.length-1]===haveSheet)drawSheet(true);
};
