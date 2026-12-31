export type AddressType = 'home' | 'work' | 'other';

export type Address = {
  /** Made on the phone. The database uses the same ID. */
  id: string;
  type: AddressType;
  /** Shown to the customer: "Home", "Work" or their own name. */
  label: string;
  street: string;
  apartment: string;
  city: string;
  state: string;
  zip: string;
  /** Found by the phone when the address is saved. Empty when it was not found. */
  latitude?: number | null;
  longitude?: number | null;
  deliveryInstructions?: string;
  /** The customer's main address. Only one address has it. */
  isDefault?: boolean;
};

/** The place the customer is browsing with. */
export type SelectedLocation = {
  label: string;
  name: string;
  /** Where the phone is, or where the saved address is. */
  latitude?: number;
  longitude?: number;
  /** Only for the current location. A saved address has its own. */
  zip?: string;
  /** Set when it is one of the saved addresses. */
  addressId?: string;
};

/** True when both are the same building, whatever the label or the apartment. */
export function samePlace(a: Address, b: Address) {
  return a.street === b.street && a.city === b.city && a.state === b.state && a.zip === b.zip;
}

/** The same addresses, with only this one as the default. */
export function withDefault(addresses: Address[], id?: string): Address[] {
  return addresses.map((address) => {
    const isDefault = address.id === id;
    return (address.isDefault ?? false) === isDefault ? address : { ...address, isDefault };
  });
}

/** "1450 Oak Tree Rd, Apt 3B, Edison, NJ 08820" */
export function addressText(address: Address) {
  const parts = [address.street, address.apartment, address.city, `${address.state} ${address.zip}`];
  return parts.filter(Boolean).join(', ');
}

export function toLocation(address: Address): SelectedLocation {
  const { latitude, longitude } = address;
  return {
    label: address.label,
    name: addressText(address),
    addressId: address.id,
    ...(latitude != null && longitude != null && { latitude, longitude }),
  };
}

export type AddressErrors = Partial<Record<'street' | 'city' | 'state' | 'zip', string>>;

/** US addresses. Empty when everything is correct. */
export function checkAddress(address: Address): AddressErrors {
  const errors: AddressErrors = {};
  if (!address.street) errors.street = 'Enter your street address';
  if (!address.city) errors.city = 'Enter your city';
  if (!/^[A-Z]{2}$/.test(address.state)) errors.state = 'e.g. NJ';
  if (!/^\d{5}(-\d{4})?$/.test(address.zip)) errors.zip = 'Enter a 5-digit ZIP';
  return errors;
}
