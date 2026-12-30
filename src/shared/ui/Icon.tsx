import { Image } from 'expo-image';

const icons = {
  back: require('@/assets/images/icons/back.svg'),
  bell: require('@/assets/images/icons/bell.svg'),
  calendar: require('@/assets/images/icons/calendar.svg'),
  cart: require('@/assets/images/icons/cart.svg'),
  chevronDown: require('@/assets/images/icons/chevron-down.svg'),
  chevronRight: require('@/assets/images/icons/chevron-right.svg'),
  clock: require('@/assets/images/icons/clock.svg'),
  check: require('@/assets/images/icons/check.svg'),
  close: require('@/assets/images/icons/close.svg'),
  edit: require('@/assets/images/icons/edit.svg'),
  dish: require('@/assets/images/icons/dish.svg'),
  heart: require('@/assets/images/icons/heart.svg'),
  home: require('@/assets/images/icons/home.svg'),
  info: require('@/assets/images/icons/info.svg'),
  map: require('@/assets/images/icons/map.svg'),
  menu: require('@/assets/images/icons/menu.svg'),
  store: require('@/assets/images/icons/store.svg'),
  minus: require('@/assets/images/icons/minus.svg'),
  offers: require('@/assets/images/icons/offers.svg'),
  orders: require('@/assets/images/icons/orders.svg'),
  pin: require('@/assets/images/icons/pin.svg'),
  plus: require('@/assets/images/icons/plus.svg'),
  profile: require('@/assets/images/icons/profile.svg'),
  search: require('@/assets/images/icons/search.svg'),
};

export type IconName = keyof typeof icons;

type Props = { name: IconName; size?: number; color: string };

export function Icon({ name, size = 22, color }: Props) {
  return (
    <Image
      source={icons[name]}
      tintColor={color}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
    />
  );
}
