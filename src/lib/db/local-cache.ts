/**
 * Browser keys that hold one person's data (profile including resume text,
 * swipes, applications). Kept apart from mock-seed so sign-out can clear them
 * without pulling the whole local store into the sign-in bundle.
 */
export const LOCAL_USER_DATA_KEYS = {
  PROFILE: 'remotematch_profile',
  SWIPES: 'remotematch_swipes',
  APPLICATIONS: 'remotematch_applications',
} as const;

export function clearLocalUserData(storage?: Pick<Storage, 'removeItem'>): void {
  try {
    const target = storage ?? window.localStorage;
    Object.values(LOCAL_USER_DATA_KEYS).forEach((key) => target.removeItem(key));
  } catch {
    // Storage blocked or unavailable: there is nothing readable to clear.
  }
}
