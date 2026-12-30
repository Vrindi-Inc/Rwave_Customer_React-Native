import { money } from './restaurantDetails';

type Variant = { key: string; name: string; price: number; isAvailable: boolean };

type ItemBase = {
  key: string;
  name: string;
  description: string | null;
  /** Null when the price depends on the variant. */
  basePrice: number | null;
  prepMinutes: number | null;
  isAvailable: boolean;
  sortOrder: number;
  variants: Variant[];
};

type ItemAnswer = ItemBase & {
  modifierGroups: { groupKey: string; variantKey: string | null; sortOrder: number }[];
};

type GroupAnswer = {
  key: string;
  name: string;
  /** "RadioButton", "CheckBox", or "NA" for an empty group. */
  renderType?: string | null;
  minSelect: number;
  maxSelect: number;
  options: {
    key: string;
    name: string;
    priceDelta: number;
    isDefault: boolean;
    isAvailable: boolean;
    sortOrder: number;
  }[];
};

/** Choices that belong to an item, or to one variant of it. */
type ItemOptionGroup = {
  key: string;
  variantKey: string | null;
  title: string;
  /** Round marks, and only one choice. */
  isRadio: boolean;
  minSelect: number;
  maxSelect: number;
  options: { key: string; name: string; price: number; isDefault: boolean; isAvailable: boolean }[];
};

export type MenuItem = ItemBase & { optionGroups: ItemOptionGroup[] };

type Category = {
  key: string;
  parentKey: string | null;
  name: string;
  description: string | null;
  sortOrder: number;
  items: ItemAnswer[];
};

/** GET /restaurants/{storeId}/menu. Only the parts that the app uses. */
export type Menu = {
  categories: Category[];
  modifierGroups: GroupAnswer[];
};

export type MenuSection = { key: string; title: string; description: string | null; items: MenuItem[] };

const byOrder = (a: { sortOrder: number }, b: { sortOrder: number }) => a.sortOrder - b.sortOrder;

/** The categories that have items. A category inside another one comes at the place of its parent. */
export function toSections({ categories, modifierGroups }: Menu): MenuSection[] {
  const keys = new Set(categories.map(({ key }) => key));
  const groups = new Map(modifierGroups.map((group) => [group.key, group]));
  const sections: MenuSection[] = [];

  const add = (parentKey: string | null) => {
    const children = categories.filter((category) =>
      parentKey === null
        ? !category.parentKey || !keys.has(category.parentKey)
        : category.parentKey === parentKey,
    );
    for (const { key, name, description, items } of children.sort(byOrder)) {
      if (items.length > 0) {
        const shown = items.map((item) => toMenuItem(item, groups)).sort(byOrder);
        sections.push({ key, title: tidy(name), description, items: shown });
      }
      add(key);
    }
  };
  add(null);
  return sections;
}

function toMenuItem(
  { modifierGroups, ...item }: ItemAnswer,
  groups: Map<string, GroupAnswer>,
): MenuItem {
  const optionGroups = [...modifierGroups].sort(byOrder).flatMap(({ groupKey, variantKey }) => {
    const group = groups.get(groupKey);
    // Some groups in the API are empty. There is nothing to choose in them.
    if (!group || group.options.length === 0) return [];
    const isRadio = isRadioGroup(group);
    const highest = isRadio ? 1 : group.maxSelect || group.options.length;
    return [
      {
        key: group.key,
        variantKey,
        title: groupTitle(group.name),
        isRadio,
        minSelect: Math.min(group.minSelect, highest),
        maxSelect: Math.min(highest, group.options.length),
        options: [...group.options].sort(byOrder).map(({ priceDelta, name, ...option }) => ({
          ...option,
          name: tidy(name),
          price: priceDelta,
        })),
      },
    ];
  });
  return { ...item, optionGroups };
}

/** The API decides. Without its answer, a choice of one from several is a radio group. */
function isRadioGroup({ renderType, maxSelect, options }: GroupAnswer) {
  if (renderType === 'RadioButton') return true;
  if (renderType === 'CheckBox') return false;
  return maxSelect === 1 && options.length > 1;
}

/** Some groups only have a technical name, such as "grp1". The customer must not see that. */
function groupTitle(name: string) {
  const title = tidy(name).replace(/\s*:$/, '');
  return /^(grp\d*|default|)$/i.test(title) ? 'Choose your options' : title;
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
export function itemChoices({ variants, optionGroups }: MenuItem) {
  return [
    variants.length > 1 && `${variants.length} options`,
    optionGroups.length > 0 && 'Customisable',
  ]
    .filter(Boolean)
    .join(' · ');
}

/** The API has line breaks and double spaces inside its texts. */
export function tidy(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}
