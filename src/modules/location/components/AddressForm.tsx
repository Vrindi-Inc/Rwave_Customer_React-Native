import * as Crypto from 'expo-crypto';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Button, Chip, SwitchField, TextField } from '@/shared/ui';

import { useLocation } from '../hooks/useLocation';
import {
  checkAddress,
  toLocation,
  type Address,
  type AddressErrors,
  type AddressType,
} from '../models/location';

const types: { type: AddressType; title: string }[] = [
  { type: 'home', title: 'Home' },
  { type: 'work', title: 'Work' },
  { type: 'other', title: 'Other' },
];

const emptyAddress: Address = {
  id: '',
  type: 'home',
  label: '',
  street: '',
  apartment: '',
  city: '',
  state: '',
  zip: '',
};

/** "Oak Tree Rd, " → "Oak Tree Rd" */
const trimEnd = (text: string) => text.trim().replace(/[\s,]+$/, '');

/** Removes extra spaces and commas, and fills in the label. */
function clean(values: Address): Address {
  const title = types.find(({ type }) => type === values.type)!.title;
  return {
    ...values,
    label: (values.type === 'other' && values.label.trim()) || title,
    street: trimEnd(values.street),
    apartment: trimEnd(values.apartment),
    city: trimEnd(values.city),
    state: values.state.trim().toUpperCase(),
    zip: values.zip.trim(),
  };
}

type Props = {
  /** null adds a new address. */
  address: Address | null;
  onAdded: () => void;
  /** After an update or a delete. */
  onChanged: () => void;
};

export function AddressForm({ address, onAdded, onChanged }: Props) {
  const { addresses, saveAddress, deleteAddress, select } = useLocation();
  const [values, setValues] = useState(address ?? emptyAddress);
  // The same ID when the customer tries again, so the database never gets the address twice.
  const [newId] = useState(() => Crypto.randomUUID());
  const [errors, setErrors] = useState<AddressErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const change = (key: keyof Address) => (text: string) => {
    setValues((old) => ({ ...old, [key]: text }));
    setErrors((old) => ({ ...old, [key]: undefined }));
  };

  const run = async (work: () => Promise<unknown>, onDone: () => void) => {
    setIsSaving(true);
    setHasFailed(false);
    try {
      await work();
      onDone();
    } catch (cause) {
      console.warn('Changing the address failed', cause);
      setHasFailed(true);
      setIsSaving(false);
    }
  };

  const save = () => {
    const checked = clean(values);
    const found = checkAddress(checked);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (address) {
      run(() => saveAddress(checked), onChanged);
    } else {
      // A new address is also the one the customer wants to use now.
      run(async () => {
        const added = await saveAddress({ ...checked, id: newId });
        await select(toLocation(added));
      }, onAdded);
    }
  };

  const askDelete = (id: string) =>
    Alert.alert('Delete this address?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => run(() => deleteAddress(id), onChanged) },
    ]);

  return (
    <>
      <View style={styles.row}>
        {types.map(({ type, title }) => (
          <Chip
            key={type}
            title={title}
            selected={values.type === type}
            // "Home" must not stay behind as the name of an "Other" address.
            onPress={() => setValues((old) => (old.type === type ? old : { ...old, type, label: '' }))}
          />
        ))}
      </View>
      {values.type === 'other' && (
        <TextField
          label="Name (optional)"
          placeholder="e.g. Mom’s house"
          value={values.label}
          onChangeText={change('label')}
          maxLength={30}
        />
      )}
      <TextField
        label="Street address"
        placeholder="e.g. 1450 Oak Tree Rd"
        value={values.street}
        onChangeText={change('street')}
        error={errors.street}
        maxLength={100}
        autoComplete="address-line1"
        autoCapitalize="words"
      />
      <TextField
        label="Apartment or suite (optional)"
        placeholder="e.g. Apt 3B"
        value={values.apartment}
        onChangeText={change('apartment')}
        maxLength={40}
        autoComplete="address-line2"
      />
      <TextField
        label="City"
        placeholder="e.g. Edison"
        value={values.city}
        onChangeText={change('city')}
        error={errors.city}
        maxLength={60}
        autoCapitalize="words"
      />
      <View style={styles.row}>
        <View style={styles.half}>
          <TextField
            label="State"
            placeholder="NJ"
            value={values.state}
            onChangeText={change('state')}
            error={errors.state}
            maxLength={2}
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </View>
        <View style={styles.half}>
          <TextField
            label="ZIP code"
            placeholder="08820"
            value={values.zip}
            onChangeText={change('zip')}
            error={errors.zip}
            maxLength={10}
            keyboardType="number-pad"
            autoComplete="postal-code"
          />
        </View>
      </View>
      {address?.isDefault ? (
        <Text style={styles.note}>
          This is your default address. To change that, make another address the default.
        </Text>
      ) : (
        // The first address becomes the default by itself.
        addresses.length > 0 && (
          <SwitchField
            label="Make this my default address"
            value={values.isDefault ?? false}
            onChange={(isDefault) => setValues((old) => ({ ...old, isDefault }))}
            disabled={isSaving}
          />
        )
      )}
      {hasFailed && (
        <Text style={styles.error} accessibilityRole="alert">
          We could not save this change. Please try again.
        </Text>
      )}
      <Button title={address ? 'Save changes' : 'Save address'} onPress={save} loading={isSaving} />
      {address && (
        <Button
          variant="outline"
          title="Delete address"
          onPress={() => askDelete(address.id)}
          disabled={isSaving}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  note: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  error: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.error },
});
