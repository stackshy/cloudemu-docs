import type { Metadata } from 'next';
import { CONTRIBUTORS, TOTAL_CONTRIBUTIONS } from '@/lib/contributors.generated';
import { ContributorsBoard } from '@/components/contributors/board';
import { StartContributing } from '@/components/contributors/start-contributing';

export const metadata: Metadata = {
  title: 'Contributors',
  description: `The people who built cloudemu — ${CONTRIBUTORS.length} contributors and ${TOTAL_CONTRIBUTIONS} commits, in the open.`,
  alternates: { canonical: '/contributors' },
};

export default function ContributorsPage() {
  return (
    <main className="mx-auto w-full max-w-[1080px] px-5 pb-24 pt-16 sm:px-10">
      <ContributorsBoard initial={CONTRIBUTORS} />

      <StartContributing />
    </main>
  );
}
