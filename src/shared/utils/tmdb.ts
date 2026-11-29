import { TMDB_IMAGE_BASE_URL, PLACEHOLDER_IMAGE } from '@/constants';
import type { TMDBMovieResult } from '@/types';

export const getMainTitleForTMDB = (movie: TMDBMovieResult): string => {
  return movie.title || movie.name || movie.original_title || movie.original_name || '';
};

export const getSubTitleForTMDB = (movie: TMDBMovieResult): string => {
  const main = getMainTitleForTMDB(movie);
  const original = movie.original_title || movie.original_name || '';
  return original && original !== main ? original : '';
};

export const getDisplayTitleForTMDB = (movie: TMDBMovieResult): string => {
  const main = getMainTitleForTMDB(movie);
  const sub = getSubTitleForTMDB(movie);
  const hasVietnamese =
    /[àáảãạâầấẩẫậăằắẳẵặèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i.test(main);

  if (sub && hasVietnamese) return `${main} (${sub})`;
  return main || sub;
};

export const getTMDBImageUrl = (path: string | null, size: string = 'w500'): string => {
  if (!path) return PLACEHOLDER_IMAGE;
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  return `${TMDB_IMAGE_BASE_URL.replace('w500', size)}${path}`;
};

// Cỡ poster TMDb phục vụ srcset — nhỏ nhất cho card thu nhỏ, lớn nhất cho card 2x DPR.
const TMDB_POSTER_SIZES = ['w185', 'w342', 'w500', 'w780'] as const;

/** Chuỗi srcset cho ảnh poster TMDb; undefined nếu ảnh không phải đường dẫn TMDb (URL ngoài/data:). */
export const getTMDBImageSrcSet = (path: string | null): string | undefined => {
  if (!path || path.startsWith('http') || path.startsWith('data:')) return undefined;
  return TMDB_POSTER_SIZES.map((size) => `${getTMDBImageUrl(path, size)} ${size.slice(1)}w`).join(
    ', ',
  );
};
