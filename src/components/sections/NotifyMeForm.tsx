'use client';

import { useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { AlertCircle, Bell, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  hackathonConfig,
} from '@/config/hackathonConfig';

interface SubscribeApiSuccess {
  ok: true;
  alreadySubscribed?: boolean;
  message: string;
}

interface SubscribeApiError {
  ok: false;
  error: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NotifyMeForm() {
  const { event } = hackathonConfig;
  const baseId = useId();
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [serverError, setServerError] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedState, setConfirmedState] = useState<{
    email: string;
    alreadySubscribed: boolean;
    message: string;
  } | null>(null);

  const validateEmail = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed || !EMAIL_PATTERN.test(trimmed)) {
      return 'Enter a valid email address (example: you@college.edu.np).';
    }
    return undefined;
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    setServerError(null);
    if (emailTouched || submitAttempted) {
      setEmailError(validateEmail(value));
    }
  };

  const handleEmailBlur = () => {
    setEmailTouched(true);
    const err = validateEmail(email);
    setEmailError(err);
    if (err) {
      setLiveAnnouncement(`Email: ${err}`);
    } else {
      setLiveAnnouncement('');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitAttempted(true);
    setServerError(null);

    const err = validateEmail(email);
    setEmailError(err);

    if (err) {
      setLiveAnnouncement(err);
      emailInputRef.current?.focus();
      toast.error(err);
      return;
    }

    setIsSubmitting(true);
    setLiveAnnouncement('Subscribing for UDGAM reveal alerts.');

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          trimmedName
            ? { email: trimmedEmail, fullName: trimmedName }
            : { email: trimmedEmail },
        ),
      });

      const data = (await response.json()) as
        | SubscribeApiSuccess
        | SubscribeApiError;

      if (!response.ok || !data.ok) {
        const msg =
          (data as SubscribeApiError).error ||
          'Unable to subscribe right now. Please try again.';
        setServerError(msg);
        setLiveAnnouncement(msg);
        toast.error(msg);
        return;
      }

      const already = Boolean(data.alreadySubscribed);
      const confirmationMessage =
        data.message ||
        (already
          ? 'You are already subscribed to UDGAM reveal alerts.'
          : 'You are on the list. We will email you when Theme, Tracks, and Venue are announced.');

      setConfirmedState({
        email: trimmedEmail,
        alreadySubscribed: already,
        message: confirmationMessage,
      });
      setLiveAnnouncement(confirmationMessage);
      if (already) {
        toast.info(confirmationMessage);
      } else {
        toast.success(confirmationMessage);
      }
    } catch {
      const networkMsg =
        'Network error while subscribing. Please check your connection and try again.';
      setServerError(networkMsg);
      setLiveAnnouncement(networkMsg);
      toast.error(networkMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const showEmailError = Boolean((emailTouched || submitAttempted) && emailError);

  return (
    <section
      id="notify"
      aria-labelledby="notify-heading"
    >
      <div>
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        <div>
          <h2 id="notify-heading">Get updates</h2>
          {!confirmedState && <p className="dialog-note">{event.organizer} will email you the theme, track briefs, venue and dates as they’re announced.</p>}
          <div className="min-w-0">
            {confirmedState ? (
              <div
                role="status"
                className="border border-[var(--color-paper)] bg-[var(--color-paper)] p-6 text-[var(--color-ink)]"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent-text)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold text-[var(--color-ink)]">
                      {confirmedState.alreadySubscribed
                        ? 'Already subscribed'
                        : 'Reveal alert activated'}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-2)]">
                      {confirmedState.message} ({confirmedState.email})
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-[var(--color-rule)] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedState(null);
                      setEmail('');
                      setFullName('');
                      setEmailTouched(false);
                      setSubmitAttempted(false);
                      setEmailError(undefined);
                    }}
                    className="btn-press inline-flex min-h-11 items-center whitespace-nowrap rounded-none border border-[var(--color-ink-2)] px-4 text-sm font-semibold text-[var(--color-ink)] transition-[background-color,border-color,color,transform] duration-150 hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)]"
                  >
                    Add another email
                  </button>
                </div>
              </div>
            ) : (
              <form
                method="POST"
                noValidate
                aria-labelledby="notify-heading"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {serverError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 border border-[var(--color-paper)] bg-[var(--color-paper)] p-4 text-sm text-[var(--color-ink)]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-text)]"
                      aria-hidden="true"
                    />
                    <span>{serverError}</span>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`${baseId}-full-name`}
                      className="text-sm font-semibold text-[var(--color-accent-ink)]"
                    >
                      Your name (optional)
                    </label>
                    <input
                      id={`${baseId}-full-name`}
                      name="fullName"
                      type="text"
                      maxLength={100}
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder="Aarav Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="min-h-12 w-full rounded-none border border-[var(--color-paper)] bg-[var(--color-paper)] px-4 text-base text-[var(--color-ink)] placeholder:text-[var(--color-muted)] transition-[border-color,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-[var(--color-paper)] focus-visible:outline-offset-2"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`${baseId}-email`}
                      className="text-sm font-semibold text-[var(--color-accent-ink)]"
                    >
                      Email address *
                    </label>
                    <input
                      ref={emailInputRef}
                      id={`${baseId}-email`}
                      name="email"
                      type="email"
                      required
                      inputMode="email"
                      autoComplete="email"
                      spellCheck={false}
                      autoCorrect="off"
                      autoCapitalize="none"
                      enterKeyHint="done"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => handleEmailChange(e.target.value)}
                      onBlur={handleEmailBlur}
                      aria-invalid={showEmailError ? 'true' : 'false'}
                      aria-describedby={
                        showEmailError ? `${baseId}-email-error` : undefined
                      }
                      className={clsx(
                        'min-h-12 w-full rounded-none border bg-[var(--color-paper)] px-4 text-base text-[var(--color-ink)] placeholder:text-[var(--color-muted)] transition-[border-color,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-[var(--color-paper)] focus-visible:outline-offset-2',
                        showEmailError
                          ? 'border-[var(--color-ink)]'
                          : 'border-[var(--color-paper)]',
                      )}
                    />
                    {showEmailError ? (
                      <p
                        id={`${baseId}-email-error`}
                        className="flex items-start gap-1.5 bg-[var(--color-paper)] px-3 py-2 text-xs font-medium text-[var(--color-ink)]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent-text)]"
                          aria-hidden="true"
                        />
                        <span>{emailError}</span>
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="btn-press inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-none border border-[var(--color-paper)] bg-[var(--color-paper)] px-7 text-sm font-semibold text-[var(--color-ink)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--color-paper-2)] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Saving</span>
                      </>
                    ) : (
                      <>
                        <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Notify me</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default NotifyMeForm;
