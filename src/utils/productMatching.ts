type ProductFields = {
  category?: string;
  subcategory?: string;
};

const normalize = (value: unknown): string => {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
};

const SELECTION_ALIASES: Record<string, string[]> = {
  all: ["all"],
  dresses: ["dress", "dresses"],
  tops: ["top", "tops", "shirt", "shirts", "blouse", "blouses"],
  skirts: ["skirt", "skirts"],
  outerwear: [
    "outerwear",
    "jacket",
    "jackets",
    "coat",
    "coats",
    "blazer",
    "blazers",
    "hoodie",
    "hoodies",
    "sweater",
    "sweaters",
  ],
  jeans: ["jean", "jeans", "denim"],
  shirts: ["shirt", "shirts"],
  "t-shirts": ["t-shirt", "t-shirts", "tshirt", "tshirts", "tee", "tees"],
  pants: ["pant", "pants", "trouser", "trousers"],
  shoes: ["shoe", "shoes", "footwear"],
  sneakers: ["sneaker", "sneakers"],
  boots: ["boot", "boots"],
  heels: ["heel", "heels"],
  sandals: ["sandal", "sandals"],
  loafers: ["loafer", "loafers"],
  luxury: ["luxury"],
  smartwatch: ["smartwatch", "smart watch", "smartwatches", "smart watches"],
  sports: ["sport", "sports"],
  casual: ["casual"],
  chronograph: ["chronograph", "chronographs"],
  sunglasses: ["sunglass", "sunglasses"],
  reading: ["reading", "reading glasses"],
  "blue light": ["blue light", "blue-light", "bluelight"],
  aviator: ["aviator", "aviators"],
  round: ["round", "round frame", "round frames"],
  handbags: ["handbag", "handbags", "bag", "bags"],
  backpacks: ["backpack", "backpacks"],
  "tote bags": ["tote", "tote bag", "tote bags"],
  crossbody: ["crossbody", "cross body"],
  travel: ["travel", "travel bag", "travel bags", "luggage"],
  skincare: ["skincare", "skin care"],
  makeup: ["makeup", "cosmetic", "cosmetics"],
  haircare: ["haircare", "hair care"],
  fragrance: ["fragrance", "perfume", "perfumes"],
  nails: ["nail", "nails"],
  bags: ["bag", "bags", "handbag", "handbags"],
  watches: ["watch", "watches"],
  jewelry: ["jewelry", "jewellery"],
  eyewear: ["eyewear", "glasses", "sunglasses"],
  belts: ["belt", "belts"],
  wallet: ["wallet", "wallets"],
};

const expandSelection = (selection: string): string[] => {
  const normalizedSelection = normalize(selection);
  const aliases = SELECTION_ALIASES[normalizedSelection] ?? [normalizedSelection];
  return Array.from(new Set([normalizedSelection, ...aliases].filter(Boolean)));
};

const matchesField = (field: string, target: string): boolean => {
  return field === target || field.includes(target) || target.includes(field);
};

export const productMatchesSelection = (
  product: ProductFields,
  selection: string,
): boolean => {
  const normalizedSelection = normalize(selection);
  if (!normalizedSelection || normalizedSelection === "all") {
    return true;
  }

  const values = [normalize(product.category), normalize(product.subcategory)].filter(
    Boolean,
  );
  const expandedSelection = expandSelection(selection);

  return values.some((value) =>
    expandedSelection.some((target) => matchesField(value, target)),
  );
};

export const productMatchesAnyKeyword = (
  product: ProductFields,
  keywords: string[],
): boolean => {
  return keywords.some((keyword) => productMatchesSelection(product, keyword));
};

