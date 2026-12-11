/** Full-colour category illustrations, keyed by category name, in the order of the category bar. */
export const CATEGORY_ICONS: Record<string, string> = Object.fromEntries(
  [
    ['Fruits', 'fruits'],
    ['Vegetables', 'vegetables'],
    ['Nuts & Dates', 'nuts-and-dates'],
    ['Chicken & Meat', 'chicken-and-meat'],
    ['Bakery', 'bakery'],
    ['Dairy', 'dairy'],
    ['Pantry', 'pantry'],
    ['Gift Basket', 'gift-basket'],
    ['Frozen', 'frozen'],
    ['Baby Food', 'baby-food'],
    ['Tea & Coffee', 'tea-and-coffee'],
    ['Beverages', 'beverages'],
  ].map(([name, file]) => [name, `/category-icons/color/${file}.svg`])
);

/** Gold versions for the icons whose colour art turns into a blob when filled with one colour (Figure 1). */
export const GOLD_ICONS: Record<string, string> = {
  Vegetables: '/category-icons/gold/vegetables.svg',
  Bakery: '/category-icons/gold/bakery.svg',
  Dairy: '/category-icons/gold/dairy.svg',
  'Gift Basket': '/category-icons/gold/gift-basket.svg',
  Frozen: '/category-icons/gold/frozen.svg',
  'Baby Food': '/category-icons/gold/baby-food.svg',
};

export const ICON_CATEGORIES = Object.keys(CATEGORY_ICONS);
