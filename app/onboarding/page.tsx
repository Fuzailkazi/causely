'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { OnboardingScreen } from '@/components/onboarding/OnboardingScreen';
import { getUserContext, saveUserContext, UserContext } from '@/lib/user-context';

export default function OnboardingPage() {
  const router = useRouter();

  useEffect(() => {
    if (getUserContext()?.completedOnboarding) {
      router.replace('/dashboard');
    }
  }, [router]);

  function handleComplete(ctx: UserContext) {
    saveUserContext(ctx);
    router.replace('/dashboard');
  }

  return <OnboardingScreen onComplete={handleComplete} />;
}
