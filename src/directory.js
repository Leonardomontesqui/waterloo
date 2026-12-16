import { conestogaShops } from "./conestoga-shops.js";
import { shopFront } from "./plaza-floor.js";
// Placements in metres, measured at the frontage. Angles point out of the
// doorway. Names follow the plaza survey snapshot. Prices are game values.
function shop(name, kind, paint, ink, menu, subtitle = "") {
  return {
    name,
    kind,
    paint: "#" + paint,
    ink: "#" + ink,
    menu: menu.map(([title, cost]) => ({ title, cost })),
    subtitle,
  };
}
const cafe = (n, c, d, item, s) =>
  shop(
    n,
    "coffee",
    c,
    d,
    [
      [item, 3.5],
      ["Coffee", 2],
      ["Muffin", 2.5],
    ],
    s,
  );
const dine = (n, c, d, a, b, s) =>
  shop(
    n,
    "kitchen",
    c,
    d,
    [
      [a, 10],
      [b, 8],
      ["Iced tea", 2],
    ],
    s,
  );
const retail = (n, c, d, a, b, s) =>
  shop(
    n,
    "retail",
    c,
    d,
    [
      [a, 4],
      [b, 2.5],
    ],
    s,
  );
const desk = (n, c, d, info) => shop(n, "desk", c, d, [], info);
const tea = (n, c, d, a, b, s) =>
  shop(
    n,
    "tea",
    c,
    d,
    [
      [a, 5],
      [b, 5.5],
    ],
    s,
  );
const oven = (n, c, d, a, b, s) =>
  shop(
    n,
    "oven",
    c,
    d,
    [
      [a, 4],
      [b, 7.5],
    ],
    s,
  );
const noodle = (n, c, d, a, b, s) =>
  shop(
    n,
    "noodle",
    c,
    d,
    [
      [a, 11],
      [b, 8.5],
    ],
    s,
  );
const pub = (n, c, d, a, b, s) =>
  shop(
    n,
    "pub",
    c,
    d,
    [
      [a, 9],
      [b, 5],
    ],
    s,
  );
const plaza = [];
function shopUnit(id, store) {
  plaza.push({
    id,
    ...shopFront(id),
    name: store.name,
    interior: store.name,
    store,
  });
}
shopUnit(
  "RC",
  dine(
    "Rani Chettinad",
    "242022",
    "ffbc67",
    "Masala dosa",
    "Idli",
    "The Indian Kitchen",
  ),
);
shopUnit(
  "SS",
  dine(
    "Seoul Soul",
    "181719",
    "fff1de",
    "Bibimbap",
    "Tteokbokki",
    "Korean cuisine",
  ),
);
shopUnit(
  "IP",
  dine(
    "iPotato",
    "935920",
    "ffdb55",
    "Chicken wrap",
    "Poutine",
    "Sandwiches and wraps",
  ),
);
shopUnit(
  "WF",
  cafe(
    "Williams Fresh Cafe",
    "382e27",
    "fee7bf",
    "Belgian waffle",
    "Coffee & bakery",
  ),
);
shopUnit(
  "SD",
  tea(
    "Sweet Dreams Teashop",
    "e1dacf",
    "263945",
    "Oolong milk tea",
    "Taro bubble tea",
    "Tea shop • since 1999",
  ),
);
shopUnit(
  "WC",
  desk("Waterloo Walk-in Clinic", "235878", "f7f9fb", "Reception"),
);
shopUnit(
  "PS",
  retail(
    "Campus Pharmasave",
    "b6222b",
    "fffbec",
    "Sunscreen",
    "Tissues",
    "Live well with",
  ),
);
shopUnit(
  "SO",
  noodle(
    "Sowon",
    "ece9e0",
    "352629",
    "Bulgogi rice bowl",
    "Japchae",
    "Korean kitchen",
  ),
);
shopUnit(
  "HV",
  dine(
    "Harvey's",
    "1c3851",
    "ff9a4f",
    "Original burger",
    "Poutine",
    "Grilled your way",
  ),
);
shopUnit(
  "KH",
  dine(
    "Kabob Hut",
    "9a2524",
    "ffdf99",
    "Koobideh",
    "Saffron rice",
    "Persian grill",
  ),
);
shopUnit(
  "WB",
  dine(
    "Waterloo BBQ House",
    "fff8e9",
    "b01416",
    "Barbecue pork on rice",
    "Roast duck on rice",
    "華記燒臘",
  ),
);
shopUnit(
  "TA",
  tea(
    "The Alley",
    "1f2526",
    "f8f5ed",
    "Brown sugar milk",
    "Peach oolong",
    "Handcrafted tea",
  ),
);
shopUnit(
  "IZ",
  dine(
    "Izna Poké Plus",
    "fff3e2",
    "af191a",
    "Salmon poké",
    "Bibimbap",
    "Poké bowls and Korean rice bowls",
  ),
);
shopUnit(
  "FF",
  retail(
    "Farah Foods",
    "28463e",
    "ffd241",
    "Chips",
    "Lemonade",
    "Groceries • snacks",
  ),
);
shopUnit(
  "IS",
  dine(
    "Indian Sweet Master",
    "7e2921",
    "f7cc69",
    "Chole bhature",
    "Samosa chaat",
    "Sweets & snacks",
  ),
);
shopUnit(
  "HN",
  noodle(
    "Hakka Nation",
    "301b1c",
    "ffb65a",
    "Chilli chicken",
    "Hakka noodles",
    "Indo-Chinese",
  ),
);
shopUnit(
  "CC",
  dine(
    "Chungchun",
    "f1eee4",
    "362723",
    "Mozzarella dog",
    "Rice hotdog",
    "Rice hotdog",
  ),
);
shopUnit(
  "CP",
  oven(
    "Campus Pizza",
    "fddd38",
    "af2021",
    "Cheese slice",
    "Two slices",
    "Slices • pizza • wings",
  ),
);
shopUnit(
  "SW",
  noodle(
    "Shinwa Asian Cuisine",
    "342827",
    "ecd6a3",
    "Hakka noodles",
    "Fried rice",
    "Asian cuisine",
  ),
);
shopUnit(
  "SUB",
  dine("Subway", "144b36", "ffdf42", "Turkey sub", "Veggie sub", "Sandwiches"),
);
shopUnit(
  "NV",
  dine(
    "Nuri Village",
    "f1e8d9",
    "5c3528",
    "Kimchi jjigae",
    "Kimbap",
    "Korean restaurant",
  ),
);
shopUnit(
  "YC",
  noodle(
    "Yummy Chongqing",
    "a62d23",
    "f8ecc7",
    "Spicy beef noodles",
    "Wontons",
    "Noodle bar",
  ),
);
shopUnit(
  "HG",
  dine(
    "Home Garden Taste of Taiwan",
    "365334",
    "ffebba",
    "Tofu rice bowl",
    "Dumplings",
    "Chinese restaurant",
  ),
);
shopUnit(
  "AD",
  desk("Akkila Dental Clinic", "eff4ef", "1c736b", "Dental reception"),
);
shopUnit(
  "DS",
  cafe(
    "D Spot Dessert Café",
    "382728",
    "ffbd35",
    "Chocolate crepe",
    "Dessert café",
  ),
);
shopUnit(
  "XI",
  noodle(
    "Xiang Hotpot",
    "872e20",
    "ffce7a",
    "Tomato hot pot",
    "Beef plate",
    "Hot pot",
  ),
);
shopUnit(
  "KS",
  dine(
    "Kismet",
    "702b28",
    "fedf92",
    "Butter chicken",
    "Aloo gobi",
    "Indian cuisine",
  ),
);
shopUnit(
  "QS",
  noodle(
    "青蔬麻辣烫 Qing Shu Hot Pot (Malatang)",
    "075e45",
    "feeeda",
    "Malatang",
    "Vegetable soup",
    "Qing Shu • malatang",
  ),
);
shopUnit(
  "HP",
  noodle(
    "Souper Hot Pot & Tea",
    "c63228",
    "ffe1a2",
    "Mushroom hot pot",
    "Fish balls",
    "Hot pot",
  ),
);
shopUnit(
  "MB",
  dine(
    "Mom’s Pan Fried Bun",
    "9c3527",
    "fff0cd",
    "Pork buns",
    "Scallion pancake",
    "Pan fried buns",
  ),
);
shopUnit(
  "PX",
  desk("Phoenix Cannabis", "293834", "bfba89", "Storefront"),
);
shopUnit(
  "BG",
  dine(
    "Baba Chicken Grill",
    "a63325",
    "fff4bf",
    "Chicken biryani",
    "Tikka wrap",
    "Charcoal grill",
  ),
);
shopUnit(
  "UCV",
  retail(
    "University Convenience",
    "2a4b89",
    "fcde80",
    "Trail mix",
    "Soda",
    "Snacks",
  ),
);
shopUnit(
  "FB",
  dine(
    "Fresh Burrito",
    "44823d",
    "ffedc9",
    "Bean burrito",
    "Chicken taco",
    "Mexican grill",
  ),
);
shopUnit(
  "SB",
  dine(
    "Slap Burger",
    "f3b232",
    "2e2319",
    "Double smash",
    "Loaded fries",
    "Burgers & fries",
  ),
);
shopUnit(
  "DSN",
  dine(
    "Dine Stination",
    "1f2431",
    "ffa232",
    "Curry platter",
    "Samosa chaat",
    "Indian street food",
  ),
);
shopUnit(
  "YR",
  noodle(
    "Yunshang Rice Noodle",
    "f6eada",
    "992d24",
    "Crossing bridge soup",
    "Rice noodles",
    "Rice noodle house",
  ),
);
shopUnit(
  "YB",
  dine(
    "Yang’s Braised Chicken Rice",
    "ffc64a",
    "312118",
    "Braised chicken",
    "Mushroom rice",
    "Braised chicken rice",
  ),
);
shopUnit(
  "FV",
  desk("The Friendly Vapor", "2b3035", "6dd7d3", "Storefront"),
);
shopUnit(
  "FW",
  noodle(
    "Fantastic Wok!",
    "b52a1b",
    "fff2b9",
    "Sesame chicken",
    "Vegetable noodles",
    "Wok kitchen",
  ),
);
shopUnit(
  "MI",
  pub(
    "Molly Bloom's Irish Pub",
    "1f3529",
    "ebce8e",
    "Fish & chips",
    "Potato wedges",
    "Irish pub",
  ),
);
shopUnit(
  "AK",
  dine(
    "Aunty's Kitchen",
    "282a2d",
    "f24839",
    "Chicken karahi",
    "Chaat",
    "Pakistani grill",
  ),
);
shopUnit(
  "CLK",
  dine(
    "Cluck Clucks",
    "d7462a",
    "ffebd3",
    "Chicken and waffles",
    "Chicken tenders",
    "Chicken & waffles",
  ),
);
shopUnit(
  "SP",
  dine(
    "Shawerma Plus",
    "7d211d",
    "ffdf91",
    "Shawerma plate",
    "Falafel wrap",
    "Mediterranean cuisine",
  ),
);
shopUnit(
  "RF",
  dine(
    "Rooster's Fried Chicken",
    "ab331c",
    "ffd477",
    "Chicken sandwich",
    "Wings",
    "Fried chicken",
  ),
);
shopUnit(
  "TZ",
  dine(
    "Tandoori Zaika",
    "48242c",
    "fbaa54",
    "Tandoori paneer",
    "Biryani",
    "Tandoori kitchen",
  ),
);
shopUnit(
  "UV",
  desk("University Vision Centre", "143e56", "dddcd7", "Eyewear"),
);
shopUnit(
  "PPS",
  retail(
    "Popeye's Supplements",
    "171c21",
    "ee4a39",
    "Protein bar",
    "Shaker",
    "Supplements",
  ),
);
shopUnit(
  "PH",
  noodle(
    "Phở Anh Vũ",
    "224439",
    "ffdda5",
    "Beef pho",
    "Fresh rolls",
    "Vietnamese cuisine",
  ),
);
shopUnit(
  "BM",
  dine(
    "Bánh Mì Saigon",
    "bd3224",
    "ffde6a",
    "Grilled pork banh mi",
    "Tofu banh mi",
    "Vietnamese subs",
  ),
);
shopUnit(
  "society-starbucks",
  cafe("Starbucks", "00543b", "ffffff", "Caffè latte", "Society 145"),
);
// Elora House, 250 Phillip. Unit letters run north from the driveway.
shopUnit("HOO", dine("Hooland Café & Bistro", "5b201a", "f7ead0",
  "Hong Kong French toast", "Baked pork chop rice", "Hong Kong café"));
shopUnit("HEY", shop("HEYTEA", "coffee", "f3f1ea", "181816", [
  ["Grape Boom", 8.5],
  ["Strawberry Boom", 8],
  ["Very Mango Pomelo", 8.5],
  ["Jasmine Green Tea", 5.5],
], "Fresh fruit tea"));
shopUnit("HYG", shop("Hi Yogurt", "coffee", "257775", "faf7ee", [
  ["Purple Rice Yogurt", 7.5], ["Mango Yogurt", 8], ["Strawberry Yogurt", 8],
], "Yogurt drinks"));
shopUnit("TAH", dine("Tahini’s", "26272a", "f2efe5",
  "Chicken shawarma", "Falafel wrap", "Mediterranean"));

// Blair House, 256 Phillip Street.
shopUnit(
  "blair-myungga",
  dine("MyungGA Korean Restaurant", "28252a", "fffdf4", "Fried chicken", "Bibimbap", "Korean cooking"),
);
shopUnit(
  "blair-ups",
  retail("The UPS Store #499", "50321d", "ffbc32", "Envelope", "Packing box", "Packing and shipping"),
);
shopUnit(
  "blair-ken",
  dine("Ken Sushi House", "191a1b", "faf8ed", "Salmon roll", "Avocado roll", "Sushi"),
);
// ICON 330, north to south along Phillip.
shopUnit(
  "icon-ohime",
  cafe("O.Hime Cake", "f4e5cf", "653422", "Strawberry shortcake", "Pâtisserie"),
);
shopUnit(
  "icon-citystyle",
  desk("City Style Salon & Barber Shop", "202324", "f1ecde", "Salon & barber shop"),
);
shopUnit(
  "icon-hotpot",
  dine("Kuroki Shabu Shabu", "1e1b19", "f4e6ce", "Beef shabu shabu", "Vegetable hot pot", "Japanese hot pot"),
);
shopUnit(
  "icon-dental",
  desk("Icon Dental Clinic", "293338", "f5f3e9", "Dental reception"),
);
shopUnit(
  "icon-popularpizza",
  dine("Popular Pizza", "b5221b", "ffd742", "Butter chicken pizza", "Cheese pizza", "Pizza & wings"),
);
shopUnit(
  "icon-tsujiri",
  tea("Tsujiri", "283c2a", "eee6cd", "Matcha latte", "Hojicha latte", "Japanese tea"),
);
shopUnit(
  "icon-optical",
  desk("Premier Optical", "161619", "f4f4f4", "Eyewear & eye exams"),
);
// Campus Court, 150 / 140 University Ave W. Menu prices are game values.
shopUnit("nova",dine("Pizza Nova","358856","fff2cf","Pepperoni slice","Veggie pizza","Pizza by the slice"));
shopUnit("ac8",desk("Accommod8u","673466","ffffff","Student rentals"));
shopUnit("brown",dine("Brown Donkatsu","231e1a","efdfaf","Brown katsu","Cheese katsu","Korean pork cutlets"));
shopUnit("bingsu",tea("The Bingsu Cafe","ede5d5","573d31","Mango bingsu","Red bean bingsu","Shaved ice"));
shopUnit("campusmart",retail("Campus Convenience","243d72","fef6e2","Chips","Cold drink","Convenience store"));
shopUnit("bk150",dine("Burger King","ae2420","fff0df","Whopper","Fries","Flame grilled"));
shopUnit("live150",retail("Live Switchboard","f4efd6","252322","Shipping box","Milk tea","Worldwide shipping and café"));
shopUnit("ipho",dine("iPhở","f0eee7","343333","Beef phở","Spring rolls","Vietnamese cuisine"));
shopUnit("gols",dine("Gol’s Lanzhou Noodle","b72d22","fff1d8","Lanzhou beef noodles","Cucumber salad","Hand-pulled noodles"));
shopUnit("asakusa",dine("Asakusa","f0ece4","2e2b2b","Karaage","Bento","Japanese kitchen"));
shopUnit("mizu",dine("Mizu","e59249","321e16","Braised chicken rice","Cumin beef","Braised chicken rice"));
shopUnit("kabob",dine("Kabob Shack","15171a","91be76","Chicken kabob","Bolani","Afghan kitchen"));
shopUnit("yehouse",tea("Ye House","f2f0e9","312820","Pork dumplings","Fruit tea","Wonton and dumplings"));
shopUnit("mels",dine("Mel’s Diner","a72a28","fff7dd","All-day breakfast","Pancakes","Classic diner"));
shopUnit("onnuri",dine("Onnuri","ebcb50","171719","Bibimbap","Bulgogi","Korean fusion"));
shopUnit("momoya",dine("Momoya","211e21","fff0e6","Salmon roll","Miso soup","Japanese kitchen"));
shopUnit("central",retail("Waterloo Central Supermarket","2a6591","fffeee","Mango","Instant ramen","Groceries and food court"));
shopUnit("machi",tea("Machi Machi","27292e","fffcf2","Crème brûlée milk tea","Strawberry panna cotta","Bubble tea"));
shopUnit("uniclaw",shop("UniClaw","arcade","de608e","fff9e7",[],"Claw machine arcade"));
shopUnit("bbq",dine("bb.q Village","145646","f3d18f","Golden fried chicken","Soy garlic wings","Korean fried chicken"));
shopUnit("STP", shop("Staples", "retail", "c82031", "ffffff", [
  ["Notebook", 4], ["Ballpoint pen", 2], ["Graph paper", 3], ["USB drive", 9],
], "620 King Street North"));
shopUnit("DQK", shop("Dairy Queen Grill & Chill", "kitchen", "bd2239", "fff6da", [
  ["Vanilla cone", 3], ["Blizzard", 6], ["Cheeseburger", 7], ["Chicken strips", 8],
], "628 King Street North"));
shopUnit("OSN", dine("Osmow’s Shawarma", "a32424", "ffffff", "Chicken on the Rocks", "Falafel wrap", "628 King Street North"));
shopUnit("CPZ", oven("City Pizza", "ba2221", "ffffff", "Pepperoni slice", "Garlic bread", "628 King Street North"));
shopUnit("MBK", dine("Mary Brown’s Chicken", "152e49", "f79a35", "Big Mary", "Chicken and taters", "622 King Street North"));
shopUnit("FFK", dine("Fusion Five", "272524", "e0ba7c", "Butter chicken", "Chicken noodles", "622 King Street North"));
shopUnit("CBK", dine("CascaBowl’s", "16654d", "fff1db", "Burrito bowl", "Quesadilla", "622 King Street North"));
export const storefronts = plaza;
export const lazeez = shop("Lazeez Shawarma", "kitchen", "171717", "ffffff", [
  ["On the Rocks", 12.5],
  ["On the Sticks", 13],
  ["Chicken wrap", 9.5],
]);
const tim = shop(
  "Tim Hortons",
  "tim",
  "971e22",
  "fff3d9",
  [
    ["Double-double", 2],
    ["Iced Capp", 3.75],
    ["Honey cruller", 1.75],
    ["Timbits", 3.25],
  ],
  "Coffee • donuts • sandwiches",
);
const davisTim = {
  ...tim,
  subtitle: "Coffee & baked goods",
  menu: [
    ...tim.menu.map((item, i) => ({
      ...item,
      pack: ["hot", "iced", "bag", "box"][i],
    })),
    { title: "Toasted bagel", cost: 2.65, pack: "bag" },
  ],
};
const star = cafe(
  "Starbucks",
  "104b3a",
  "f5f4ef",
  "Caffè latte",
  "Espresso bar",
);
const gear = retail(
  "W Store",
  "15181c",
  "ffda33",
  "Waterloo notebook",
  "Pencil",
  "Campus gear",
);
const slc = [
  tim,
  {
    ...retail(
      "Flock Stop",
      "e5af2e",
      "17191e",
      "Granola bar",
      "Soda",
      "Convenience",
    ),
    menu: [
      { title: "Granola bar", cost: 4 },
      { title: "Soda", cost: 2.5 },
      { title: "Bread for the geese", cost: 3, bread: 8 },
    ],
  },
  desk("W Print", "231f20", "ffd24c", "Self-serve printing"),
  tea(
    "Jugo Juice",
    "52275e",
    "a0cd53",
    "Mango smoothie",
    "Green juice",
    "Fresh smoothies",
  ),
  dine(
    "Chaska",
    "db5725",
    "fffbe3",
    "Kathi roll",
    "Samosa chaat",
    "Indian street food",
  ),
  pub("The Bomber", "27242a", "f8cc56", "Smash burger", "Waffle fries", "Campus pub"),
  shop(
    "Smarty Pants",
    "coffee",
    "ffd4de",
    "46254d",
    [
      ["Soft serve", 3.5],
      ["Milkshake", 5],
      ["Waffle cone", 3],
    ],
    "Ice cream & more",
  ),
  dine(
    "Shawarma Hub",
    "8a2420",
    "fff1d6",
    "Shawarma plate",
    "Falafel wrap",
    "Mediterranean",
  ),
  dine("Quesada", "ac2228", "f5dd90", "Burrito", "Tacos", "Burritos & tacos"),
  plaza.find((p) => p.id === "SUB").store,
  dine("Masala", "ad3922", "ffd143", "Chicken curry", "Dal", "Indian kitchen"),
  oven(
    "Pizza Pizza",
    "ec631f",
    "ffffff",
    "Pepperoni slice",
    "Panzerotti",
    "Fresh slices",
  ),
  dine(
    "Teriyaki Experience",
    "242329",
    "fb6751",
    "Teriyaki chicken",
    "Tofu bowl",
    "Grill",
  ),
  dine(
    "Chef and the Farmer",
    "32312c",
    "ffeacc",
    "Smoked brisket",
    "Grilled vegetables",
    "Smokehouse",
  ),
  desk("Turnkey Desk", "222526", "ffcc36", "Campus information"),
];
function groceries(name, paint, a, b) {
  const market = retail(name, paint, "ffffff", a, b, "Groceries");
  market.menu.push({ title: "Bread for the geese", cost: 3, bread: 8 });
  return market;
}

export const outlets = {
  LAZ: [
    shop(
      "Byte 75 Coffee and Social",
      "coffee",
      "252332",
      "ecc18b",
      [
        ["Coffee", 2],
        ["Cappuccino", 3.5],
        ["Muffin", 2.5],
        ["Grilled cheese", 6],
      ],
      "Lazaridis Hall",
    ),
  ],
  WMT: [groceries("Walmart Supercentre", "0053a0", "Trail mix", "Apple juice")],
  SBY: [groceries("Sobeys Bridgeport", "006941", "Fresh berries", "Croissant")],
  ...conestogaShops(retail, dine, cafe, desk, shop),
  DC: [
    davisTim,
    desk("DC Bytes", "263a41", "f0b946", "Closed during construction"),
  ],
  SLC: slc,
  HDP: [
    shop("The Home Depot", "retail", "e85914", "ffffff", [
      ["Moving box", 2],
      ["Packing tape", 3],
      ["LED light bulb", 4],
      ["Tape measure", 8],
    ], "600 King Street North"),
  ],
  SLCB: [
    retail(
      "Bike Centre",
      "243c3a",
      "e7ecaa",
      "Patch kit",
      "Bike bell",
      "WUSA • bike repair",
    ),
    retail(
      "WUSA Thrift",
      "443668",
      "f4ce85",
      "Vintage tee",
      "Scarf",
      "Second-hand clothing",
    ),
    desk("CIBC", "922043", "fff1db", "Banking services"),
    desk("Physiotherapy", "234b69", "f0f4f3", "Reception"),
    desk("Campus Dentist", "508a86", "ffffff", "Reception"),
    retail(
      "Student Health Pharmacy",
      "14503c",
      "f1f3ed",
      "Hand cream",
      "Tissues",
      "Campus pharmacy",
    ),
  ],
  MC: [
    cafe("Math C&D", "412437", "ffa2cc", "Chocolate donut", "MathSoc"),
    { ...gear, name: "W Store Essentials" },
  ],
  LIB: [
    cafe(
      "Browsers Café",
      "38362a",
      "ebe2bd",
      "Cappuccino",
      "Dana Porter Library",
    ),
  ],
  STC: [star],
  EIT: [cafe("CEIT Café", "1a524e", "cee482", "Mocha", "Science & technology")],
  SCH: [
    tim,
    gear,
    shop(
      "South Side Marketplace",
      "kitchen",
      "1c282d",
      "f5cf6b",
      [
        ["Pizza slice", 4],
        ["Shawarma wrap", 8],
        ["Pasta bowl", 9],
        ["Noodle bowl", 10],
        ["Iced tea", 2],
      ],
      "Marketplace",
    ),
  ],
  V1: [
    dine(
      "Mudie’s",
      "2b5345",
      "ffe8cb",
      "Dinner plate",
      "Grilled sandwich",
      "Village 1",
    ),
  ],
  REV: [
    dine(
      "REVelation",
      "77523b",
      "f9ebc4",
      "Breakfast plate",
      "Grilled cheese",
      "Ron Eydt Village",
    ),
  ],
  UTD: [
    dine(
      "Watson’s Eatery",
      "46613e",
      "f5d8ab",
      "Cajun fish sandwich",
      "Caprese pasta salad",
      "United College",
    ),
    cafe("Watson’s Mug", "3d2925", "f7efd3", "Hot chocolate", "United College"),
  ],
  GH: [
    cafe("Graduate House Bar", "315448", "f9e5bd", "Burger", "Graduate House"),
  ],
  AL: [
    cafe("ASU Tuck Shop", "202b33", "efaa51", "Snacks", "Arts Lecture Hall"),
  ],
  HH: [
    cafe("Liquid Assets Café", "482e3c", "fff3cf", "Espresso", "Hagey Hall"),
    cafe("H³ Café", "993517", "f3c271", "Mocha", "Hagey Hall Hub"),
  ],
  CIF: [
    tea(
      "Warriors Fuel",
      "191b20",
      "ffcf22",
      "Protein smoothie",
      "Berry shake",
      "Athletics",
    ),
  ],
  PI: [
    dine(
      "Black Hole Bistro",
      "283a40",
      "efe6d1",
      "Chicken and rice",
      "Soup and bread",
    ),
  ],
  ML: [
    tim,
    dine(
      "ML’s Diner",
      "852927",
      "ffde93",
      "Breakfast plate",
      "Grilled cheese",
      "All day breakfast",
    ),
  ],
  EC5: [tim],
  AHS: [
    star,
    dine(
      "Rolltation",
      "38352c",
      "a0e198",
      "Poke bowl",
      "Sushi burrito",
      "Poke & wraps",
    ),
  ],
  EV1: [
    cafe("ES Coffee Shop", "194434", "f3e7c9", "Iced coffee", "Environment"),
  ],
  EV3: [
    cafe("Ev3rgreen Café", "235a3b", "e3eea1", "Chai latte", "Environment"),
  ],
  CMH: [
    dine(
      "The Market",
      "703e2f",
      "fff2bd",
      "Pasta bowl",
      "Salad",
      "Residence dining",
    ),
  ],
  B1: [cafe("Science C&D", "223a68", "ddedff", "Croissant", "SciSoc")],
  PSE: [
    cafe(
      "Engineering C&D",
      "452555",
      "ead1ff",
      "Chocolate doughnut",
      "EngSoc",
    ),
  ],
  CPH: [
    cafe("Engineering C&D", "452555", "ead1ff", "Blueberry muffin", "EngSoc"),
  ],
  FNCC: [
    oven("Pizza Pizza", "ec631f", "ffffff", "Pepperoni slice", "Panzerotti"),
    dine("Harvey’s", "1b3458", "f5bd52", "Cheeseburger", "Veggie burger"),
    dine("Zoca", "a02a21", "fff5dc", "Burrito bowl", "Tacos"),
    dine("Ah So Korea", "242326", "ffffff", "Bulgogi bowl", "Bibimbap"),
    cafe("1911 Coffee Company", "3a2b20", "fefbf0", "Flat white"),
    cafe("Union Market", "412a65", "ffffff", "Chai tea"),
    pub("Wilf’s", "66352b", "ffe9cd", "Chicken wrap", "Spinach dip"),
    retail("International News", "222224", "ffffff", "Notebook", "Pen"),
  ],
  WDH: [
    dine("Farm Stand", "435a34", "fff8df", "Quinoa bowl", "Chickpea salad"),
    dine("The Grill", "8e4321", "fff8df", "Chicken breast", "Bean burger"),
    oven("Bakeshop", "8c6525", "fff8df", "Blueberry muffin", "Cinnamon bun"),
  ],
};
