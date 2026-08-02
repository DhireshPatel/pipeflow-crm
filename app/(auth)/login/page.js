import { Suspense } from 'react';
import LoginForm from './LoginForm';

// useSearchParams() (used inside LoginForm to read ?redirectTo=) requires a
// Suspense boundary during static prerendering — this wrapper provides it.
export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
