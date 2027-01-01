/** In reading order. The words are in `ui/strings.ts`. All are drafts until a clinician approves them. */
export const LESSONS = [
  "picky-or-more",
  "hidden-tricks",
  "feeling-better",
  "what-a-scope-shows",
  "ready-for-a-scope",
  "food-stuck",
  "finding-triggers",
  "before-cutting-food",
  "swallowed-steroids",
  "eating-out",
  "school",
  "scary-food",
] as const;

export type LessonId = (typeof LESSONS)[number];

export function nextLesson(read: LessonId[]): LessonId | undefined {
  return LESSONS.find((id) => !read.includes(id));
}
