import type { ReactNode } from 'react';

interface SettingsSectionProps {
  id: string;
  title: string;
  description: string;
  badge?: ReactNode;
  children: ReactNode;
}

export function SettingsSection({ id, title, description, badge, children }: SettingsSectionProps) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className='grid gap-6 border-t py-8 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-12'
    >
      <div>
        <div className='flex flex-wrap items-center gap-2'>
          <h2 id={`${id}-title`} className='font-semibold'>{title}</h2>
          {badge}
        </div>
        <p className='mt-1 text-sm text-muted-foreground'>{description}</p>
      </div>
      <div className='min-w-0 max-w-md'>{children}</div>
    </section>
  );
}
