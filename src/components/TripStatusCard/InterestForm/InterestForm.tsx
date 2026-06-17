import { useReducer, useState } from 'react';
import { registerInterest } from '../../../api/tripApi';
import styles from './InterestForm.module.css';

interface InterestFormProps {
  tripId: string;
  onSuccess: () => void;
}

type FormState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  | { phase: 'success' }
  | { phase: 'failure'; error: string };

type FormAction =
  | { type: 'submit' }
  | { type: 'resolved' }
  | { type: 'rejected'; error: string }
  | { type: 'reset' };

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'submit':
      return { phase: 'submitting' };
    case 'resolved':
      return { phase: 'success' };
    case 'rejected':
      return { phase: 'failure', error: action.error };
    case 'reset':
      return { phase: 'idle' };
    default:
      return state;
  }
}

interface FieldErrors {
  fullName?: string;
  email?: string;
}

function validate(fullName: string, email: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!email.includes('@')) {
    errors.email = 'Please enter a valid email address.';
  }
  return errors;
}

export function InterestForm({ tripId, onSuccess }: InterestFormProps) {
  const [state, dispatch] = useReducer(formReducer, { phase: 'idle' });
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  const submitting = state.phase === 'submitting';

  if (state.phase === 'success') {
    return (
      <p className={styles.success} role="status">
        You're on the list. We'll be in touch.
      </p>
    );
  }

  const handleBlur = (field: keyof FieldErrors) => () => {
    const next = validate(fullName, email);
    setErrors((prev) => ({ ...prev, [field]: next[field] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return; // no-op while a request is in flight

    const fieldErrors = validate(fullName, email);
    setErrors(fieldErrors);
    if (fieldErrors.fullName || fieldErrors.email) return;

    dispatch({ type: 'submit' });
    try {
      await registerInterest({ tripId, fullName: fullName.trim(), email: email.trim() });
      dispatch({ type: 'resolved' });
      onSuccess();
    } catch {
      dispatch({
        type: 'rejected',
        error: "We couldn't register your interest. Please try again.",
      });
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor="fullName" className={styles.label}>
          Full name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          className={styles.input}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          onBlur={handleBlur('fullName')}
          disabled={submitting}
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? 'fullName-error' : undefined}
        />
        {errors.fullName && (
          <p id="fullName-error" className={styles.fieldError}>
            {errors.fullName}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="email" className={styles.label}>
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className={styles.input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={handleBlur('email')}
          disabled={submitting}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email && (
          <p id="email-error" className={styles.fieldError}>
            {errors.email}
          </p>
        )}
      </div>

      {state.phase === 'failure' ? (
        <div className={styles.failure}>
          <p className={styles.submitError} role="alert">
            {state.error}
          </p>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => dispatch({ type: 'reset' })}
          >
            Try again
          </button>
        </div>
      ) : (
        <button type="submit" className={styles.submitButton} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Register interest'}
        </button>
      )}
    </form>
  );
}
