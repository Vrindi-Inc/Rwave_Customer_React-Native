import * as SecureStore from 'expo-secure-store';

import type { OrderChoice } from '../models/orderChoice';

const CHOICE_KEY = 'ordering.choice';

export async function readChoice(): Promise<OrderChoice | null> {
  try {
    const text = await SecureStore.getItemAsync(CHOICE_KEY);
    const saved = text ? (JSON.parse(text) as Partial<OrderChoice>) : null;
    if (saved?.type !== 'delivery' && saved?.type !== 'pickup') return null;
    return { type: saved.type, time: saved.time ?? null };
  } catch {
    return null; // A damaged value must never stop the app from opening.
  }
}

export const writeChoice = (choice: OrderChoice) =>
  SecureStore.setItemAsync(CHOICE_KEY, JSON.stringify(choice));

export const removeChoice = () => SecureStore.deleteItemAsync(CHOICE_KEY);
