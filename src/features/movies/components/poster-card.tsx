import { PLACEHOLDER_IMAGE } from '@/constants';
import React from 'react';
import { Bookmark, CheckCircle, Clapperboard, CircleSlash, Eye, Star, Tv, X } from 'lucide-react';
import { getTMDBImageUrl, getTMDBImageSrcSet } from '@/shared/utils/tmdb';
import { Chip, ChipTone } from '@/shared/components/ui';
import { classNames } from '@/shared/utils/class-names';
import { MOVIE_STATUS_LABEL } from '@/constants/movie-status';
import { MovieStatus } from '@/types';

export const POSTER_SIZES_SIX_COL =
  '(min-width: 1024px) 15vw, (min-width: 768px) 23vw, (min-width: 640px) 30vw, 45vw';
export const POSTER_SIZES_FIVE_COL =
  '(min-width: 1024px) 19vw, (min-width: 768px) 23vw, (min-width: 640px) 30vw, 45vw';

const STATUS_CHIP_TONE: Record<MovieStatus, ChipTone> = {
  history: 'success',
  watchlist: 'gold',
  dropped: 'neutral',
};

interface PosterCardProps {
  title: string;
  posterPath: string | null;
  source?: 'tmdb' | 'manual';
  mediaType?: 'movie' | 'tv';
  rating?: number;
  meta?: string;
  /** TV progress: thanh 2px dưới cùng poster. */
  progress?: { current: number; total: number } | null;
  status?: MovieStatus | null;
  badge?: string | null;
  credit?: string;
  seasonLabel?: string | null;
  review?: boolean;
  onRemove?: () => void;
  actions?: React.ReactNode;
  selectable?: boolean;
  selected?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  sizes?: string;
  className?: string;
}

function PosterCard({
  title,
  posterPath,
  source = 'tmdb',
  mediaType,
  rating,
  meta,
  progress,
  status,
  badge,
  credit,
  seasonLabel,
  review,
  onRemove,
  actions,
  selectable = false,
  selected = false,
  onClick,
  ariaLabel,
  sizes,
  className,
}: PosterCardProps) {
  const imageUrl =
    posterPath && source === 'manual' ? posterPath : getTMDBImageUrl(posterPath, 'w500');
  const imageSrcSet = source === 'tmdb' ? getTMDBImageSrcSet(posterPath) : undefined;
  const sizesAttr = sizes ?? POSTER_SIZES_SIX_COL;
  const progressPercent =
    progress && progress.total > 0
      ? Math.min(100, Math.round((progress.current / progress.total) * 100))
      : null;
  const showRating = typeof rating === 'number' && rating > 0;
  const statusChip = status
    ? {
        label: MOVIE_STATUS_LABEL[status],
        tone: STATUS_CHIP_TONE[status],
        icon:
          status === 'dropped' ? (
            <CircleSlash size={9} strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Bookmark size={9} strokeWidth={1.5} className="fill-current" aria-hidden="true" />
          ),
      }
    : null;
  const kindLabel = mediaType === 'tv' ? 'Series' : 'Movie';

  return (
    <article
      className={classNames(
        'group relative block aspect-2/3 rounded-poster overflow-hidden',
        'bg-surface border border-border',
        selected
          ? 'ring-1 ring-primary'
          : 'ring-inset has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-primary',
        selectable || onClick ? 'cursor-pointer' : '',
        className ?? '',
      )}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-label={
            ariaLabel ??
            (mediaType === 'tv'
              ? `Xem chi tiết series “${title}”`
              : `Xem chi tiết movie “${title}”`)
          }
          className="absolute inset-0 w-full h-full cursor-pointer p-0 text-left"
        >
          <img
            src={imageUrl}
            alt=""
            aria-hidden="true"
            width={500}
            height={750}
            srcSet={imageSrcSet}
            sizes={imageSrcSet ? sizesAttr : undefined}
            loading="lazy"
            onError={(event) => {
              const image = event.currentTarget;
              image.removeAttribute('srcset');
              if (image.getAttribute('src') !== PLACEHOLDER_IMAGE) image.src = PLACEHOLDER_IMAGE;
            }}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
          />
        </button>
      ) : (
        <img
          src={imageUrl}
          alt={title}
          width={500}
          height={750}
          srcSet={imageSrcSet}
          sizes={imageSrcSet ? sizesAttr : undefined}
          loading="lazy"
          onError={(event) => {
            const image = event.currentTarget;
            image.removeAttribute('srcset');
            if (image.getAttribute('src') !== PLACEHOLDER_IMAGE) image.src = PLACEHOLDER_IMAGE;
          }}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Scrim chức năng: nền tối để chữ đọc được trên ảnh */}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none"
      />

      <div className="absolute top-2 left-2 flex flex-col items-start gap-1.5 z-10 pointer-events-none">
        {statusChip && (
          <Chip tone={statusChip.tone} icon={statusChip.icon}>
            {statusChip.label}
          </Chip>
        )}
        {mediaType && (
          <Chip
            icon={
              mediaType === 'tv' ? (
                <Tv size={9} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Clapperboard size={9} strokeWidth={1.5} aria-hidden="true" />
              )
            }
          >
            {kindLabel}
          </Chip>
        )}
        {badge && <Chip tone="muted">{badge}</Chip>}
        {seasonLabel && <Chip>{seasonLabel}</Chip>}
        {showRating && (
          <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-poster bg-black/60 border border-white/10 text-micro-caps text-primary tabular-nums">
            <Star size={9} strokeWidth={1.5} className="fill-primary" aria-hidden="true" />
            {rating!.toFixed(1)}
          </span>
        )}
        {review && <Chip icon={<Eye size={9} strokeWidth={1.5} aria-hidden="true" />}>Review</Chip>}
      </div>

      {(onRemove || actions) && (
        <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-150">
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Bỏ gợi ý “${title}”`}
              title="Không quan tâm"
              className="min-w-8 min-h-8 flex items-center justify-center bg-black/60 hover:bg-danger text-white hover:text-on-danger rounded-poster border border-white/10 transition-colors cursor-pointer"
            >
              <X size={13} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
          {actions}
        </div>
      )}

      {selectable && selected && (
        <div className="absolute inset-0 z-10 bg-primary/25 border border-primary flex items-center justify-center pointer-events-none">
          <CheckCircle className="text-white" size={40} strokeWidth={1.5} aria-hidden="true" />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-2.5 pointer-events-none">
        <h3 className="text-body-sm font-bold text-white line-clamp-2" title={title}>
          {title}
        </h3>
        {meta && (
          <p className="mt-0.5 text-micro-caps normal-case text-white/55 truncate">{meta}</p>
        )}
        {credit && (
          <p className="mt-1 pt-1 border-t border-white/15 text-micro-caps normal-case text-primary truncate">
            {credit}
          </p>
        )}
      </div>

      {progressPercent !== null && (
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-black/40">
          <span className="block h-full bg-primary" style={{ width: `${progressPercent}%` }} />
        </span>
      )}
    </article>
  );
}

export default PosterCard;
