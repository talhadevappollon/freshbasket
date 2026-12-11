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

export const ICON_CATEGORIES = Object.keys(CATEGORY_ICONS);
