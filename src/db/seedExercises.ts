import type { BodyPart, Equipment, Exercise, TrackingType } from '@/domain/exercise';

type Seed = [name: string, bodyPart: BodyPart, equipment: Equipment, tracking?: TrackingType];

// Stable ids ("seed:<slug>") let future versions find and update these rows.
const SEEDS: Seed[] = [
  // Chest
  ['Barbell Bench Press', 'chest', 'barbell'],
  ['Incline Barbell Bench Press', 'chest', 'barbell'],
  ['Dumbbell Bench Press', 'chest', 'dumbbell'],
  ['Incline Dumbbell Bench Press', 'chest', 'dumbbell'],
  ['Dumbbell Chest Fly', 'chest', 'dumbbell'],
  ['Cable Crossover', 'chest', 'cable'],
  ['Machine Chest Press', 'chest', 'machine'],
  ['Push-Up', 'chest', 'bodyweight', 'bodyweight'],
  ['Dip', 'chest', 'bodyweight', 'bodyweight'],
  // Back
  ['Deadlift', 'back', 'barbell'],
  ['Barbell Row', 'back', 'barbell'],
  ['One-Arm Dumbbell Row', 'back', 'dumbbell'],
  ['Pull-Up', 'back', 'bodyweight', 'bodyweight'],
  ['Chin-Up', 'back', 'bodyweight', 'bodyweight'],
  ['Lat Pulldown', 'back', 'cable'],
  ['Seated Cable Row', 'back', 'cable'],
  ['Machine T-Bar Row', 'back', 'machine'],
  ['Dumbbell Shrug', 'back', 'dumbbell'],
  // Shoulders
  ['Overhead Press', 'shoulders', 'barbell'],
  ['Seated Dumbbell Shoulder Press', 'shoulders', 'dumbbell'],
  ['Machine Shoulder Press', 'shoulders', 'machine'],
  ['Dumbbell Lateral Raise', 'shoulders', 'dumbbell'],
  ['Cable Lateral Raise', 'shoulders', 'cable'],
  ['Dumbbell Front Raise', 'shoulders', 'dumbbell'],
  ['Dumbbell Reverse Fly', 'shoulders', 'dumbbell'],
  ['Face Pull', 'shoulders', 'cable'],
  // Biceps
  ['Barbell Curl', 'biceps', 'barbell'],
  ['Dumbbell Curl', 'biceps', 'dumbbell'],
  ['Hammer Curl', 'biceps', 'dumbbell'],
  ['Cable Curl', 'biceps', 'cable'],
  ['Machine Preacher Curl', 'biceps', 'machine'],
  // Triceps
  ['Cable Triceps Pushdown', 'triceps', 'cable'],
  ['Overhead Dumbbell Triceps Extension', 'triceps', 'dumbbell'],
  ['Barbell Skull Crusher', 'triceps', 'barbell'],
  ['Close-Grip Bench Press', 'triceps', 'barbell'],
  // Legs
  ['Barbell Back Squat', 'legs', 'barbell'],
  ['Barbell Front Squat', 'legs', 'barbell'],
  ['Romanian Deadlift', 'legs', 'barbell'],
  ['Leg Press', 'legs', 'machine'],
  ['Leg Extension', 'legs', 'machine'],
  ['Lying Leg Curl', 'legs', 'machine'],
  ['Seated Leg Curl', 'legs', 'machine'],
  ['Bulgarian Split Squat', 'legs', 'dumbbell'],
  ['Dumbbell Walking Lunge', 'legs', 'dumbbell'],
  ['Goblet Squat', 'legs', 'kettlebell'],
  ['Standing Calf Raise', 'legs', 'machine'],
  ['Seated Calf Raise', 'legs', 'machine'],
  // Glutes
  ['Barbell Hip Thrust', 'glutes', 'barbell'],
  ['Glute Bridge', 'glutes', 'bodyweight', 'bodyweight'],
  ['Cable Glute Kickback', 'glutes', 'cable'],
  // Core
  ['Crunch', 'core', 'bodyweight', 'bodyweight'],
  ['Hanging Leg Raise', 'core', 'bodyweight', 'bodyweight'],
  ['Cable Crunch', 'core', 'cable'],
  ['Ab Wheel Rollout', 'core', 'other', 'bodyweight'],
  // Full body
  ['Kettlebell Swing', 'full_body', 'kettlebell'],
  ['Power Clean', 'full_body', 'barbell'],
];

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function seedExercises(now: number): Exercise[] {
  return SEEDS.map(([name, bodyPart, equipment, trackingType = 'weight_reps']) => ({
    id: `seed:${slug(name)}`,
    name,
    bodyPart,
    equipment,
    trackingType,
    isCustom: false,
    archived: false,
    createdAt: now,
  }));
}
