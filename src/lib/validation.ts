import { z } from 'zod';

const PHONE_ALLOWED_CHARS_REGEX = /^\+?[0-9\s-]+$/;

function countDigits(value: string): number {
  return value.replace(/[^0-9]/g, '').length;
}

const normalizedEmailSchema = z
  .string({ error: 'Email address is required.' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Please enter a valid email address.'));

const phoneSchema = z
  .string({ error: 'Phone number is required.' })
  .trim()
  .refine((val) => val.length > 0, {
    message: 'Phone number is required.',
  })
  .refine((val) => PHONE_ALLOWED_CHARS_REGEX.test(val), {
    message: 'Phone number may only contain digits, spaces, hyphens, and an optional leading +.',
  })
  .refine(
    (val) => {
      const digits = countDigits(val);
      return digits >= 7 && digits <= 15;
    },
    {
      message: 'Phone number must contain between 7 and 15 digits.',
    }
  );

export const memberSchema = z.object({
  fullName: z
    .string({ error: 'Full name is required.' })
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(100, 'Full name must be 100 characters or fewer.'),
  email: normalizedEmailSchema,
  phone: phoneSchema,
  isLeader: z.boolean({ error: 'Leader flag must be a boolean.' }),
});

export const registrationSchema = z
  .object({
    teamName: z
      .string({ error: 'Team name is required.' })
      .trim()
      .min(2, 'Team name must be at least 2 characters.')
      .max(80, 'Team name must be 80 characters or fewer.'),
    collegeName: z
      .string({ error: 'College or institution name is required.' })
      .trim()
      .min(2, 'College or institution name must be at least 2 characters.')
      .max(140, 'College or institution name must be 140 characters or fewer.'),
    trackPreference: z
      .string()
      .trim()
      .max(120, 'Track preference must be 120 characters or fewer.')
      .optional()
      .transform((val) => (val && val.length > 0 ? val : 'Decide Later / TBA')),
    members: z
      .array(memberSchema, { error: 'Members list is required.' })
      .min(2, 'A team must have at least 2 members.')
      .max(4, 'A team can have at most 4 members.'),
  })
  .superRefine((data, ctx) => {
    const leaderCount = data.members.filter((member) => member.isLeader).length;
    if (leaderCount !== 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['members'],
        message: 'Exactly one team member must be designated as Team Leader.',
      });
    }

    const seenEmails = new Set<string>();
    data.members.forEach((member, index) => {
      const normalized = member.email.trim().toLowerCase();
      if (seenEmails.has(normalized)) {
        ctx.addIssue({
          code: 'custom',
          path: ['members', index, 'email'],
          message: 'Each team member must have a unique email address.',
        });
      } else {
        seenEmails.add(normalized);
      }
    });
  });

export const subscribeSchema = z.object({
  email: normalizedEmailSchema,
  fullName: z
    .string()
    .trim()
    .max(100, 'Full name must be 100 characters or fewer.')
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export type MemberInput = z.infer<typeof memberSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
export type SubscribeInput = z.infer<typeof subscribeSchema>;

/**
 * Converts Zod v4 validation issues into a flat Record<fieldPath, message>
 * keyed by dot-joined issue path (e.g. "teamName", "members.1.email").
 */
export function formatZodFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join('.') : '_form';
    if (!(key in fieldErrors)) {
      fieldErrors[key] = issue.message;
    }
  }

  return fieldErrors;
}
