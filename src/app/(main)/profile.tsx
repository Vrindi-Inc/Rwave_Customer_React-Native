import { useSession } from '@/core/session/sessionStore';
import { Button, EmptyPage } from '@/shared/ui';

export default function Profile() {
  const signOut = useSession((state) => state.signOut);

  return (
    <EmptyPage>
      <Button title="Sign out" variant="outline" onPress={signOut} />
    </EmptyPage>
  );
}
