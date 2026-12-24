/** Links that open the app. The sign-in answer is read by authApi, so it opens no page. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  return path.includes('auth/callback') ? null : path;
}
