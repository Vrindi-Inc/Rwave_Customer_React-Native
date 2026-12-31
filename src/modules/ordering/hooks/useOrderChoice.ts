import { create } from 'zustand';

import { readChoice, removeChoice, writeChoice } from '../api/orderStorage';
import { defaultChoice, toDraft, upToDate, type OrderChoice, type OrderType } from '../models/orderChoice';

type OrderChoiceState = {
  /** The confirmed choice, or null when the customer has not chosen yet. */
  choice: OrderChoice | null;
  /** What the open pop-up shows. It counts only after confirm. */
  draft: OrderChoice;
  isSheetOpen: boolean;
  restore: () => Promise<void>;
  /** Give a type to open the pop-up with it. */
  openSheet: (type?: OrderType) => void;
  closeSheet: () => void;
  change: (part: Partial<OrderChoice>) => void;
  confirm: () => Promise<void>;
  /** Changes only the type, at once and without the pop-up. The time stays. */
  setType: (type: OrderType) => Promise<void>;
  clear: () => Promise<void>;
};

/** Delivery or pickup, and when. The address is not here: it belongs to the location module. */
export const useOrderChoice = create<OrderChoiceState>()((set, get) => ({
  choice: null,
  draft: defaultChoice,
  isSheetOpen: false,

  /** Runs at app start. */
  restore: async () => set({ choice: await readChoice() }),

  openSheet: (type) => {
    const draft = toDraft(get().choice ?? defaultChoice, new Date());
    set({ isSheetOpen: true, draft: type ? { ...draft, type } : draft });
  },
  closeSheet: () => set({ isSheetOpen: false }),
  change: (part) => set({ draft: { ...get().draft, ...part } }),

  confirm: async () => {
    const choice = upToDate(get().draft, new Date());
    await writeChoice(choice);
    set({ choice, isSheetOpen: false });
  },

  setType: async (type) => {
    const choice = upToDate({ ...(get().choice ?? defaultChoice), type }, new Date());
    set({ choice });
    try {
      await writeChoice(choice);
    } catch (cause) {
      // The choice still counts until the app is closed.
      console.warn('Saving the order choice failed', cause);
    }
  },

  /** Runs at sign out. */
  clear: async () => {
    set({ choice: null, draft: defaultChoice, isSheetOpen: false });
    await removeChoice();
  },
}));
