import { useEffect, useState } from 'react';

import {
  AddressForm,
  CurrentLocationButton,
  PinOnMapRow,
  SavedAddresses,
  useLocation,
  type Address,
} from '@/modules/location';
import { OrderTypeForm, useOrderChoice } from '@/modules/ordering';
import { BottomSheet } from '@/shared/ui';

/**
 * "How do you want your order?" Opens once each time the app is opened, and from the header.
 * Joins two modules: ordering has the type and the time, location has the addresses.
 */
export function OrderSheet() {
  const { draft, isSheetOpen, openSheet, closeSheet, confirm } = useOrderChoice();
  const hasLocation = useLocation((state) => state.selected !== null);
  // The address being edited, 'new' for a new one, or null for the choices.
  const [form, setForm] = useState<Address | 'new' | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [problem, setProblem] = useState<'location' | 'save' | null>(null);

  useEffect(() => openSheet(), [openSheet]);

  const showChoices = () => setForm(null);
  const close = () => {
    setForm(null);
    setProblem(null);
    closeSheet();
  };

  // Pickup also works without a location. Checkout must ask for the full address of a delivery.
  const isLocationMissing = draft.type === 'delivery' && !hasLocation;

  const save = async () => {
    if (isLocationMissing) return setProblem('location');
    setIsSaving(true);
    try {
      await confirm();
      setProblem(null);
    } catch (cause) {
      console.warn('Saving the order choice failed', cause);
      setProblem('save');
    } finally {
      setIsSaving(false);
    }
  };

  if (form) {
    const isNew = form === 'new';
    return (
      <BottomSheet
        visible={isSheetOpen}
        title={isNew ? 'Add address' : 'Edit address'}
        onClose={close}
        onBack={showChoices}
      >
        <AddressForm address={isNew ? null : form} onAdded={showChoices} onChanged={showChoices} />
      </BottomSheet>
    );
  }

  let problemText: string | null = null;
  if (problem === 'location' && isLocationMissing) {
    problemText = 'Use your current location, or choose an address.';
  }
  if (problem === 'save') problemText = 'We could not save your choice. Please try again.';

  return (
    <BottomSheet visible={isSheetOpen} title="How do you want your order?" onClose={close}>
      <OrderTypeForm problem={problemText} isSaving={isSaving} onContinue={save}>
        <CurrentLocationButton />
        {draft.type === 'delivery' && <PinOnMapRow />}
        <SavedAddresses onAdd={() => setForm('new')} onEdit={setForm} />
      </OrderTypeForm>
    </BottomSheet>
  );
}
