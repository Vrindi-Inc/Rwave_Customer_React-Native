import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Button, Icon } from '@/shared/ui';

import { useLocation } from '../hooks/useLocation';
import { toLocation, type Address } from '../models/location';
import { AddressRow } from './AddressRow';

type Props = { onChosen?: () => void; onAdd: () => void; onEdit: (address: Address) => void };

/** The saved addresses to choose from, and "Add address". */
export function SavedAddresses({ onChosen, onAdd, onEdit }: Props) {
  const { selected, addresses, select, download, downloadAddresses } = useLocation();
  const [hasSaveError, setHasSaveError] = useState(false);

  const choose = async (address: Address) => {
    setHasSaveError(false);
    try {
      await select(toLocation(address));
      onChosen?.();
    } catch (cause) {
      console.warn('Saving the location failed', cause);
      setHasSaveError(true);
    }
  };

  return (
    <>
      {hasSaveError && (
        <Text style={styles.error} accessibilityRole="alert">
          We could not save your location. Please try again.
        </Text>
      )}
      {download === 'loading' && <ActivityIndicator color={colors.primary} />}
      {download === 'failed' && (
        <>
          <Text style={styles.error} accessibilityRole="alert">
            We could not load your saved addresses.
          </Text>
          <Button size="small" variant="outline" title="Try again" onPress={downloadAddresses} />
        </>
      )}
      {addresses.map((address) => (
        <AddressRow
          key={address.id}
          address={address}
          selected={selected?.addressId === address.id}
          onPress={() => choose(address)}
          onEdit={() => onEdit(address)}
        />
      ))}
      <Button
        variant="outline"
        title="Add address"
        icon={<Icon name="plus" size={18} color={colors.text} />}
        onPress={onAdd}
      />
    </>
  );
}

const styles = StyleSheet.create({
  error: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.error },
});
