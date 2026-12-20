import { useState } from 'react';
import { updateActiveWorkout } from '@/db/workoutRepository';

/** Local text state (no caret jumps), persisted on every change. */
export function WorkoutNote({ initial }: { initial: string }) {
  const [text, setText] = useState(initial);
  return (
    <textarea
      aria-label="Workout note"
      value={text}
      rows={text ? 3 : 1}
      placeholder="Add a note…"
      onChange={(e) => {
        const note = e.target.value;
        setText(note);
        void updateActiveWorkout((w) => ({ ...w, note: note || undefined }));
      }}
      className="bg-surface border-border focus:border-accent w-full resize-none rounded-xl border p-3 text-base outline-none"
    />
  );
}
