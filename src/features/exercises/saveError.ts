import { ExerciseError } from '@/db/exerciseRepository';
import { exerciseErrorMessages } from './messages';

/** Runs a save and turns failures into a message for the form. */
export async function saveWithMessage(save: () => Promise<unknown>): Promise<string | null> {
  try {
    await save();
    return null;
  } catch (e) {
    if (e instanceof ExerciseError) return exerciseErrorMessages[e.code];
    console.error(e);
    return "Couldn't save. Please try again.";
  }
}
