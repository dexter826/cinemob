import { deleteField, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/shared/lib/firebase';
import { APP_SCHEMA_VERSION } from '@/constants/config';
import { normalizeDate } from '@/shared/utils/date-format';
import type { MemberGender, MemberProfile, Movie, ProfileMovie } from '@/types';
import { getSeasonParam } from '@/features/movies/utils/movie-utils';

export const MEMBER_PROFILE_COLLECTION = 'member_profiles';
export const MEMBER_LOOKUP_COLLECTION = 'member_lookup';

export interface PublicProfileSummary {
  uid: string;
  displayName: string;
  photoURL?: string;
  totalCount: number;
  isMovieListHidden: boolean;
}

export const BIO_MAX_LENGTH = 300;
export const GENDER_OPTIONS = ['male', 'female', 'other'] as const;

export const validateBio = (raw: string): string => raw.trim().slice(0, BIO_MAX_LENGTH);

export const validateGender = (raw: string): MemberGender | undefined =>
  (GENDER_OPTIONS as readonly string[]).includes(raw) ? (raw as MemberGender) : undefined;

export const validateDob = (raw: string): string | undefined => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return undefined;
  if (new Date(`${raw}T23:59:59`) > new Date()) return undefined;
  return raw;
};

const PROFILE_CACHE_TTL = 5 * 60 * 1000;
const profileDocCache = new Map<string, { data: MemberProfile | null; at: number }>();

const lookupDocId = (email: string): string => email.trim().toLowerCase();

const ensureMemberLookup = async (
  uid: string,
  identity: { displayName: string; photoURL: string; email: string },
): Promise<void> => {
  const emailKey = lookupDocId(identity.email);
  if (!emailKey) return;
  try {
    const ref = doc(db, MEMBER_LOOKUP_COLLECTION, emailKey);
    const snap = await getDoc(ref);
    const current = snap.data() as { displayName?: unknown; photoURL?: unknown } | undefined;
    if (
      snap.exists() &&
      current?.displayName === identity.displayName &&
      current?.photoURL === identity.photoURL
    ) {
      return;
    }
    await setDoc(ref, {
      uid,
      displayName: identity.displayName,
      photoURL: identity.photoURL,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('[member-lookup] không đồng bộ được doc tra cứu', error);
  }
};

export const lookupMemberByEmail = async (email: string): Promise<PublicProfileSummary | null> => {
  const emailKey = lookupDocId(email);
  if (!emailKey) return null;
  const snap = await getDoc(doc(db, MEMBER_LOOKUP_COLLECTION, emailKey));
  if (!snap.exists()) return null;
  const data = snap.data() as { uid?: unknown; displayName?: unknown; photoURL?: unknown };
  const uid = typeof data.uid === 'string' ? data.uid : '';
  if (!uid) return null;
  const profile = await getMemberProfile(uid).catch(() => null);
  return {
    uid,
    displayName: typeof data.displayName === 'string' ? data.displayName : '',
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
    totalCount: profile?.totalCount ?? 0,
    isMovieListHidden: profile?.isMovieListHidden ?? false,
  };
};
export const clearMemberProfileCache = (uid?: string): void => {
  if (uid) profileDocCache.delete(uid);
  else profileDocCache.clear();
};

const readMemberProfile = async (uid: string): Promise<MemberProfile | null> => {
  const ref = doc(db, MEMBER_PROFILE_COLLECTION, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const raw: unknown = snap.data();
  if (typeof raw !== 'object' || raw === null) return null;
  const data = raw as Partial<MemberProfile>;
  const movies = Array.isArray(data.movies)
    ? data.movies.filter(
        (m): m is ProfileMovie =>
          typeof m === 'object' &&
          m !== null &&
          (typeof (m as ProfileMovie).id === 'string' ||
            typeof (m as ProfileMovie).id === 'number') &&
          typeof (m as ProfileMovie).title === 'string',
      )
    : [];
  return {
    displayName: typeof data.displayName === 'string' ? data.displayName : '',
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
    bio: typeof data.bio === 'string' && data.bio.length > 0 ? data.bio : undefined,
    gender: validateGender(data.gender ?? ''),
    dob: validateDob(data.dob ?? ''),
    isMovieListHidden: data.isMovieListHidden === true,
    updatedAt: (data.updatedAt as MemberProfile['updatedAt']) ?? new Date(),
    totalCount: typeof data.totalCount === 'number' ? data.totalCount : movies.length,
    movies,
  };
};

export const getMemberProfile = async (uid: string): Promise<MemberProfile | null> => {
  const cached = profileDocCache.get(uid);
  if (cached && Date.now() - cached.at < PROFILE_CACHE_TTL) return cached.data;
  const data = await readMemberProfile(uid);
  profileDocCache.set(uid, { data, at: Date.now() });
  return data;
};

export const syncMemberProfile = async (
  uid: string,
  identity: { displayName: string; photoURL: string; email: string },
  movies: Movie[],
): Promise<boolean> => {
  const current = await readMemberProfile(uid);

  await ensureMemberLookup(uid, identity);

  const profileMovies = buildProfileMovies(movies);
  const moviesChanged =
    current?.totalCount !== profileMovies.length ||
    !sameProfileMovies(current?.movies, profileMovies);
  const identityChanged =
    current?.displayName !== identity.displayName ||
    (current?.photoURL || '') !== identity.photoURL;
  if (!moviesChanged && !identityChanged && current) return false;

  const payload: Record<string, unknown> = {
    displayName: identity.displayName,
    photoURL: identity.photoURL,
    email: deleteField(),
    isMovieListHidden: current?.isMovieListHidden ?? false,
    totalCount: profileMovies.length,
    schemaVersion: APP_SCHEMA_VERSION,
    updatedAt: serverTimestamp(),
  };
  if (current?.bio) payload.bio = current.bio;
  if (current?.gender) payload.gender = current.gender;
  if (current?.dob) payload.dob = current.dob;
  if (current?.isMovieListHidden) payload.movies = deleteField();
  else payload.movies = profileMovies;

  await setDoc(doc(db, MEMBER_PROFILE_COLLECTION, uid), payload, { merge: true });
  clearMemberProfileCache(uid);
  return true;
};

// Gắn schemaVersion cho doc cũ. Doc chưa tồn tại được bỏ qua vì syncMemberProfile sẽ tạo kèm version.
export const ensureProfileSchemaVersion = async (uid: string): Promise<void> => {
  const ref = doc(db, MEMBER_PROFILE_COLLECTION, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const data = snap.data() as { schemaVersion?: unknown };
  if (data.schemaVersion === APP_SCHEMA_VERSION) return;
  await setDoc(
    ref,
    { schemaVersion: APP_SCHEMA_VERSION, updatedAt: serverTimestamp() },
    { merge: true },
  );
  clearMemberProfileCache(uid);
};

export const setMovieListHidden = async (
  uid: string,
  hidden: boolean,
  movies: Movie[],
): Promise<void> => {
  const payload: Record<string, unknown> = {
    isMovieListHidden: hidden,
    updatedAt: serverTimestamp(),
  };
  if (hidden) payload.movies = deleteField();
  else {
    const profileMovies = buildProfileMovies(movies);
    payload.movies = profileMovies;
    payload.totalCount = profileMovies.length;
  }
  await setDoc(doc(db, MEMBER_PROFILE_COLLECTION, uid), payload, { merge: true });
  clearMemberProfileCache(uid);
};

export const saveProfileDetails = async (
  uid: string,
  details: { displayName?: string; bio?: string; gender?: MemberGender; dob?: string },
): Promise<void> => {
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (details.displayName) payload.displayName = details.displayName;
  payload.bio = details.bio ? details.bio : deleteField();
  payload.gender = details.gender ? details.gender : deleteField();
  payload.dob = details.dob ? details.dob : deleteField();
  await setDoc(doc(db, MEMBER_PROFILE_COLLECTION, uid), payload, { merge: true });
  clearMemberProfileCache(uid);
};

export const buildProfileMovies = (movies: Movie[]): ProfileMovie[] => {
  return movies
    .filter((m) => (m.status || 'history') === 'history')
    .slice(0, 500)
    .map((m) => ({
      id: m.id,
      title: m.title,
      title_vi: m.title_vi ?? '',
      poster_path: m.poster_path ?? '',
      media_type: m.media_type ?? ('movie' as const),
      release_date: m.release_date ?? '',
      rating: m.rating ?? 0,
      watched_at: m.watched_at,
      is_review: m.is_review || false,
      season: getSeasonParam(m),
      seasons: m.seasons,
    }));
};

const sameWatchedAt = (a?: ProfileMovie['watched_at'], b?: ProfileMovie['watched_at']): boolean => {
  if (!a !== !b) return false;
  if (!a) return true;
  return (normalizeDate(a)?.getTime() ?? null) === (normalizeDate(b)?.getTime() ?? null);
};

const sameProfileMovies = (a: ProfileMovie[] | undefined, b: ProfileMovie[]): boolean =>
  !!a &&
  a.length === b.length &&
  a.every(
    (m, i) =>
      m.id === b[i].id &&
      m.title === b[i].title &&
      m.title_vi === b[i].title_vi &&
      m.poster_path === b[i].poster_path &&
      m.media_type === b[i].media_type &&
      m.release_date === b[i].release_date &&
      m.rating === b[i].rating &&
      m.is_review === b[i].is_review &&
      m.season === b[i].season &&
      m.seasons === b[i].seasons &&
      sameWatchedAt(m.watched_at, b[i].watched_at),
  );
