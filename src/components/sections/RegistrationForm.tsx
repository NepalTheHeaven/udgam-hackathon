'use client';

import { useCallback, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { clsx } from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Crown,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getRegistrationTrackOptions,
  hackathonConfig,
} from '@/config/hackathonConfig';

interface MemberDraft {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  isLeader: boolean;
}

interface RegistrationReceipt {
  registrationId: string;
  teamName: string;
  collegeName: string;
  trackPreference: string;
  members: Array<{
    fullName: string;
    email: string;
    phone: string;
    isLeader: boolean;
  }>;
}

interface RegisterApiSuccess {
  ok: true;
  registrationId: string;
  teamName: string;
}

interface RegisterApiError {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string>;
}

type FieldErrors = Record<string, string>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_CHARS = /^\+?[0-9\s-]+$/;
const EASE_OUT_CURVE: [number, number, number, number] = [0.23, 1, 0.32, 1];

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function createEmptyMember(uid: string, isLeader: boolean): MemberDraft {
  return {
    uid,
    fullName: '',
    email: '',
    phone: '',
    isLeader,
  };
}

function normalizeServerFieldKey(rawKey: string): string {
  return rawKey.replace(/\[(\d+)\]/g, '.$1');
}

function validateAllFields(
  teamName: string,
  collegeName: string,
  trackPreference: string,
  members: MemberDraft[],
): FieldErrors {
  const errors: FieldErrors = {};

  const trimmedTeam = teamName.trim();
  if (trimmedTeam.length < 2) {
    errors.teamName = 'Enter a team name of at least 2 characters.';
  } else if (trimmedTeam.length > 80) {
    errors.teamName = 'Team name must be 80 characters or fewer.';
  }

  const trimmedCollege = collegeName.trim();
  if (trimmedCollege.length < 2) {
    errors.collegeName = 'Enter your college or institution name.';
  } else if (trimmedCollege.length > 140) {
    errors.collegeName = 'College name must be 140 characters or fewer.';
  }

  if (!trackPreference.trim()) {
    errors.trackPreference =
      'Select a track preference (or "Decide Later / TBA").';
  }

  const seenEmails = new Map<string, number>();

  members.forEach((member, index) => {
    const nameKey = `members.${index}.fullName`;
    const emailKey = `members.${index}.email`;
    const phoneKey = `members.${index}.phone`;

    const trimmedName = member.fullName.trim();
    if (trimmedName.length < 2) {
      errors[nameKey] = `Enter Member ${index + 1}'s full name.`;
    } else if (trimmedName.length > 100) {
      errors[nameKey] = 'Full name must be 100 characters or fewer.';
    }

    const normalizedEmail = member.email.trim().toLowerCase();
    if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
      errors[emailKey] =
        'Enter a valid email address (example: name@college.edu.np).';
    } else {
      const firstIndex = seenEmails.get(normalizedEmail);
      if (firstIndex !== undefined) {
        errors[emailKey] =
          `Duplicate email with Member ${firstIndex + 1}. Each member needs a unique email.`;
      } else {
        seenEmails.set(normalizedEmail, index);
      }
    }

    const trimmedPhone = member.phone.trim();
    const digitCount = trimmedPhone.replace(/[^0-9]/g, '').length;
    if (
      !trimmedPhone ||
      !PHONE_ALLOWED_CHARS.test(trimmedPhone) ||
      digitCount < 7 ||
      digitCount > 15
    ) {
      errors[phoneKey] =
        'Enter 7 to 15 digits (spaces, hyphens, and optional leading + allowed).';
    }
  });

  return errors;
}

export function RegistrationForm() {
  const { registration, event } = hackathonConfig;
  const trackOptions = useMemo(() => getRegistrationTrackOptions(), []);
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const baseId = useId();
  const nextUidRef = useRef(3);
  const formRef = useRef<HTMLFormElement>(null);

  const [teamName, setTeamName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [trackPreference, setTrackPreference] = useState(
    registration.defaultTrackOption,
  );
  const [members, setMembers] = useState<MemberDraft[]>(() => [
    createEmptyMember('member-1', true),
    createEmptyMember('member-2', false),
  ]);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<RegistrationReceipt | null>(null);

  const getFieldError = useCallback(
    (fieldKey: string): string | undefined => {
      if (!submitAttempted && !touched[fieldKey]) {
        return undefined;
      }
      return errors[fieldKey];
    },
    [errors, submitAttempted, touched],
  );

  const recomputeErrors = useCallback(
    (
      nextTeamName: string,
      nextCollegeName: string,
      nextTrack: string,
      nextMembers: MemberDraft[],
    ) => {
      const nextErrors = validateAllFields(
        nextTeamName,
        nextCollegeName,
        nextTrack,
        nextMembers,
      );
      setErrors(nextErrors);
      return nextErrors;
    },
    [],
  );

  const handleFieldBlur = (fieldKey: string, labelForAnnouncement: string) => {
    setTouched((prev) => ({ ...prev, [fieldKey]: true }));
    const nextErrors = recomputeErrors(
      teamName,
      collegeName,
      trackPreference,
      members,
    );
    if (nextErrors[fieldKey]) {
      setLiveAnnouncement(`${labelForAnnouncement}: ${nextErrors[fieldKey]}`);
    } else {
      setLiveAnnouncement('');
    }
  };

  const handleTeamNameChange = (value: string) => {
    setTeamName(value);
    setServerError(null);
    if (touched.teamName || submitAttempted) {
      recomputeErrors(value, collegeName, trackPreference, members);
    }
  };

  const handleCollegeNameChange = (value: string) => {
    setCollegeName(value);
    setServerError(null);
    if (touched.collegeName || submitAttempted) {
      recomputeErrors(teamName, value, trackPreference, members);
    }
  };

  const handleTrackChange = (value: string) => {
    setTrackPreference(value);
    setServerError(null);
    if (touched.trackPreference || submitAttempted) {
      recomputeErrors(teamName, collegeName, value, members);
    }
  };

  const handleMemberChange = (
    index: number,
    field: 'fullName' | 'email' | 'phone',
    value: string,
  ) => {
    const nextMembers = members.map((member, idx) =>
      idx === index ? { ...member, [field]: value } : member,
    );
    setMembers(nextMembers);
    setServerError(null);

    const key = `members.${index}.${field}`;
    if (touched[key] || submitAttempted || field === 'email') {
      const hasAnyTouchedEmail = nextMembers.some(
        (_, i) => touched[`members.${i}.email`] || submitAttempted,
      );
      if (
        touched[key] ||
        submitAttempted ||
        (field === 'email' && hasAnyTouchedEmail)
      ) {
        recomputeErrors(teamName, collegeName, trackPreference, nextMembers);
      }
    }
  };

  const handleAddMember = () => {
    if (members.length >= registration.maxTeamSize) return;
    const uid = `member-${nextUidRef.current++}`;
    const nextMembers = [...members, createEmptyMember(uid, false)];
    setMembers(nextMembers);
    setLiveAnnouncement(`Added Member ${nextMembers.length} to squad.`);
  };

  const handleRemoveMember = (index: number) => {
    if (index === 0 || members.length <= registration.minTeamSize) return;
    const nextMembers = members.filter((_, idx) => idx !== index);
    setMembers(nextMembers);
    setTouched({});
    if (submitAttempted) {
      recomputeErrors(teamName, collegeName, trackPreference, nextMembers);
    } else {
      setErrors({});
    }
    setLiveAnnouncement(`Removed Member ${index + 1} from squad.`);
  };

  const focusFieldByKey = (fieldKey: string) => {
    const formEl = formRef.current;
    if (!formEl) return;
    const target = formEl.querySelector<HTMLElement>(
      `[data-field-key="${fieldKey}"]`,
    );
    target?.focus();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!registration.isOpen || isSubmitting) return;

    setSubmitAttempted(true);
    setServerError(null);

    const nextErrors = validateAllFields(
      teamName,
      collegeName,
      trackPreference,
      members,
    );
    setErrors(nextErrors);

    const errorKeys = Object.keys(nextErrors);
    if (errorKeys.length > 0) {
      const firstKey = errorKeys[0];
      setLiveAnnouncement(
        `Registration form has ${errorKeys.length} validation error${
          errorKeys.length > 1 ? 's' : ''
        }. ${nextErrors[firstKey]}`,
      );
      focusFieldByKey(firstKey);
      toast.error('Please fix the highlighted registration fields.');
      return;
    }

    setIsSubmitting(true);
    setLiveAnnouncement('Submitting team registration.');

    const payload = {
      teamName: teamName.trim(),
      collegeName: collegeName.trim(),
      trackPreference,
      members: members.map((m) => ({
        fullName: m.fullName.trim(),
        email: m.email.trim(),
        phone: m.phone.trim(),
        isLeader: m.isLeader,
      })),
    };

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as
        | RegisterApiSuccess
        | RegisterApiError;

      if (!response.ok || !data.ok) {
        const errorData = data as RegisterApiError;
        const mappedFieldErrors: FieldErrors = {};

        if (errorData.fieldErrors) {
          for (const [rawKey, message] of Object.entries(
            errorData.fieldErrors,
          )) {
            mappedFieldErrors[normalizeServerFieldKey(rawKey)] = message;
          }
          setErrors((prev) => ({ ...prev, ...mappedFieldErrors }));
        }

        const errorMessage =
          errorData.error ||
          'Unable to complete registration. Please check your details and try again.';
        setServerError(errorMessage);
        setLiveAnnouncement(errorMessage);
        toast.error(errorMessage);

        const mappedKeys = Object.keys(mappedFieldErrors);
        if (mappedKeys.length > 0) {
          focusFieldByKey(mappedKeys[0]);
        }
        return;
      }

      const confirmedReceipt: RegistrationReceipt = {
        registrationId: data.registrationId,
        teamName: data.teamName || payload.teamName,
        collegeName: payload.collegeName,
        trackPreference: payload.trackPreference,
        members: payload.members,
      };
      setReceipt(confirmedReceipt);
      setLiveAnnouncement(
        `Team ${confirmedReceipt.teamName} registered successfully.`,
      );
      toast.success(
        `Team "${confirmedReceipt.teamName}" registered for ${event.shortName}.`,
      );
    } catch {
      const networkMsg =
        'Network error while submitting registration. Please check your connection and try again.';
      setServerError(networkMsg);
      setLiveAnnouncement(networkMsg);
      toast.error(networkMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForAnotherTeam = () => {
    setReceipt(null);
    setTeamName('');
    setCollegeName('');
    setTrackPreference(registration.defaultTrackOption);
    nextUidRef.current = 3;
    setMembers([
      createEmptyMember('member-1', true),
      createEmptyMember('member-2', false),
    ]);
    setErrors({});
    setTouched({});
    setSubmitAttempted(false);
    setServerError(null);
    setLiveAnnouncement('');
  };

  const inputBaseClass =
    'w-full min-h-12 rounded-none border bg-[var(--color-paper)] px-4 py-3 text-base text-[var(--color-ink)] placeholder:text-[var(--color-muted)] transition-[border-color,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-[var(--color-focus)] focus-visible:outline-offset-2';

  const teamNameError = getFieldError('teamName');
  const collegeNameError = getFieldError('collegeName');
  const trackError = getFieldError('trackPreference');

  const deskSteps = [
    {
      num: '01',
      title: 'Squad details',
      detail: 'Team name, college or campus, and initial track preference.',
    },
    {
      num: '02',
      title: `Roster (${registration.minTeamSize} to ${registration.maxTeamSize} builders)`,
      detail:
        'Member 1 serves as Team Leader; each member needs a unique email.',
    },
    {
      num: '03',
      title: 'Review and receipt',
      detail: 'Instant confirmation ID issued upon valid submission.',
    },
  ];

  return (
    <section
      id="register"
      aria-labelledby="register-heading"
      className="py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 4 cols: Editorial registration brief */}
          <div className="min-w-0 border-t-4 border-[var(--color-ink)] pt-6 lg:sticky lg:top-24 lg:col-span-4">
            <h2
              id="register-heading"
              className="font-display min-w-0 break-words text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.02] text-[var(--color-ink)] text-balance"
            >
              Register Your Squad
            </h2>

            <p className="mt-4 max-w-[55ch] text-base leading-relaxed text-[var(--color-ink-2)]">
              {registration.participantNote}
            </p>

            <ol className="mt-8 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
              {deskSteps.map((step) => (
                <li key={step.num} className="py-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-xl tabular-nums text-[var(--color-muted)]">
                      {step.num}
                    </span>
                    <span className="text-sm font-semibold text-[var(--color-ink)]">
                      {step.title}
                    </span>
                  </div>
                  <p className="mt-1 pl-8 text-sm leading-relaxed text-[var(--color-ink-2)]">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>

            <p className="mt-6 text-sm leading-relaxed text-[var(--color-muted)]">
              Roster edits before shortlisting:{' '}
              <a
                href={`mailto:${event.email}`}
                className="font-medium text-[var(--color-ink)] underline decoration-[var(--color-rule)] underline-offset-4 transition-colors duration-150 hover:decoration-[var(--color-accent-text)]"
              >
                {event.email}
              </a>
            </p>
          </div>

          {/* Right 8 cols: Structured registration desk */}
          <div className="min-w-0 border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-6 sm:p-8 lg:col-span-8 lg:p-10">
            {receipt ? (
              <div
                className="border-t-4 border-[var(--color-ink)] bg-[var(--color-paper)] p-6 sm:p-8"
                role="region"
                aria-labelledby="receipt-heading"
              >
                <div className="flex flex-col gap-4 border-b border-[var(--color-rule)] pb-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-1 h-6 w-6 shrink-0 text-[var(--color-accent-text)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--color-accent-text)]">
                        Registration confirmed
                      </p>
                      <h3
                        id="receipt-heading"
                        className="font-display mt-1 min-w-0 break-words text-3xl leading-[1.04] text-[var(--color-ink)]"
                      >
                        {receipt.teamName}
                      </h3>
                    </div>
                  </div>

                  <div className="border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 py-2.5">
                    <span className="block text-xs font-medium text-[var(--color-muted)]">
                      Registration ID
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-[var(--color-ink)]">
                      {receipt.registrationId}
                    </span>
                  </div>
                </div>

                <dl className="grid grid-cols-1 divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)] sm:grid-cols-2 sm:divide-y-0">
                  <div className="py-4 sm:border-r sm:border-[var(--color-rule)] sm:pr-6">
                    <dt className="text-xs font-medium text-[var(--color-muted)]">
                      College or institution
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[var(--color-ink)]">
                      {receipt.collegeName}
                    </dd>
                  </div>

                  <div className="py-4 sm:pl-6">
                    <dt className="text-xs font-medium text-[var(--color-muted)]">
                      Track preference
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[var(--color-accent-text)]">
                      {receipt.trackPreference}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-[var(--color-ink)]">
                    Squad roster ({receipt.members.length} members)
                  </h4>
                  <ul className="mt-3 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
                    {receipt.members.map((member) => (
                      <li
                        key={member.email}
                        className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--color-ink)]">
                              {member.fullName}
                            </span>
                            {member.isLeader ? (
                              <span className="inline-flex items-center gap-1 border border-[var(--color-rule)] px-2 py-0.5 text-xs font-semibold text-[var(--color-accent-text)]">
                                <Crown
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                <span>Leader</span>
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--color-ink-2)]">
                            {member.email}
                          </p>
                        </div>

                        <span className="text-xs font-medium tabular-nums text-[var(--color-muted)]">
                          {member.phone}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs leading-relaxed text-[var(--color-muted)]">
                    Save your Registration ID for verification at check-in.
                  </p>

                  <button
                    type="button"
                    onClick={handleResetForAnotherTeam}
                    className="btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-none border border-[var(--color-ink-2)] px-4 text-sm font-semibold text-[var(--color-ink)] transition-[background-color,border-color,color,transform] duration-150 hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)]"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Register another team</span>
                  </button>
                </div>
              </div>
            ) : (
              <form
                ref={formRef}
                method="POST"
                noValidate
                aria-labelledby="register-heading"
                onSubmit={handleSubmit}
                className="space-y-10"
              >
                {serverError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 border border-[var(--color-accent)] bg-[var(--color-paper)] p-4 text-sm text-[var(--color-ink)]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent-text)]"
                      aria-hidden="true"
                    />
                    <span>{serverError}</span>
                  </div>
                ) : null}

                {/* Part 01: Squad Details */}
                <div className="space-y-5">
                  <div className="flex items-baseline gap-3 border-b border-[var(--color-rule)] pb-3">
                    <span className="font-display text-2xl tabular-nums text-[var(--color-muted)]">
                      01
                    </span>
                    <h3 className="font-display text-2xl leading-[1.06] text-[var(--color-ink)]">
                      Squad Details
                    </h3>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`${baseId}-team-name`}
                        className="text-sm font-semibold text-[var(--color-ink)]"
                      >
                        Team name *
                      </label>
                      <input
                        id={`${baseId}-team-name`}
                        name="teamName"
                        type="text"
                        required
                        minLength={2}
                        maxLength={80}
                        autoComplete="off"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="Chitwan Builders"
                        data-field-key="teamName"
                        value={teamName}
                        onChange={(e) => handleTeamNameChange(e.target.value)}
                        onBlur={() => handleFieldBlur('teamName', 'Team Name')}
                        aria-invalid={teamNameError ? 'true' : 'false'}
                        aria-describedby={
                          teamNameError ? `${baseId}-team-name-error` : undefined
                        }
                        className={clsx(
                          inputBaseClass,
                          teamNameError
                            ? 'border-[var(--color-accent-text)]'
                            : 'border-[var(--color-muted)] hover:border-[var(--color-ink-2)]',
                        )}
                      />
                      {teamNameError ? (
                        <p
                          id={`${baseId}-team-name-error`}
                          className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-accent-text)]"
                        >
                          <AlertCircle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{teamNameError}</span>
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`${baseId}-college-name`}
                        className="text-sm font-semibold text-[var(--color-ink)]"
                      >
                        College or institution *
                      </label>
                      <input
                        id={`${baseId}-college-name`}
                        name="collegeName"
                        type="text"
                        required
                        minLength={2}
                        maxLength={140}
                        autoComplete="organization"
                        enterKeyHint="next"
                        placeholder="Birendra Multiple Campus"
                        data-field-key="collegeName"
                        value={collegeName}
                        onChange={(e) => handleCollegeNameChange(e.target.value)}
                        onBlur={() =>
                          handleFieldBlur('collegeName', 'College / Institution')
                        }
                        aria-invalid={collegeNameError ? 'true' : 'false'}
                        aria-describedby={
                          collegeNameError
                            ? `${baseId}-college-name-error`
                            : undefined
                        }
                        className={clsx(
                          inputBaseClass,
                          collegeNameError
                            ? 'border-[var(--color-accent-text)]'
                            : 'border-[var(--color-muted)] hover:border-[var(--color-ink-2)]',
                        )}
                      />
                      {collegeNameError ? (
                        <p
                          id={`${baseId}-college-name-error`}
                          className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-accent-text)]"
                        >
                          <AlertCircle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{collegeNameError}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`${baseId}-track-preference`}
                      className="text-sm font-semibold text-[var(--color-ink)]"
                    >
                      Track preference
                    </label>
                    <span
                      id={`${baseId}-track-hint`}
                      className="text-xs text-[var(--color-muted)]"
                    >
                      Tracks are TBA. Keep &ldquo;{registration.defaultTrackOption}&rdquo; to decide after reveal.
                    </span>
                    <select
                      id={`${baseId}-track-preference`}
                      name="trackPreference"
                      data-field-key="trackPreference"
                      value={trackPreference}
                      onChange={(e) => handleTrackChange(e.target.value)}
                      onBlur={() =>
                        handleFieldBlur('trackPreference', 'Track Preference')
                      }
                      aria-invalid={trackError ? 'true' : 'false'}
                      aria-describedby={
                        trackError
                          ? `${baseId}-track-hint ${baseId}-track-error`
                          : `${baseId}-track-hint`
                      }
                      className={clsx(
                        inputBaseClass,
                        'cursor-pointer',
                        trackError
                          ? 'border-[var(--color-accent-text)]'
                          : 'border-[var(--color-muted)] hover:border-[var(--color-ink-2)]',
                      )}
                    >
                      {trackOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {trackError ? (
                      <p
                        id={`${baseId}-track-error`}
                        className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-accent-text)]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{trackError}</span>
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Part 02: Team Roster */}
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-rule)] pb-3">
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-2xl tabular-nums text-[var(--color-muted)]">
                        02
                      </span>
                      <h3 className="font-display text-2xl leading-[1.06] text-[var(--color-ink)]">
                        Team Roster ({members.length}/{registration.maxTeamSize})
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddMember}
                      disabled={members.length >= registration.maxTeamSize}
                      className="btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-none border border-[var(--color-ink-2)] px-4 text-sm font-semibold text-[var(--color-ink)] transition-[background-color,border-color,color,transform] duration-150 hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Add member</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    <AnimatePresence initial={false}>
                      {members.map((member, index) => {
                        const nameKey = `members.${index}.fullName`;
                        const emailKey = `members.${index}.email`;
                        const phoneKey = `members.${index}.phone`;
                        const nameErr = getFieldError(nameKey);
                        const emailErr = getFieldError(emailKey);
                        const phoneErr = getFieldError(phoneKey);
                        const isLastMember = index === members.length - 1;
                        const sectionPrefix = `section-member-${index + 1}`;

                        return (
                          <motion.fieldset
                            key={member.uid}
                            initial={
                              reduceMotion
                                ? { opacity: 1 }
                                : { transform: 'translateY(8px)' }
                            }
                            animate={{ transform: 'translateY(0px)' }}
                            exit={
                              reduceMotion
                                ? { opacity: 0 }
                                : { opacity: 0, transform: 'translateY(-6px)' }
                            }
                            transition={{
                              duration: 0.2,
                              ease: EASE_OUT_CURVE,
                            }}
                            className="border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 sm:p-6"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-3.5">
                              <legend className="flex items-center gap-2.5 text-sm font-semibold text-[var(--color-ink)]">
                                <span className="tabular-nums text-[var(--color-muted)]">
                                  0{index + 1}
                                </span>
                                <span>
                                  {member.isLeader
                                    ? 'Team Leader'
                                    : `Member ${index + 1}`}
                                </span>
                                {member.isLeader ? (
                                  <span className="inline-flex items-center gap-1 border border-[var(--color-rule)] px-2 py-0.5 text-xs font-semibold text-[var(--color-accent-text)]">
                                    <Crown
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>Required</span>
                                  </span>
                                ) : null}
                              </legend>

                              {!member.isLeader &&
                              members.length > registration.minTeamSize ? (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMember(index)}
                                  aria-label={`Remove Member ${index + 1}`}
                                  className="btn-press inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-none border border-[var(--color-rule)] px-3.5 text-xs font-semibold text-[var(--color-ink-2)] transition-[border-color,color,transform] duration-150 hover:border-[var(--color-accent-text)] hover:text-[var(--color-accent-text)]"
                                >
                                  <Trash2
                                    className="h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>Remove</span>
                                </button>
                              ) : null}
                            </div>

                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                              <div className="flex flex-col gap-1.5">
                                <label
                                  htmlFor={`${baseId}-m-${index}-name`}
                                  className="text-xs font-semibold text-[var(--color-ink-2)]"
                                >
                                  Full name *
                                </label>
                                <input
                                  id={`${baseId}-m-${index}-name`}
                                  name={`members[${index}].fullName`}
                                  type="text"
                                  required
                                  maxLength={100}
                                  autoComplete={
                                    index === 0
                                      ? 'name'
                                      : `${sectionPrefix} name`
                                  }
                                  enterKeyHint="next"
                                  placeholder="Full name"
                                  data-field-key={nameKey}
                                  value={member.fullName}
                                  onChange={(e) =>
                                    handleMemberChange(
                                      index,
                                      'fullName',
                                      e.target.value,
                                    )
                                  }
                                  onBlur={() =>
                                    handleFieldBlur(
                                      nameKey,
                                      `Member ${index + 1} Full Name`,
                                    )
                                  }
                                  aria-invalid={nameErr ? 'true' : 'false'}
                                  aria-describedby={
                                    nameErr
                                      ? `${baseId}-m-${index}-name-err`
                                      : undefined
                                  }
                                  className={clsx(
                                    inputBaseClass,
                                    nameErr
                                      ? 'border-[var(--color-accent-text)]'
                                      : 'border-[var(--color-muted)] hover:border-[var(--color-ink-2)]',
                                  )}
                                />
                                {nameErr ? (
                                  <p
                                    id={`${baseId}-m-${index}-name-err`}
                                    className="flex items-start gap-1 text-xs font-medium text-[var(--color-accent-text)]"
                                  >
                                    <AlertCircle
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>{nameErr}</span>
                                  </p>
                                ) : null}
                              </div>

                              <div className="flex flex-col gap-1.5">
                                <label
                                  htmlFor={`${baseId}-m-${index}-email`}
                                  className="text-xs font-semibold text-[var(--color-ink-2)]"
                                >
                                  Email *
                                </label>
                                <input
                                  id={`${baseId}-m-${index}-email`}
                                  name={`members[${index}].email`}
                                  type="email"
                                  required
                                  inputMode="email"
                                  autoComplete={
                                    index === 0
                                      ? 'email'
                                      : `${sectionPrefix} email`
                                  }
                                  spellCheck={false}
                                  autoCorrect="off"
                                  autoCapitalize="none"
                                  enterKeyHint="next"
                                  placeholder="name@example.com"
                                  data-field-key={emailKey}
                                  value={member.email}
                                  onChange={(e) =>
                                    handleMemberChange(
                                      index,
                                      'email',
                                      e.target.value,
                                    )
                                  }
                                  onBlur={() =>
                                    handleFieldBlur(
                                      emailKey,
                                      `Member ${index + 1} Email`,
                                    )
                                  }
                                  aria-invalid={emailErr ? 'true' : 'false'}
                                  aria-describedby={
                                    emailErr
                                      ? `${baseId}-m-${index}-email-err`
                                      : undefined
                                  }
                                  className={clsx(
                                    inputBaseClass,
                                    emailErr
                                      ? 'border-[var(--color-accent-text)]'
                                      : 'border-[var(--color-muted)] hover:border-[var(--color-ink-2)]',
                                  )}
                                />
                                {emailErr ? (
                                  <p
                                    id={`${baseId}-m-${index}-email-err`}
                                    className="flex items-start gap-1 text-xs font-medium text-[var(--color-accent-text)]"
                                  >
                                    <AlertCircle
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>{emailErr}</span>
                                  </p>
                                ) : null}
                              </div>

                              <div className="flex flex-col gap-1.5">
                                <label
                                  htmlFor={`${baseId}-m-${index}-phone`}
                                  className="text-xs font-semibold text-[var(--color-ink-2)]"
                                >
                                  Phone *
                                </label>
                                <input
                                  id={`${baseId}-m-${index}-phone`}
                                  name={`members[${index}].phone`}
                                  type="tel"
                                  required
                                  inputMode="tel"
                                  autoComplete={
                                    index === 0 ? 'tel' : `${sectionPrefix} tel`
                                  }
                                  enterKeyHint={isLastMember ? 'done' : 'next'}
                                  placeholder="+977 9800000000"
                                  data-field-key={phoneKey}
                                  value={member.phone}
                                  onChange={(e) =>
                                    handleMemberChange(
                                      index,
                                      'phone',
                                      e.target.value,
                                    )
                                  }
                                  onBlur={() =>
                                    handleFieldBlur(
                                      phoneKey,
                                      `Member ${index + 1} Phone`,
                                    )
                                  }
                                  aria-invalid={phoneErr ? 'true' : 'false'}
                                  aria-describedby={
                                    phoneErr
                                      ? `${baseId}-m-${index}-phone-err`
                                      : undefined
                                  }
                                  className={clsx(
                                    inputBaseClass,
                                    phoneErr
                                      ? 'border-[var(--color-accent-text)]'
                                      : 'border-[var(--color-muted)] hover:border-[var(--color-ink-2)]',
                                  )}
                                />
                                {phoneErr ? (
                                  <p
                                    id={`${baseId}-m-${index}-phone-err`}
                                    className="flex items-start gap-1 text-xs font-medium text-[var(--color-accent-text)]"
                                  >
                                    <AlertCircle
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>{phoneErr}</span>
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          </motion.fieldset>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Part 03: Review & Submit */}
                <div className="space-y-5 border-t border-[var(--color-rule)] pt-6">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-2xl tabular-nums text-[var(--color-muted)]">
                      03
                    </span>
                    <h3 className="font-display text-2xl leading-[1.06] text-[var(--color-ink)]">
                      Review and Submit
                    </h3>
                  </div>

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-[52ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
                      Submitting {members.length} builders under track{' '}
                      <span className="font-semibold text-[var(--color-ink)]">
                        {trackPreference}
                      </span>
                      .
                    </p>

                    <button
                      type="submit"
                      disabled={isSubmitting || !registration.isOpen}
                      aria-busy={isSubmitting}
                      className="btn-press inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-none bg-[var(--color-accent)] px-7 text-sm font-semibold text-[var(--color-accent-ink)] transition-[background-color,transform] duration-150 hover:bg-[var(--color-accent-deep)] disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Registering</span>
                        </>
                      ) : (
                        <span>Register team</span>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default RegistrationForm;
