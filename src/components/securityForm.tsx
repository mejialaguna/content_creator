'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState, type ComponentProps } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { passwordReset } from '@/actions/user/passwordReset';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { securitySchema, type TAuthSecurity } from '@/lib/content-types';

export default function Securityform({ email }: { email: string }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TAuthSecurity>({
    resolver: zodResolver(securitySchema),
    defaultValues: { email, password: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (values: TAuthSecurity) => {
    try {
      const response = await passwordReset(values);

      if (!response.ok) {
        setError('root', { message: response.message || 'Could not change your password.' });
        return;
      }

      toast('Password changed');
      reset();
    } catch (error) {
      setError('root', { message: 'Could not change your password. Please try again.' });
    }
  };

  return (
    <form method='post' onSubmit={handleSubmit(onSubmit)} noValidate className='space-y-5'>
      {/* Tells password managers which account this password belongs to. */}
      <input type='email' autoComplete='username' readOnly hidden {...register('email')} />

      <PasswordField
        id='password'
        label='Current password'
        autoComplete='current-password'
        error={errors.password?.message}
        {...register('password')}
      />
      <PasswordField
        id='newPassword'
        label='New password'
        autoComplete='new-password'
        hint='Use 6 or more characters, with an uppercase letter, a number and a special character.'
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <PasswordField
        id='confirmPassword'
        label='Confirm new password'
        autoComplete='new-password'
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      {errors.root && (
        <p role='alert' className='text-sm text-red-600 dark:text-red-400'>{errors.root.message}</p>
      )}

      <Button type='submit' disabled={isSubmitting} className='w-full sm:w-auto'>
        {isSubmitting ? 'Changing password…' : 'Change password'}
      </Button>
    </form>
  );
}

interface PasswordFieldProps extends Omit<ComponentProps<'input'>, 'ref' | 'type'> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ id, label, hint, error, ...inputProps }, ref) => {
    const [isVisible, setIsVisible] = useState(false);
    const Icon = isVisible ? EyeOff : Eye;
    const message = error ?? hint;

    return (
      <div className='space-y-2'>
        <Label htmlFor={id}>{label}</Label>
        <div className='relative'>
          <Input
            ref={ref}
            id={id}
            type={isVisible ? 'text' : 'password'}
            aria-invalid={Boolean(error)}
            aria-describedby={message ? `${id}-message` : undefined}
            className='pr-10'
            {...inputProps}
          />
          <Button
            type='button'
            variant='ghost'
            size='icon'
            aria-label={`${isVisible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            className='absolute right-0 top-0 text-muted-foreground'
            onClick={() => setIsVisible((prev) => !prev)}
          >
            <Icon />
          </Button>
        </div>
        {message && (
          <p
            id={`${id}-message`}
            className={`text-xs ${error ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`}
          >
            {message}
          </p>
        )}
      </div>
    );
  }
);
PasswordField.displayName = 'PasswordField';
