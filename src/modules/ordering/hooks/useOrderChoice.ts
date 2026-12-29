import { create } from 'zustand';

import { readChoice, removeChoice, writeChoice } from '../api/orderStorage';
import { defaultChoice, toDraft, upToDate, type OrderChoice } from '../models/orderChoice';

type OrderChoiceState = {
  /** The confirmed choice, or null when the customer has not chosen yet. */
  choice: OrderChoice | null;
  /** What the open pop-up shows. It counts only after confirm. */
  draft: OrderChoice;
  isSheetOpen: boolean;
  restore: () => Promise<void>;
  openSheet: () => void;
  closeSheet: () => void;
  change: (part: Partial<OrderChoice>) => void;
  confirm: () => Promise<void>;
  clear: () => Promise<void>;
};

/** Delivery or pickup, and when. The address is not here: it belongs to the location module. */
export const useOrderChoice = create<OrderChoiceState>()((set, get) => ({
  choice: null,
  draft: defaultChoice,
  isSheetOpen: false,

  /** Runs at app start. */
  restore: async () => set({ choice: await readChoice() }),

  openSheet: () =>
    set({ isSheetOpen: true, draft: toDraft(get().choice ?? defaultChoice, new Date()) }),
  closeSheet: () => set({ isSheetOpen: false }),
  change: (part) => set({ draft: { ...get().draft, ...part } }),

  confirm: async () => {
    const choice = upToDate(get().draft, new Date());
    await writeChoice(choice);
    set({ choice, isSheetOpen: false });
  },

  /** Runs at sign out. */
  clear: async () => {
    set({ choice: null, draft: defaultChoice, isSheetOpen: false });
    await removeChoice();
  },
}));
