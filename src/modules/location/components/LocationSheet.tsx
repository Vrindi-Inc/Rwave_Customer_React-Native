import { useState } from 'react';

import { BottomSheet } from '@/shared/ui';

import { useLocation } from '../hooks/useLocation';
import type { Address } from '../models/location';
import { AddressForm } from './AddressForm';
import { LocationChoices } from './LocationChoices';

/** "Choose your location". Opens over any tab, from the header or the Home card. */
export function LocationSheet() {
  const { selected, isSheetOpen, closeSheet } = useLocation();
  // The address being edited, 'new' for a new one, or null for the list of choices.
  const [form, setForm] = useState<Address | 'new' | null>(null);

  const close = () => {
    setForm(null);
    closeSheet();
  };

  if (form) {
    const isNew = form === 'new';
    return (
      <BottomSheet
        visible={isSheetOpen}
        title={isNew ? 'Add address' : 'Edit address'}
        onClose={close}
        onBack={() => setForm(null)}
      >
        <AddressForm
          address={isNew ? null : form}
          onAdded={close}
          onChanged={() => setForm(null)}
        />
      </BottomSheet>
    );
  }

  return (
    <BottomSheet
      visible={isSheetOpen}
      title="Choose your location"
      subtitle={selected?.name ?? 'Not set'}
      onClose={close}
    >
      <LocationChoices onChosen={close} onAdd={() => setForm('new')} onEdit={setForm} />
    </BottomSheet>
  );
}
