import { useSession } from '@/core/session/sessionStore';

/** Everything the app needs before the first screen. */
export async function startApp(): Promise<void> {
  await useSession.getState().restore();
  // Next step: load the theme.
}
