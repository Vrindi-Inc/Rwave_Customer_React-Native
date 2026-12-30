import { money } from './restaurantDetails';

type Variant = { key: string; name: string; price: number; isAvailable: boolean };

export type MenuItem = {
  key: string;
  name: string;
  description: string | null;
  /** Null when the price depends on the variant. */
  basePrice: number | null;
  isAvailable: boolean;
  sortOrder: number;
  variants: Variant[];
  modifierGroups: { groupKey: string }[];
};

type Category = {
  key: string;
  parentKey: string | null;
  name: string;
  description: string | null;
  sortOrder: number;
  items: MenuItem[];
};

/** GET /restaurants/{storeId}/menu. Only the parts that the app uses. */
export type Menu = {
  categories: Category[];
  modifierGroups: { key: string; options: unknown[] }[];
};

export type MenuSection = { key: string; title: string; description: string | null; items: MenuItem[] };

const byOrder = (a: { sortOrder: number }, b: { sortOrder: number }) => a.sortOrder - b.sortOrder;

/** The categories that have items. A category inside another one comes at the place of its parent. */
export function toSections({ categories, modifierGroups }: Menu): MenuSection[] {
  const keys = new Set(categories.map(({ key }) => key));
  // Some groups in the API are empty. There is nothing to choose in them.
  const filledGroups = new Set(
    modifierGroups.filter(({ options }) => options.length > 0).map(({ key }) => key),
  );
  const sections: MenuSection[] = [];

  const add = (parentKey: string | null) => {
    const children = categories.filter((category) =>
      parentKey === null
        ? !category.parentKey || !keys.has(category.parentKey)
        : category.parentKey === parentKey,
    );
    for (const { key, name, description, items } of children.sort(byOrder)) {
      if (items.length > 0) {
        const shown = items.map((item) => ({
          ...item,
          modifierGroups: item.modifierGroups.filter(({ groupKey }) => filledGroups.has(groupKey)),
        }));
        sections.push({ key, title: tidy(name), description, items: shown.sort(byOrder) });
      }
      add(key);
    }
  };
  add(null);
  return sections;
}

/** Keeps the items with every typed word in the name or the description. */
export function searchSections(sections: MenuSection[], search: string) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return sections;
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(({ name, description }) => {
        const text = `${name} ${description ?? ''}`.toLowerCase();
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter((section) => section.items.length > 0);
}

export function itemPrice({ basePrice, variants }: MenuItem, currency: string) {
  const prices = variants.map(({ price }) => price);
  if (prices.length === 0) return basePrice === null ? null : { text: money(currency, basePrice), isFrom: false };
  const lowest = Math.min(...prices);
  return { text: money(currency, lowest), isFrom: lowest !== Math.max(...prices) };
}

/** "2 options · Customisable" */
export function itemChoices({ variants, modifierGroups }: MenuItem) {
  return [
    variants.length > 1 && `${variants.length} options`,
    modifierGroups.length > 0 && 'Customisable',
  ]
    .filter(Boolean)
    .join(' · ');
}

/** The API has line breaks and double spaces inside its texts. */
export function tidy(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}
