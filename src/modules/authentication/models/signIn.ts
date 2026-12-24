export type SignInMode = 'signin' | 'signup';
export type SignInProvider = 'microsoft' | 'google' | 'apple';

export type SignInRequest = {
  mode: SignInMode;
  /** Empty for the plain "Sign in" and "Create account" buttons. */
  provider?: SignInProvider;
};
