/**
 * Swappable Canteen Data Layer (services/canteenService.js)
 *
 * Currently backed by browser localStorage with real-time cross-tab synchronization
 * via `window.addEventListener('storage', ...)`.
 *
 * All UI views interact strictly through this module's API, allowing a drop-in swap
 * to Firebase Firestore or Supabase without rewriting portal components.
 */

export const STORAGE_KEYS = {
  SESSION: 'ccc_session_v1',
  MENU: 'ccc_menu_v1',
  MENU_VERSION: 'ccc_menu_asset_version',
  ORDERS: 'ccc_orders_v1',
  STAFF: 'ccc_staff_state_v1',
};

const MENU_ASSET_VERSION = 'v3-nonveg-10-dishes';
const INTERNAL_EVENT = 'ccc:data-sync';

export const HERO_IMAGE = '/src/assets/images/hero_campus_canteen_1796206046619.jpg';

const DISH_IMAGES = {
  masalaDosa: '/src/assets/images/menu_masala_dosa.jpg',
  idliSambar: '/src/assets/images/menu_idli_sambar.jpg',
  alooParatha: '/src/assets/images/menu_aloo_paratha.jpg',
  poha: '/src/assets/images/menu_poha.jpg',
  eggBhurjiPav: '/src/assets/images/menu_egg_bhurji_pav.jpg',
  chickenKeemaParatha: '/src/assets/images/menu_chicken_keema_paratha.jpg',
  cheeseOmeletteToast: '/src/assets/images/menu_cheese_omelette_toast.jpg',
  vegMaggi: '/src/assets/images/menu_veg_maggi.jpg',
  cheeseCornMaggi: '/src/assets/images/menu_cheese_corn_maggi.jpg',
  crispySamosa: '/src/assets/images/menu_crispy_samosa.jpg',
  paneerKathiRoll: '/src/assets/images/menu_paneer_kathi_roll.jpg',
  eggChickenRoll: '/src/assets/images/menu_egg_chicken_roll.jpg',
  doubleEggChickenKathiRoll: '/src/assets/images/menu_double_egg_kathi_roll.jpg',
  vegMomos: '/src/assets/images/menu_veg_momos.jpg',
  chickenMomos: '/src/assets/images/menu_chicken_momos.jpg',
  spicyChickenWings: '/src/assets/images/menu_spicy_chicken_wings.jpg',
  chickenPopcorn: '/src/assets/images/menu_chicken_popcorn.jpg',
  chickenShawarma: '/src/assets/images/menu_chicken_shawarma.jpg',
  rajmaChawal: '/src/assets/images/menu_rajma_chawal.jpg',
  choleBhature: '/src/assets/images/menu_chole_bhature.jpg',
  miniVegThali: '/src/assets/images/menu_mini_veg_thali.jpg',
  kolkataChickenBiryani: '/src/assets/images/menu_kolkata_chicken_biryani.jpg',
  butterChickenNaan: '/src/assets/images/menu_butter_chicken_naan.jpg',
  masalaChai: '/src/assets/images/menu_masala_chai.jpg',
  coldCoffee: '/src/assets/images/menu_cold_coffee.jpg',
  freshLimeSoda: '/src/assets/images/menu_fresh_lime_soda.jpg',
  mangoLassi: '/src/assets/images/menu_mango_lassi.jpg',
};

export const ORDER_WORKFLOW = [
  'Order Placed',
  'Under Process',
  'Prepared',
  'Placed for Collection',
  'Completed',
];

export const INITIAL_MENU = [
  // Breakfast
  {
    id: 'item-masala-dosa',
    name: 'Masala Dosa',
    category: 'Breakfast',
    price: 55,
    isVeg: true,
    inStock: true,
    description: 'Golden crisp fermented crepe filled with spiced potato masala, served with hot sambar and fresh coconut chutney.',
    imageUrl: DISH_IMAGES.masalaDosa,
    imagePosition: '50% 50%',
    prepTimeMins: 8,
  },
  {
    id: 'item-idli-sambar',
    name: 'Idli Sambar',
    category: 'Breakfast',
    price: 40,
    isVeg: true,
    inStock: true,
    description: 'Three pillowy steamed rice cakes paired with aromatic lentil sambar and tempered coconut chutney.',
    imageUrl: DISH_IMAGES.idliSambar,
    imagePosition: '50% 50%',
    prepTimeMins: 5,
  },
  {
    id: 'item-aloo-paratha',
    name: 'Aloo Paratha with Curd',
    category: 'Breakfast',
    price: 50,
    isVeg: true,
    inStock: true,
    description: 'Whole-wheat flatbread stuffed with herbs and mashed spiced potato, griddled with butter and chilled curd.',
    imageUrl: DISH_IMAGES.alooParatha,
    imagePosition: '50% 50%',
    prepTimeMins: 10,
  },
  {
    id: 'item-poha',
    name: 'Poha',
    category: 'Breakfast',
    price: 30,
    isVeg: true,
    inStock: true,
    description: 'Flattened rice tempered with mustard seeds, curry leaves, roasted peanuts, crispy sev, and fresh lime.',
    imageUrl: DISH_IMAGES.poha,
    imagePosition: '50% 50%',
    prepTimeMins: 4,
  },
  {
    id: 'item-egg-bhurji-pav',
    name: 'Double Egg Bhurji Pav',
    category: 'Breakfast',
    price: 50,
    isVeg: false,
    inStock: true,
    description: 'Street-style spiced double-egg bhurji tossed with onions, green chilies, tomatoes, and coriander alongside two buttered pav buns.',
    imageUrl: DISH_IMAGES.eggBhurjiPav,
    imagePosition: '50% 50%',
    prepTimeMins: 6,
  },
  {
    id: 'item-chicken-keema-paratha',
    name: 'Chicken Keema Paratha',
    category: 'Breakfast',
    price: 75,
    isVeg: false,
    inStock: true,
    description: 'Flaky griddled whole-wheat paratha stuffed with slow-cooked spiced minced chicken keema, served with mint chutney and curd.',
    imageUrl: DISH_IMAGES.chickenKeemaParatha,
    imagePosition: '50% 50%',
    prepTimeMins: 10,
  },
  {
    id: 'item-cheese-omelette-toast',
    name: 'Cheese Masala Omelette Toast',
    category: 'Breakfast',
    price: 55,
    isVeg: false,
    inStock: true,
    description: 'Fluffy two-egg masala omelette folded with melted cheddar cheese, onions, and green chili over crisp butter-toasted bread.',
    imageUrl: DISH_IMAGES.cheeseOmeletteToast,
    imagePosition: '50% 50%',
    prepTimeMins: 5,
  },

  // Snacks & Rolls
  {
    id: 'item-veg-maggi',
    name: 'Veg Maggi',
    category: 'Snacks & Rolls',
    price: 35,
    isVeg: true,
    inStock: true,
    description: 'Steaming campus-classic masala noodles tossed with green peas, diced carrots, onions, and fresh coriander.',
    imageUrl: DISH_IMAGES.vegMaggi,
    imagePosition: '50% 50%',
    prepTimeMins: 6,
  },
  {
    id: 'item-cheese-corn-maggi',
    name: 'Cheese Corn Maggi',
    category: 'Snacks & Rolls',
    price: 50,
    isVeg: true,
    inStock: true,
    description: 'Rich melted cheddar folded over masala noodles with sweet golden corn kernels and cracked black pepper.',
    imageUrl: DISH_IMAGES.cheeseCornMaggi,
    imagePosition: '50% 50%',
    prepTimeMins: 7,
  },
  {
    id: 'item-crispy-samosa',
    name: 'Crispy Samosa (2 pcs)',
    category: 'Snacks & Rolls',
    price: 25,
    isVeg: true,
    inStock: true,
    description: 'Flaky golden pastry triangles filled with cumin-spiced potato and peas, served with mint and tamarind chutneys.',
    imageUrl: DISH_IMAGES.crispySamosa,
    imagePosition: '50% 50%',
    prepTimeMins: 3,
  },
  {
    id: 'item-paneer-kathi-roll',
    name: 'Paneer Kathi Roll',
    category: 'Snacks & Rolls',
    price: 70,
    isVeg: true,
    inStock: true,
    description: 'Smoky tandoori paneer tikka, pickled onions, and mint mayo wrapped tight in a crisp flaky lachha paratha.',
    imageUrl: DISH_IMAGES.paneerKathiRoll,
    imagePosition: '50% 50%',
    prepTimeMins: 9,
  },
  {
    id: 'item-egg-chicken-roll',
    name: 'Double Egg Chicken Roll',
    category: 'Snacks & Rolls',
    price: 85,
    isVeg: false,
    inStock: true,
    description: 'Juicy spiced chicken tikka and a double-egg griddled paratha finished with chat masala, lime, and crunchy onions.',
    imageUrl: DISH_IMAGES.eggChickenRoll,
    imagePosition: '50% 50%',
    prepTimeMins: 10,
  },
  {
    id: 'item-veg-momos',
    name: 'Veg Steamed Momos',
    category: 'Snacks & Rolls',
    price: 60,
    isVeg: true,
    inStock: true,
    description: 'Six delicate hand-pleated dumplings stuffed with ginger-garlic veggies, served with fiery red roasted chili chutney.',
    imageUrl: DISH_IMAGES.vegMomos,
    imagePosition: '50% 50%',
    prepTimeMins: 8,
  },
  {
    id: 'item-double-egg-chicken-kathi-roll',
    name: 'Double Egg Chicken Kathi Roll',
    category: 'Snacks & Rolls',
    price: 90,
    isVeg: false,
    inStock: true,
    description: 'Kolkata-style flaky lachha paratha layered with double egg, smoky tandoori chicken tikka, mint chutney, and pickled red onions.',
    imageUrl: DISH_IMAGES.doubleEggChickenKathiRoll,
    imagePosition: '50% 50%',
    prepTimeMins: 10,
  },
  {
    id: 'item-chicken-momos',
    name: 'Chicken Steamed Momos (6 pcs)',
    category: 'Snacks & Rolls',
    price: 75,
    isVeg: false,
    inStock: true,
    description: 'Six juicy hand-pleated dumplings filled with seasoned minced chicken, ginger, and spring onion, served with spicy red momo chutney.',
    imageUrl: DISH_IMAGES.chickenMomos,
    imagePosition: '50% 50%',
    prepTimeMins: 8,
  },
  {
    id: 'item-spicy-chicken-wings',
    name: 'Spicy Chicken Wings (4 pcs)',
    category: 'Snacks & Rolls',
    price: 95,
    isVeg: false,
    inStock: true,
    description: 'Four crisp tender chicken wings glazed in fiery chili-garlic sauce and finished with toasted sesame seeds and fresh scallions.',
    imageUrl: DISH_IMAGES.spicyChickenWings,
    imagePosition: '50% 50%',
    prepTimeMins: 12,
  },
  {
    id: 'item-crispy-chicken-popcorn',
    name: 'Crispy Chicken Popcorn',
    category: 'Snacks & Rolls',
    price: 80,
    isVeg: false,
    inStock: true,
    description: 'Crunchy golden spice-crusted bite-sized chicken popcorn served hot in a snack cup with creamy herb garlic dip.',
    imageUrl: DISH_IMAGES.chickenPopcorn,
    imagePosition: '50% 50%',
    prepTimeMins: 7,
  },
  {
    id: 'item-chicken-shawarma-wrap',
    name: 'Chicken Shawarma Wrap',
    category: 'Snacks & Rolls',
    price: 85,
    isVeg: false,
    inStock: true,
    description: 'Char-grilled flatbread wrapped around tender spiced shaved chicken, creamy garlic toum sauce, pickled cucumber, and crisp veggies.',
    imageUrl: DISH_IMAGES.chickenShawarma,
    imagePosition: '50% 50%',
    prepTimeMins: 8,
  },

  // Meals & Combos
  {
    id: 'item-rajma-chawal',
    name: 'Rajma Chawal Bowl',
    category: 'Meals & Combos',
    price: 75,
    isVeg: true,
    inStock: true,
    description: 'Slow-simmered Kashmiri red kidney bean curry over fluffy steamed basmati rice with pickled red onions and green chili.',
    imageUrl: DISH_IMAGES.rajmaChawal,
    imagePosition: '50% 50%',
    prepTimeMins: 6,
  },
  {
    id: 'item-chole-bhature',
    name: 'Chole Bhature',
    category: 'Meals & Combos',
    price: 70,
    isVeg: true,
    inStock: true,
    description: 'Two puffed golden bhature served with tangy Amritsari chickpea curry, spiced pickle, and crisp onion rings.',
    imageUrl: DISH_IMAGES.choleBhature,
    imagePosition: '50% 50%',
    prepTimeMins: 10,
  },
  {
    id: 'item-mini-veg-thali',
    name: 'Mini Veg Thali',
    category: 'Meals & Combos',
    price: 90,
    isVeg: true,
    inStock: true,
    description: 'Balanced student platter with dal tadka, seasonal sabzi, jeera rice, two tawa rotis, cooling cucumber raita, and salad.',
    imageUrl: DISH_IMAGES.miniVegThali,
    imagePosition: '50% 50%',
    prepTimeMins: 8,
  },
  {
    id: 'item-kolkata-chicken-biryani',
    name: 'Kolkata Chicken Biryani Bowl',
    category: 'Meals & Combos',
    price: 120,
    isVeg: false,
    inStock: true,
    description: 'Aromatic saffron-kissed basmati rice layered with tender spiced chicken, signature golden Kolkata aloo, boiled egg, crispy onions, and raita.',
    imageUrl: DISH_IMAGES.kolkataChickenBiryani,
    imagePosition: '50% 50%',
    prepTimeMins: 10,
  },
  {
    id: 'item-butter-chicken-naan',
    name: 'Butter Chicken & Naan Combo',
    category: 'Meals & Combos',
    price: 130,
    isVeg: false,
    inStock: true,
    description: 'Rich velvety tomato-butter makhani chicken simmered with kasuri methi and cream, served with blistered butter garlic naan and onion rings.',
    imageUrl: DISH_IMAGES.butterChickenNaan,
    imagePosition: '50% 50%',
    prepTimeMins: 12,
  },

  // Beverages
  {
    id: 'item-masala-chai',
    name: 'Masala Chai',
    category: 'Beverages',
    price: 15,
    isVeg: true,
    inStock: true,
    description: 'Freshly brewed Assam tea simmered with crushed ginger, green cardamom, and creamy milk in a warm kulhad.',
    imageUrl: DISH_IMAGES.masalaChai,
    imagePosition: '50% 50%',
    prepTimeMins: 3,
  },
  {
    id: 'item-cold-coffee',
    name: 'Cold Coffee',
    category: 'Beverages',
    price: 50,
    isVeg: true,
    inStock: true,
    description: 'Thick chilled café-style blended espresso and chilled milk topped with airy foam and dark cocoa dusting.',
    imageUrl: DISH_IMAGES.coldCoffee,
    imagePosition: '50% 50%',
    prepTimeMins: 4,
  },
  {
    id: 'item-fresh-lime-soda',
    name: 'Fresh Lime Soda',
    category: 'Beverages',
    price: 30,
    isVeg: true,
    inStock: true,
    description: 'Sparkling chilled soda shaken with freshly squeezed lime juice, muddled mint, and a pinch of roasted kala namak.',
    imageUrl: DISH_IMAGES.freshLimeSoda,
    imagePosition: '50% 50%',
    prepTimeMins: 3,
  },
  {
    id: 'item-mango-lassi',
    name: 'Mango Lassi',
    category: 'Beverages',
    price: 45,
    isVeg: true,
    inStock: true,
    description: 'Velvety churned yogurt blended with ripe Alphonso mango pulp, a hint of cardamom, and toasted pistachio slivers.',
    imageUrl: DISH_IMAGES.mangoLassi,
    imagePosition: '50% 50%',
    prepTimeMins: 4,
  },
];

function minutesAgoISO(minutes) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

function createInitialSampleOrders() {
  return [
    {
      id: 'CCC-260418',
      studentName: 'Ananya Deshmukh',
      studentSin: 'SIN2026018',
      studentDob: '2005-08-14',
      items: [
        { itemId: 'item-paneer-kathi-roll', name: 'Paneer Kathi Roll', price: 70, quantity: 1, isVeg: true },
        { itemId: 'item-cold-coffee', name: 'Cold Coffee', price: 50, quantity: 1, isVeg: true },
      ],
      totalAmount: 120,
      paymentMethod: 'Demo UPI',
      pickupSlot: 'ASAP',
      cookingInstructions: 'Extra mint chutney, less spicy.',
      status: 'Order Placed',
      createdAt: minutesAgoISO(3),
      updatedAt: minutesAgoISO(3),
    },
    {
      id: 'CCC-260417',
      studentName: 'Rohan Kulkarni',
      studentSin: 'SIN2026042',
      studentDob: '2004-11-22',
      items: [
        { itemId: 'item-cheese-corn-maggi', name: 'Cheese Corn Maggi', price: 50, quantity: 1, isVeg: true },
        { itemId: 'item-masala-chai', name: 'Masala Chai', price: 15, quantity: 2, isVeg: true },
      ],
      totalAmount: 80,
      paymentMethod: 'Campus Wallet',
      pickupSlot: '11:00 AM Break',
      cookingInstructions: 'Keep Maggi slightly soupy.',
      status: 'Under Process',
      createdAt: minutesAgoISO(9),
      updatedAt: minutesAgoISO(5),
    },
    {
      id: 'CCC-260416',
      studentName: 'Meera Nair',
      studentSin: 'SIN2026091',
      studentDob: '2005-03-09',
      items: [
        { itemId: 'item-masala-dosa', name: 'Masala Dosa', price: 55, quantity: 1, isVeg: true },
        { itemId: 'item-fresh-lime-soda', name: 'Fresh Lime Soda', price: 30, quantity: 1, isVeg: true },
      ],
      totalAmount: 85,
      paymentMethod: 'Demo UPI',
      pickupSlot: 'ASAP',
      cookingInstructions: 'Sweet & salty lime soda please.',
      status: 'Prepared',
      createdAt: minutesAgoISO(16),
      updatedAt: minutesAgoISO(4),
    },
    {
      id: 'CCC-260415',
      studentName: 'Kabir Verma',
      studentSin: 'SIN2026105',
      studentDob: '2004-06-30',
      items: [
        { itemId: 'item-rajma-chawal', name: 'Rajma Chawal Bowl', price: 75, quantity: 1, isVeg: true },
        { itemId: 'item-crispy-samosa', name: 'Crispy Samosa (2 pcs)', price: 25, quantity: 1, isVeg: true },
        { itemId: 'item-mango-lassi', name: 'Mango Lassi', price: 45, quantity: 1, isVeg: true },
      ],
      totalAmount: 145,
      paymentMethod: 'Campus Wallet',
      pickupSlot: '1:15 PM Lunch',
      cookingInstructions: 'Pack onion slices separately.',
      status: 'Placed for Collection',
      createdAt: minutesAgoISO(24),
      updatedAt: minutesAgoISO(2),
    },
  ];
}

function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function emitLocalUpdate(key) {
  window.dispatchEvent(new CustomEvent(INTERNAL_EVENT, { detail: { key } }));
}

function safeGetStorage(storage, key) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(storage, key, value) {
  try {
    storage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function safeRemoveStorage(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage restrictions
  }
}

function writeStorage(key, value) {
  safeSetStorage(localStorage, key, JSON.stringify(value));
  emitLocalUpdate(key);
}

function ensureSeeded() {
  const existingMenuRaw = safeGetStorage(localStorage, STORAGE_KEYS.MENU);
  const currentMenuVersion = safeGetStorage(
    localStorage,
    STORAGE_KEYS.MENU_VERSION
  );

  if (!existingMenuRaw) {
    safeSetStorage(localStorage, STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU));
    safeSetStorage(localStorage, STORAGE_KEYS.MENU_VERSION, MENU_ASSET_VERSION);
  } else if (currentMenuVersion !== MENU_ASSET_VERSION) {
    // One-time migration: refresh canonical dish photos AND automatically merge any
    // newly seeded built-in dishes while preserving admin price/stock edits & custom items.
    const savedMenu = safeParse(existingMenuRaw, null);
    if (Array.isArray(savedMenu)) {
      const canonicalById = new Map(INITIAL_MENU.map((item) => [item.id, item]));
      const existingIds = new Set(savedMenu.map((item) => item.id));
      const updatedExisting = savedMenu.map((item) => {
        const canonical = canonicalById.get(item.id);
        if (!canonical) return item;
        return {
          ...item,
          imageUrl: canonical.imageUrl,
          imagePosition: canonical.imagePosition,
        };
      });
      const newlyAddedBuiltins = INITIAL_MENU.filter(
        (item) => !existingIds.has(item.id)
      );
      const migratedMenu = [...updatedExisting, ...newlyAddedBuiltins];
      safeSetStorage(
        localStorage,
        STORAGE_KEYS.MENU,
        JSON.stringify(migratedMenu)
      );
    } else {
      safeSetStorage(
        localStorage,
        STORAGE_KEYS.MENU,
        JSON.stringify(INITIAL_MENU)
      );
    }
    safeSetStorage(localStorage, STORAGE_KEYS.MENU_VERSION, MENU_ASSET_VERSION);
  }

  if (!safeGetStorage(localStorage, STORAGE_KEYS.ORDERS)) {
    safeSetStorage(
      localStorage,
      STORAGE_KEYS.ORDERS,
      JSON.stringify(createInitialSampleOrders())
    );
  }
  if (!safeGetStorage(localStorage, STORAGE_KEYS.STAFF)) {
    safeSetStorage(
      localStorage,
      STORAGE_KEYS.STAFF,
      JSON.stringify({
        onDuty: true,
        roleTitle: 'Canteen Manager / Kitchen Admin',
      })
    );
  }
}

function generateOrderId() {
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `CCC-${randomPart}`;
}

export const canteenService = {
  // --- Authentication & Session ---
  getSession() {
    ensureSeeded();
    const tabSession = safeParse(
      safeGetStorage(sessionStorage, STORAGE_KEYS.SESSION),
      null
    );
    if (tabSession) return tabSession;
    const persisted = safeParse(
      safeGetStorage(localStorage, STORAGE_KEYS.SESSION),
      null
    );
    if (persisted) {
      safeSetStorage(sessionStorage, STORAGE_KEYS.SESSION, JSON.stringify(persisted));
    }
    return persisted;
  },

  loginStudent({ fullName, dob, sinNumber }) {
    ensureSeeded();
    const session = {
      role: 'student',
      fullName: fullName.trim(),
      dob: dob.trim(),
      sinNumber: sinNumber.trim().toUpperCase(),
      loggedInAt: new Date().toISOString(),
    };
    safeSetStorage(sessionStorage, STORAGE_KEYS.SESSION, JSON.stringify(session));
    writeStorage(STORAGE_KEYS.SESSION, session);
    return session;
  },

  loginAdmin({ fullName, dob }) {
    ensureSeeded();
    const session = {
      role: 'admin',
      fullName: fullName.trim(),
      dob: dob.trim(),
      loggedInAt: new Date().toISOString(),
    };
    safeSetStorage(sessionStorage, STORAGE_KEYS.SESSION, JSON.stringify(session));
    writeStorage(STORAGE_KEYS.SESSION, session);
    return session;
  },

  logout() {
    safeRemoveStorage(sessionStorage, STORAGE_KEYS.SESSION);
    safeRemoveStorage(localStorage, STORAGE_KEYS.SESSION);
    emitLocalUpdate(STORAGE_KEYS.SESSION);
  },

  // --- Menu Catalog ---
  getMenu() {
    ensureSeeded();
    return safeParse(safeGetStorage(localStorage, STORAGE_KEYS.MENU), INITIAL_MENU);
  },

  toggleMenuItemStock(itemId) {
    const menu = this.getMenu();
    const updated = menu.map((item) =>
      item.id === itemId ? { ...item, inStock: !item.inStock } : item
    );
    writeStorage(STORAGE_KEYS.MENU, updated);
    return updated;
  },

  updateMenuItemPrice(itemId, newPrice) {
    const parsedPrice = Math.max(1, Math.round(Number(newPrice)));
    if (!Number.isFinite(parsedPrice)) return this.getMenu();
    const menu = this.getMenu();
    const updated = menu.map((item) =>
      item.id === itemId ? { ...item, price: parsedPrice } : item
    );
    writeStorage(STORAGE_KEYS.MENU, updated);
    return updated;
  },

  addMenuItem({ name, category, price, isVeg, description, imageUrl, prepTimeMins }) {
    const menu = this.getMenu();
    const fallbackByCategory = {
      Breakfast: DISH_IMAGES.masalaDosa,
      'Snacks & Rolls': DISH_IMAGES.paneerKathiRoll,
      'Meals & Combos': DISH_IMAGES.miniVegThali,
      Beverages: DISH_IMAGES.masalaChai,
    };
    const newItem = {
      id: `item-${Date.now().toString(36)}`,
      name: name.trim(),
      category,
      price: Math.max(1, Math.round(Number(price))),
      isVeg: Boolean(isVeg),
      inStock: true,
      description:
        description.trim() ||
        'Freshly prepared at the CanteenX kitchen.',
      imageUrl: imageUrl.trim() || fallbackByCategory[category] || HERO_IMAGE,
      imagePosition: '50% 50%',
      prepTimeMins: Math.max(2, Math.round(Number(prepTimeMins) || 8)),
    };
    const updated = [newItem, ...menu];
    writeStorage(STORAGE_KEYS.MENU, updated);
    return newItem;
  },

  // --- Orders & Kitchen Workflow ---
  getOrders() {
    ensureSeeded();
    return safeParse(safeGetStorage(localStorage, STORAGE_KEYS.ORDERS), []);
  },

  getOrdersByStudent(sinNumber) {
    if (!sinNumber) return [];
    const normalized = sinNumber.trim().toUpperCase();
    return this.getOrders().filter(
      (order) => (order.studentSin || '').toUpperCase() === normalized
    );
  },

  getOrderById(orderId) {
    if (!orderId) return null;
    const normalized = orderId.trim().toUpperCase();
    return (
      this.getOrders().find((order) => order.id.toUpperCase() === normalized) ||
      null
    );
  },

  createOrder({
    studentName,
    studentSin,
    studentDob,
    items,
    totalAmount,
    paymentMethod,
    pickupSlot,
    cookingInstructions,
  }) {
    const orders = this.getOrders();
    const now = new Date().toISOString();
    const order = {
      id: generateOrderId(),
      studentName: studentName.trim(),
      studentSin: studentSin.trim().toUpperCase(),
      studentDob: studentDob || '',
      items,
      totalAmount: Math.round(Number(totalAmount)),
      paymentMethod,
      pickupSlot,
      cookingInstructions: (cookingInstructions || '').trim(),
      status: 'Order Placed',
      createdAt: now,
      updatedAt: now,
    };
    const updated = [order, ...orders];
    writeStorage(STORAGE_KEYS.ORDERS, updated);
    return order;
  },

  advanceOrderStatus(orderId) {
    const orders = this.getOrders();
    let updatedOrder = null;
    const updated = orders.map((order) => {
      if (order.id !== orderId) return order;
      const currentIdx = ORDER_WORKFLOW.indexOf(order.status);
      if (currentIdx === -1 || currentIdx >= ORDER_WORKFLOW.length - 1) {
        updatedOrder = order;
        return order;
      }
      updatedOrder = {
        ...order,
        status: ORDER_WORKFLOW[currentIdx + 1],
        updatedAt: new Date().toISOString(),
      };
      return updatedOrder;
    });
    writeStorage(STORAGE_KEYS.ORDERS, updated);
    return updatedOrder;
  },

  setOrderStatus(orderId, status) {
    if (!ORDER_WORKFLOW.includes(status)) return null;
    const orders = this.getOrders();
    let updatedOrder = null;
    const updated = orders.map((order) => {
      if (order.id !== orderId) return order;
      updatedOrder = {
        ...order,
        status,
        updatedAt: new Date().toISOString(),
      };
      return updatedOrder;
    });
    writeStorage(STORAGE_KEYS.ORDERS, updated);
    return updatedOrder;
  },

  // --- Staff Shift State ---
  getStaffState() {
    ensureSeeded();
    return safeParse(safeGetStorage(localStorage, STORAGE_KEYS.STAFF), {
      onDuty: true,
      roleTitle: 'Canteen Manager / Kitchen Admin',
    });
  },

  toggleStaffDuty() {
    const current = this.getStaffState();
    const updated = { ...current, onDuty: !current.onDuty };
    writeStorage(STORAGE_KEYS.STAFF, updated);
    return updated;
  },

  // --- Cross-Tab & Same-Tab Live Subscription ---
  subscribe(listener) {
    const handleStorage = (event) => {
      if (!event.key || Object.values(STORAGE_KEYS).includes(event.key)) {
        listener(event.key || 'all');
      }
    };
    const handleInternal = (event) => {
      listener(event.detail?.key || 'all');
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(INTERNAL_EVENT, handleInternal);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(INTERNAL_EVENT, handleInternal);
    };
  },
};
