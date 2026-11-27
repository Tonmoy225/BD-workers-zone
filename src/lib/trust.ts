export type ReviewLike = {
  behavior?: string;
  workingSkill?: string;
};

export type TrustInput = {
  reviews?: ReviewLike[];
  completedJobs?: number;
  followerCount?: number;
  verified?: boolean;
};

const RATING_VALUE: Record<string, number> = {
  Excellent: 5,
  Good: 4,
  Average: 3,
  Poor: 2,
};

function ratingValue(value?: string): number | null {
  if (!value) return null;
  return RATING_VALUE[value] ?? null;
}

/** Average of behaviour + working-skill ratings on a 5-point scale. */
export function averageRating(reviews: ReviewLike[] = []): number {
  const values = reviews.flatMap((r) => {
    const a = ratingValue(r.behavior);
    const b = ratingValue(r.workingSkill);
    return [a, b].filter((v): v is number => v !== null);
  });
  if (values.length === 0) return 0;
  return Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * 10) / 10;
}

/**
 * Trust score (0-100) — visible on worker cards and profiles.
 * Ratings, completed jobs, followers and verification all contribute.
 */
export function trustScore(worker: TrustInput): number {
  const rating = averageRating(worker.reviews ?? []);
  const raw =
    50 +
    rating * 6 +
    (worker.completedJobs ?? 0) * 2 +
    Math.min(worker.followerCount ?? 0, 20) +
    (worker.verified ? 3 : 0);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function trustLabel(score: number): string {
  if (score >= 90) return "Top Rated";
  if (score >= 75) return "Trusted";
  if (score >= 60) return "Reliable";
  return "New";
}
