'use strict';
/* Food photos: all from Wikimedia Commons, free to use with credit. Cropped and resized. file: [title, author, licence, page] */
const CREDITS={
"b1": [
"Shakshuka by Calliopejen1",
"Calliopejen1",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Shakshuka_by_Calliopejen1.jpg"
],
"b2": [
"Bissara Moroccan split pea and fava bean soup",
"Ruby Josephine Smith",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Bissara_Moroccan_split_pea_and_fava_bean_soup.jpg"
],
"b3": [
"Porrrrrrage",
"Comotoze",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Porrrrrrage.jpg"
],
"b4": [
"Moroccan breakfast with khlii eggs tagine amlou olive oil and tea",
"الحمازي",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Moroccan_breakfast_with_khlii_eggs_tagine_amlou_olive_oil_and_tea.jpg"
],
"b5": [
"Omelet With Fixings",
"Stripey the crab",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Omelet_With_Fixings.jpg"
],
"b6": [
"Harcha Mbesses galette de semoule algérienne",
"SamAlNumidi",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Harcha_Mbesses_galette_de_semoule_alg%C3%A9rienne.jpg"
],
"b7": [
"Avocado toast",
"Pequeño mar",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Avocado_toast.jpg"
],
"b8": [
"Banana on pancake",
"Brandon Martin-Anderson",
"CC BY-SA 2.0",
"https://commons.wikimedia.org/wiki/File:Banana_on_pancake.jpg"
],
"b9": [
"-2019-12-06 Boiled egg with toasted soliders, Trimingham",
"Kolforn (Kolforn)\nI'd appreciate if you could mail me (Kolforn@gmail.com) if you",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:-2019-12-06_Boiled_egg_with_toasted_soliders,_Trimingham.JPG"
],
"b10": [
"Oatmeal (1)",
"Renee Comet (Photographer)",
"Public domain",
"https://commons.wikimedia.org/wiki/File:Oatmeal_(1).jpg"
],
"m1": [
"Moroccan food-Chicken tagine with preserved lemons and olives-02",
"Foodista",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Moroccan_food-Chicken_tagine_with_preserved_lemons_and_olives-02.jpg"
],
"m2": [
"Tajine de boulettes de viande hachée aux oeufs",
"Fatima zahra Charif Khalifi",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Tajine_de_boulettes_de_viande_hach%C3%A9e_aux_oeufs.jpg"
],
"m3": [
"Moroccan couscous with chicken chickpeas and vegetables in a large dish",
"الحمازي",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Moroccan_couscous_with_chicken_chickpeas_and_vegetables_in_a_large_dish.jpg"
],
"m4": [
"Tajine marocain avec pomme de terre",
"Medelbaz",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Tajine_marocain_avec_pomme_de_terre.jpg"
],
"m5": [
"Etli kuru fasulye",
"E4024",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Etli_kuru_fasulye.jpg"
],
"m6": [
"Plat lintiles",
"Lucyin",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Plat_lintiles.JPG"
],
"m7": [
"Marokańska Harira z dodatkami",
"AxlsPacific",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Maroka%C5%84ska_Harira_z_dodatkami.jpg"
],
"m8": [
"Sardinhas assadas",
"Duarte Briz",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Sardinhas_assadas.jpg"
],
"m9": [
"Liat Portal for Foodie Disorder - Moroccan style fish balls for Shabbat",
"HaJunkiyada",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Moroccan_style_fish_balls_for_Shabbat.jpg"
],
"m10": [
"ERrfisa",
"مصطفى ملو",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:ERrfisa.jpg"
],
"m11": [
"Şiş köfte (with tomato sauce)",
"E4024",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:%C5%9Ei%C5%9F_k%C3%B6fte_(with_tomato_sauce).jpg"
],
"m12": [
"Herb-Marinated Chicken Skewers with French Fries",
"Sannidhishetty",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Herb-Marinated_Chicken_Skewers_with_French_Fries.jpg"
],
"m13": [
"Chicken leg quarter 20260412 145303",
"Vauia Rex",
"CC0",
"https://commons.wikimedia.org/wiki/File:Chicken_leg_quarter_20260412_145303.jpg"
],
"m14": [
"Tajine marocain",
"Bawdeep2010",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Tajine_marocain.jpg"
],
"m15": [
"Tajine de poisson Marocain",
"Jobsdev",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Tajine_de_poisson_Marocain.jpg"
],
"m16": [
"Spaghetti bolognese at Allun Grilli",
"JIP",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Spaghetti_bolognese_at_Allun_Grilli.jpg"
],
"m17": [
"Pasta with tuna and tomatoes (21166418558)",
"Luca Nebuloni from Milan, Italy",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Pasta_with_tuna_and_tomatoes_(21166418558).jpg"
],
"m19": [
"Arroz-con-Pollo",
"Kobako",
"CC BY-SA 2.5",
"https://commons.wikimedia.org/wiki/File:Arroz-con-Pollo.jpg"
],
"m20": [
"Chickpea stew",
"E4024",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Chickpea_stew.jpg"
],
"m21": [
"Tostadadeatunytomate",
"Ezarate",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Tostadadeatunytomate.jpg"
],
"m22": [
"Légumes farcis",
"Marianne Casamance",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:L%C3%A9gumes_farcis.jpg"
],
"m23": [
"Moussaka at Taverna Zorbas",
"JIP",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Moussaka_at_Taverna_Zorbas.jpg"
],
"m24": [
"Aloo gobi",
"Unknown",
"CC BY-SA 2.0",
"https://commons.wikimedia.org/wiki/File:Aloo_gobi.jpg"
],
"m25": [
"Seffa (Maroc)",
"Indiana Younes",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Seffa_(Maroc).jpg"
],
"m26": [
"Chiken Steaks in Pakistan",
"FarhanTahir90",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Chiken_Steaks_in_Pakistan.jpg"
],
"m27": [
"Bean soup with tomatoes and red peppers",
"Gillgaramond",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Bean_soup_with_tomatoes_and_red_peppers.jpeg"
],
"m28": [
"Fried sole",
"E4024",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Fried_sole.jpg"
],
"m29": [
"Tortilla de patatas con cebolla",
"Mentxuwiki",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Tortilla_de_patatas_con_cebolla.jpg"
],
"m30": [
"Arroz con pollo a la chorrera",
"El Mono Español",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Arroz_con_pollo_a_la_chorrera.jpg"
],
"m31": [
"Pain fourré",
"mostafa zerig",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Pain_fourr%C3%A9.jpg"
],
"m32": [
"Etli taze fasulye",
"E4024",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Etli_taze_fasulye.jpg"
],
"m33": [
"Un burger maison (décembre 2020)",
"Benoît Prieur",
"CC0",
"https://commons.wikimedia.org/wiki/File:Un_burger_maison_(d%C3%A9cembre_2020).jpg"
],
"m34": [
"Salade Niçoise jenny downing",
"jenny downing",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Salade_Ni%C3%A7oise_jenny_downing.jpg"
],
"s1": [
"Yogurt with raisins and banana - Massachusetts",
"Daderot",
"CC0",
"https://commons.wikimedia.org/wiki/File:Yogurt_with_raisins_and_banana_-_Massachusetts.jpg"
],
"s2": [
"Dry Roasted Virginia Peanuts",
"Gogerr",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Dry_Roasted_Virginia_Peanuts.jpg"
],
"s3": [
"Breakfasting",
"Looi",
"Public domain",
"https://commons.wikimedia.org/wiki/File:Breakfasting.jpg"
],
"s4": [
"Boiled Egg - Crossection",
"Ramesh NG",
"CC BY-SA 2.0",
"https://commons.wikimedia.org/wiki/File:Boiled_Egg_-_Crossection.jpg"
],
"s5": [
"Liat Portal for Foodie Disorder - Apple slices with honey for Rosh Hashanah",
"HaJunkiyada",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Apple_slices_with_honey_for_Rosh_Hashanah.jpg"
],
"s6": [
"Banana Smoothie",
"Ourlibrary",
"CC0",
"https://commons.wikimedia.org/wiki/File:Banana_Smoothie.jpg"
],
"s7": [
"Karantika Algerian",
"Plwnt",
"CC0",
"https://commons.wikimedia.org/wiki/File:Karantika_Algerian.jpg"
],
"s8": [
"Chickpeas - The Coconut Island 2025-10-05",
"Andy Li",
"CC0",
"https://commons.wikimedia.org/wiki/File:Chickpeas_-_The_Coconut_Island_2025-10-05.jpg"
],
"i_leg": [
"Raw leg chicken quarters",
"Baoothersks",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Raw_leg_chicken_quarters.jpg"
],
"i_chicken": [
"Kycklingfilé",
"Dnor",
"Public domain",
"https://commons.wikimedia.org/wiki/File:Kycklingfil%C3%A9.jpg"
],
"i_kefta": [
"Hackfleisch-1",
"No machine-readable author provided. Rainer Zenz assumed (based on copyright cla",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Hackfleisch-1.jpg"
],
"i_stew": [
"Raw beef",
"Halima Waziri",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Raw_beef.jpg"
],
"i_sardine": [
"Beach-sea-animal-food-seafood-fresh-1084632-pxhere",
"PxHere",
"CC0",
"https://commons.wikimedia.org/wiki/File:Beach-sea-animal-food-seafood-fresh-1084632-pxhere.jpg"
],
"i_tuna": [
"Tuna can (2)",
"I would appreciate being notified if you use my work outside Wikimedia.\nDo not c",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Tuna_can_(2).jpg"
],
"i_fish": [
"Southern blue whiting fillet",
"Svetlana Tkachenko",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Southern_blue_whiting_fillet.jpg"
],
"i_egg": [
"Fresh brown eggs arranged in a carton on wooden kitchen counter ready for cooking or baking",
"Shixart1985",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Fresh_brown_eggs_arranged_in_a_carton_on_wooden_kitchen_counter_ready_for_cooking_or_baking.jpg"
],
"i_yogurt": [
"Plain Yogurt",
"Alabama Extension",
"CC0",
"https://commons.wikimedia.org/wiki/File:Plain_Yogurt.jpg"
],
"i_milk": [
"Milk bottle and two doughnuts",
"www.Pixel.la Free Stock Photos",
"CC0",
"https://commons.wikimedia.org/wiki/File:Milk_bottle_and_two_doughnuts.jpg"
],
"i_jben": [
"Farmer Cheese",
"Dagibit at English Wikipedia",
"Public domain",
"https://commons.wikimedia.org/wiki/File:Farmer_Cheese.jpeg"
],
"i_cheese": [
"Grated cheese Annie Mole",
"Annie Mole",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Grated_cheese_Annie_Mole.jpg"
],
"i_rice": [
"Uncooked ST25 rice on bamboo surface",
"VinhNguyen.1257",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Uncooked_ST25_rice_on_bamboo_surface.jpg"
],
"i_pasta": [
"Penne rigate",
"Stilfehler",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Penne_rigate.jpg"
],
"i_vermicelli": [
"Capelli angelo",
"Popo le Chien",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Capelli_angelo.jpg"
],
"i_couscous": [
"Semolina, Icosium, Paris 001",
"Guilhem Vellut from Paris, France",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Semolina,_Icosium,_Paris_001.jpg"
],
"i_barley": [
"Barley grains",
"국립국어원",
"CC BY-SA 2.0 kr",
"https://commons.wikimedia.org/wiki/File:Barley_grains.jpg"
],
"i_oats": [
"Rolled oats",
"en:user:Hankwang",
"Public domain",
"https://commons.wikimedia.org/wiki/File:Rolled_oats.jpg"
],
"i_khobz": [
"The Moroccan bread",
"Bidiyoutchi",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:The_Moroccan_bread.jpg"
],
"i_batbout": [
"Batbout",
"مصطفى ملو",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Batbout.jpg"
],
"i_harcha": [
"Harcha (Homemade)",
"Tamorlan",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Harcha_(Homemade).jpg"
],
"i_chickflour": [
"Gram flour AvL",
"AlexanderVanLoon",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Gram_flour_AvL.jpg"
],
"i_potato": [
"Kabale Irish Potato Market in Western Uganda 05",
"B722N",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Kabale_Irish_Potato_Market_in_Western_Uganda_05.jpg"
],
"i_lentils": [
"Green lentils",
"Tiia Monto",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Green_lentils.jpg"
],
"i_chickpeas": [
"Ordinary chickpeas in a ceramic bowl",
"AlixSaz",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Ordinary_chickpeas_in_a_ceramic_bowl.jpg"
],
"i_beans": [
"Porotos alubia blancos hidratados en remojo",
"Horacio Cambeiro",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Porotos_alubia_blancos_hidratados_en_remojo.jpg"
],
"i_fava": [
"Haba Seca (5200438887)",
"Leslie Seaton from Seattle, WA, USA",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Haba_Seca_(5200438887).jpg"
],
"i_peas": [
"Green peas batch",
"Fd52",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Green_peas_batch.jpg"
],
"i_tomato": [
"Tomato je",
"Softeis",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Tomato_je.jpg"
],
"i_onion": [
"Three whole red onions",
"Anja",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Three_whole_red_onions.jpg"
],
"i_pepper": [
"Green Bell Pepper",
"Gaurav Dhwaj Khadka",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Green_Bell_Pepper.jpg"
],
"i_zucchini": [
"-2020-08-02 Courgettes (Cucurbita pepo), Trimingham, Norfolk",
"Kolforn (Kolforn)\nI'd appreciate if you could mail me (Kolforn@gmail.com) if you",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:-2020-08-02_Courgettes_(Cucurbita_pepo),_Trimingham,_Norfolk.JPG"
],
"i_eggplant": [
"Eggplants (Aubergines) for Sale in Market - Gjirokastra - Albania (40604346550)",
"Adam Jones from Kelowna, BC, Canada",
"CC BY-SA 2.0",
"https://commons.wikimedia.org/wiki/File:Eggplants_(Aubergines)_for_Sale_in_Market_-_Gjirokastra_-_Albania_(40604346550).jpg"
],
"i_carrot": [
"Carrots at Ljubljana Central Market",
"domdomegg",
"CC BY 4.0",
"https://commons.wikimedia.org/wiki/File:Carrots_at_Ljubljana_Central_Market.JPG"
],
"i_cucumber": [
"Kurkkuja",
"Photo taken by Muu-karhu",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Kurkkuja.jpg"
],
"i_cauli": [
"Cauliflower heads on a shelf",
"Jeffery Martin",
"CC0",
"https://commons.wikimedia.org/wiki/File:Cauliflower_heads_on_a_shelf.jpg"
],
"i_cabbage": [
"Chou cabus blanc 01",
"Coyau",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Chou_cabus_blanc_01.jpg"
],
"i_pumpkin": [
"Fruits and Vegetables (20161021-AMS-LSC-0179)",
"USDAgov",
"Public domain",
"https://commons.wikimedia.org/wiki/File:Fruits_and_Vegetables_(20161021-AMS-LSC-0179).jpg"
],
"i_greenbeans": [
"Macro of Fresh Green Beans Buncis",
"Undeka 11",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Macro_of_Fresh_Green_Beans_Buncis.jpg"
],
"i_lettuce": [
"Lettuce stack wide",
"Jeffery Martin",
"CC0",
"https://commons.wikimedia.org/wiki/File:Lettuce_stack_wide.jpg"
],
"i_turnip": [
"Turnip 2622027",
"thebittenword.com",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Turnip_2622027.jpg"
],
"i_banana": [
"Bananas on black background 02",
"Krzysztof Golik",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Bananas_on_black_background_02.jpg"
],
"i_apple": [
"Red Apple",
"Abhijit Tembhekar from Mumbai, India",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Red_Apple.jpg"
],
"i_orange": [
"Orange-Fruit-Pieces",
"Evan-Amos",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Orange-Fruit-Pieces.jpg"
],
"i_dates": [
"Pile of Wet Dates at Barkin Dogo Market, Kaduna North",
"Samsule2",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Pile_of_Wet_Dates_at_Barkin_Dogo_Market,_Kaduna_North.jpg"
],
"i_avocado": [
"Liat Portal for Foodie Disorder - Avocado halves",
"HaJunkiyada",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Avocado_halves.jpg"
],
"i_lemon": [
"Lemon",
"André Karwath aka Aka",
"CC BY-SA 2.5",
"https://commons.wikimedia.org/wiki/File:Lemon.jpg"
],
"i_oil": [
"Olive oil bottle Bertolli Riserva Premium",
"Badagnani (talk)",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Olive_oil_bottle_Bertolli_Riserva_Premium.jpg"
],
"i_almonds": [
"Mandorle sgusciate",
"Luigi Chiesa",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Mandorle_sgusciate.jpg"
],
"i_peanut": [
"Dry Roasted Virginia Peanuts",
"Gogerr",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Dry_Roasted_Virginia_Peanuts.jpg"
],
"i_olives": [
"Pitted green olives heaped at a market stall in Morocc",
"الحمازي",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Pitted_green_olives_heaped_at_a_market_stall_in_Morocc.jpg"
],
"i_garlic": [
"Garlic bulbs and cloves",
"Ivar Leidus",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Garlic_bulbs_and_cloves.jpg"
]
};
