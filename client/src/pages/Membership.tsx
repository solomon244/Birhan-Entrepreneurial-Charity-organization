import { useSeo } from '../useSeo';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { api } from '../api';
import { useLang } from '../i18n';

const schema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  phone: z.string().min(7, 'Enter a phone number'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  businessName: z.string().optional(), sector: z.string().optional(), businessIdea: z.string().optional(),
  otherCivilSociety: z.string().optional(),
  age18Plus: z.literal(true, { errorMap: () => ({ message: 'You must be over 18 to apply' }) }),
  acceptsBylaws: z.literal(true, { errorMap: () => ({ message: 'Please accept the bylaws to continue' }) }),
});
type F = z.infer<typeof schema>;

export default function Membership() {
  useSeo('Membership', 'Apply to become a BECO member.');
  const { t } = useLang();
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<F>({ resolver: zodResolver(schema) });
  const onSubmit = async (d: F) => {
    setErr('');
    try { await api.post('/membership/apply', d); setDone(true); } catch { setErr('Your application was not sent. Check your connection and try again.'); }
  };
  const field = 'mt-1 w-full border border-navy/30 rounded px-3 py-2 bg-white';
  if (done) return <section className="mx-auto max-w-2xl px-5 py-20"><h1 className="text-3xl font-extrabold text-navy">Application received</h1><p className="mt-4">The board will review it. We will contact you using the details you gave.</p></section>;
  return (
    <section className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-3xl font-extrabold text-navy">{t.apply}</h1>
      <p className="mt-3 leading-relaxed">{t.applyIntro}</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        {([['fullName', 'Full name'], ['phone', 'Phone'], ['email', 'Email (optional)'], ['businessName', 'Business name (optional)'], ['sector', 'Business sector (optional)']] as const).map(([n, label]) => (
          <div key={n}><label htmlFor={n} className="font-semibold">{label}</label><input id={n} className={field} {...register(n)} />{errors[n] && <p role="alert" className="text-red-700 text-sm mt-1">{errors[n]?.message}</p>}</div>
        ))}
        <div><label htmlFor="businessIdea" className="font-semibold">Your business or business idea</label><textarea id="businessIdea" rows={3} className={field} {...register('businessIdea')} /></div>
        <div><label htmlFor="ocs" className="font-semibold">Other civil society organizations you belong to (if any)</label><input id="ocs" className={field} {...register('otherCivilSociety')} /></div>
        <label className="flex gap-2"><input type="checkbox" {...register('age18Plus')} /> I am over 18 years old.</label>
        {errors.age18Plus && <p role="alert" className="text-red-700 text-sm">{errors.age18Plus.message}</p>}
        <label className="flex gap-2"><input type="checkbox" {...register('acceptsBylaws')} /> I will respect BECO’s vision, mission, and bylaws.</label>
        {errors.acceptsBylaws && <p role="alert" className="text-red-700 text-sm">{errors.acceptsBylaws.message}</p>}
        {err && <p role="alert" className="text-red-700">{err}</p>}
        <button disabled={isSubmitting} className="bg-amber text-navy font-bold px-6 py-3 rounded disabled:opacity-60">{isSubmitting ? 'Sending…' : 'Submit application'}</button>
      </form>
    </section>
  );
}
