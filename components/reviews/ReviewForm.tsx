"use client";

import { useId, useState, type FormEvent } from "react";
import { RATING_MAX, RATING_MIN, REVIEW_TEXT_MAX, type ReviewInput } from "../../services/reviews";
import styles from "./reviews.module.css";

type Props = {
  heading: string;
  submitLabel: string;
  initial?: ReviewInput;
  onSubmit: (input: ReviewInput) => Promise<void>;
  onCancel?: () => void;
};

const ratings = Array.from({ length: RATING_MAX - RATING_MIN + 1 }, (_, index) => RATING_MAX - index);

export function ReviewForm({ heading, submitLabel, initial, onSubmit, onCancel }: Props) {
  const id = useId();
  const [rating, setRating] = useState(initial ? String(initial.rating) : "");
  const [text, setText] = useState(initial?.text ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rating) return setError("Choose a rating from 1 to 10.");
    if (!text.trim()) return setError("Write a few words about the movie.");
    setBusy(true);
    setError("");
    try {
      await onSubmit({ rating: Number(rating), text: text.trim() });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save your review. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit} aria-labelledby={`${id}-heading`} noValidate>
      <h3 id={`${id}-heading`}>{heading}</h3>
      <div className={styles.field}>
        <label htmlFor={`${id}-rating`}>Rating (1–10)</label>
        <select id={`${id}-rating`} value={rating} onChange={(event) => setRating(event.target.value)} required>
          <option value="" disabled>Choose a rating</option>
          {ratings.map((value) => <option key={value} value={value}>{value} / 10</option>)}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-text`}>Your review</label>
        <textarea id={`${id}-text`} rows={4} value={text} maxLength={REVIEW_TEXT_MAX} required
          placeholder="What did you think of the movie?" onChange={(event) => setText(event.target.value)}
          aria-describedby={`${id}-count`} />
        <span id={`${id}-count`} className={styles.counter}>{text.length.toLocaleString("en-US")} / {REVIEW_TEXT_MAX.toLocaleString("en-US")}</span>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className={styles.formActions}>
        <button className="primary" type="submit" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
        {onCancel && <button className={styles.cancel} type="button" onClick={onCancel} disabled={busy}>Cancel</button>}
      </div>
    </form>
  );
}
