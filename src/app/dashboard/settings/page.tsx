import { notFound } from 'next/navigation';

import { getUserStats } from '@/actions/getUserGeneratedContent';
import Securityform from '@/components/securityForm';
import { SettingsSection } from '@/components/settingsSection';
import { Badge } from '@/components/ui/badge';
import { checkAuth, getAccountById } from '@/lib/server-utils';

import type { Tier } from '@prisma/client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Settings',
};

const plans: Record<Tier, { name: string; allowance: string }> = {
  free: { name: 'Free', allowance: '5,000 words per month' },
  pro: { name: 'Pro', allowance: '50,000 words per month' },
  business: { name: 'Business', allowance: 'Unlimited words' },
};

const upcomingNotifications = [
  { name: 'Content updates', description: 'News about the content you generate.' },
  { name: 'Product news', description: 'New features and special offers.' },
];

export default async function SettingsPage() {
  const session = await checkAuth();
  const [account, { userStats }] = await Promise.all([
    getAccountById(session.user.id),
    getUserStats(session.user.id),
  ]);

  if (!account) notFound();

  const plan = plans[account.tierType];

  return (
    <div className='max-w-5xl px-5'>
      <div className='pb-8'>
        <h1 className='text-3xl font-bold tracking-tight'>Settings</h1>
        <p className='text-muted-foreground'>Your account, plan and password.</p>
      </div>

      <SettingsSection id='profile' title='Profile' description='The details you signed up with.'>
        <dl className='space-y-4'>
          <div>
            <dt className='text-sm text-muted-foreground'>Name</dt>
            <dd className='break-words font-medium'>{account.name}</dd>
          </div>
          <div>
            <dt className='text-sm text-muted-foreground'>Email</dt>
            <dd className='break-words font-medium'>{account.email}</dd>
          </div>
        </dl>
      </SettingsSection>

      <SettingsSection id='plan' title='Plan and usage' description='What you have, and what you have made so far.'>
        <p className='text-2xl font-bold'>{plan.name}</p>
        <p className='text-sm text-muted-foreground'>{plan.allowance}</p>
        <dl className='mt-6 grid grid-cols-2 gap-4'>
          <div>
            <dt className='text-sm text-muted-foreground'>Total words</dt>
            <dd className='text-lg font-semibold tabular-nums'>
              {(userStats.totalWords ?? 0).toLocaleString('en-US')}
            </dd>
          </div>
          <div>
            <dt className='text-sm text-muted-foreground'>Total pieces</dt>
            <dd className='text-lg font-semibold tabular-nums'>
              {(userStats.totalContents ?? 0).toLocaleString('en-US')}
            </dd>
          </div>
        </dl>
      </SettingsSection>

      <SettingsSection id='password' title='Password' description='Choose a new password for this account.'>
        <Securityform email={account.email} />
      </SettingsSection>

      <SettingsSection
        id='notifications'
        title='Notifications'
        description='You cannot change these yet.'
        badge={<Badge variant='secondary'>Coming soon</Badge>}
      >
        <ul className='space-y-4'>
          {upcomingNotifications.map(({ name, description }) => (
            <li key={name}>
              <p className='text-sm font-medium'>{name}</p>
              <p className='text-sm text-muted-foreground'>{description}</p>
            </li>
          ))}
        </ul>
      </SettingsSection>
    </div>
  );
}
