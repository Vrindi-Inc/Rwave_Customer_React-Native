import type { CartItem } from '@/shared/contracts/cart';

import { tidy, type MenuItem } from './menu';

export type Option = { key: string; name: string; price: number; isAvailable: boolean };

/** One card of choices on the item panel. */
export type OptionGroup = {
  key: string;
  title: string;
  isRadio: boolean;
  minSelect: number;
  maxSelect: number;
  /** True: the option has the full price of the item. False: its price is added. */
  isVariant: boolean;
  options: Option[];
};

/** The chosen option keys of each group. */
export type Selection = Record<string, string[]>;

const VARIANTS = 'variants';

/** The options that the restaurant has chosen in advance, such as "Basmati Rice". */
export function defaultSelection({ optionGroups }: MenuItem): Selection {
  return Object.fromEntries(
    optionGroups.map(({ key, maxSelect, options }) => [
      key,
      options
        .filter((option) => option.isDefault && option.isAvailable)
        .slice(0, maxSelect)
        .map((option) => option.key),
    ]),
  );
}

/** The choices of an item in the cart, to change them. Options that are gone are left out. */
export function toSelection(item: MenuItem, { variantKey, options }: CartItem): Selection {
  const chosen = Object.fromEntries(
    item.optionGroups.map((group) => [
      group.key,
      group.options
        .filter((option) => option.isAvailable)
        .filter(({ key }) => options.some((old) => old.groupKey === group.key && old.key === key))
        .map(({ key }) => key),
    ]),
  );
  const variant = item.variants.find(({ key, isAvailable }) => key === variantKey && isAvailable);
  return { ...chosen, [VARIANTS]: variant ? [variant.key] : [] };
}

/** The variants first, then the groups of the chosen variant. */
export function visibleGroups(item: MenuItem, selection: Selection): OptionGroup[] {
  const { variants, optionGroups } = item;
  const variantKey = variants.length > 1 ? selection[VARIANTS]?.[0] : variants[0]?.key;
  const groups = optionGroups
    .filter((group) => group.variantKey === null || group.variantKey === variantKey)
    .map((group) => ({ ...group, isVariant: false }));
  if (variants.length < 2) return groups;

  const variantGroup: OptionGroup = {
    key: VARIANTS,
    title: 'Choose one',
    isRadio: true,
    minSelect: 1,
    maxSelect: 1,
    isVariant: true,
    options: variants.map((variant) => ({ ...variant, name: tidy(variant.name) })),
  };
  return [variantGroup, ...groups];
}

/** The chosen keys after a tap on an option. */
export function toggleOption(group: OptionGroup, chosen: string[], key: string) {
  if (chosen.includes(key)) {
    const isOnlyChoice = group.minSelect === 1 && group.maxSelect === 1;
    return isOnlyChoice ? chosen : chosen.filter((item) => item !== key);
  }
  if (group.maxSelect === 1) return [key];
  return chosen.length < group.maxSelect ? [...chosen, key] : chosen;
}

export function isComplete(groups: OptionGroup[], selection: Selection) {
  return groups.every(({ key, minSelect }) => (selection[key]?.length ?? 0) >= minSelect);
}

/** The item with the customer's choices, ready for the cart. */
export function toCartItem(
  item: MenuItem,
  selection: Selection,
  quantity: number,
  instructions: string,
): CartItem {
  const groups = visibleGroups(item, selection);
  const chosen = groups.flatMap((group) =>
    group.options
      .filter((option) => selection[group.key]?.includes(option.key))
      .map((option) => ({ ...option, groupKey: group.key, isVariant: group.isVariant })),
  );
  const onlyVariant = item.variants.length === 1 ? item.variants[0].key : null;

  return {
    itemKey: item.key,
    name: tidy(item.name),
    variantKey: chosen.find((option) => option.isVariant)?.key ?? onlyVariant,
    options: chosen
      .filter((option) => !option.isVariant)
      .map(({ groupKey, key }) => ({ groupKey, key })),
    variantName: chosen.find((option) => option.isVariant)?.name ?? '',
    optionsText: chosen
      .filter((option) => !option.isVariant)
      .map(({ name }) => name)
      .join(', '),
    instructions: tidy(instructions),
    unitPrice: unitPrice(item, groups, selection),
    quantity,
  };
}

/** The price of one item with its chosen options. */
export function unitPrice(item: MenuItem, groups: OptionGroup[], selection: Selection) {
  let price = item.variants.length === 1 ? item.variants[0].price : (item.basePrice ?? 0);
  let extra = 0;
  for (const group of groups) {
    for (const option of group.options) {
      if (!selection[group.key]?.includes(option.key)) continue;
      if (group.isVariant) price = option.price;
      else extra += option.price;
    }
  }
  return price + extra;
}
