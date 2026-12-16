import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../api";
import type { ReviewSummary } from "../api";
import {
  reviewOpenCarAriaLabel,
  reviewOpenCarHref,
  reviewRelatedListingCars,
} from "../review-open-car";
import { ReviewCarsMedia, reviewCarsCaption } from "./ReviewCarsMedia";

export function FeaturedReview() {
  const [review, setReview] = useState<ReviewSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      try {
        const res = await api.fetchFeaturedReview();
        if (!cancelled) {
          setReview(res.review && res.review.status === "published" ? res.review : null);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load featured review");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || error || !review) {
    return null;
  }

  const relatedCars = reviewRelatedListingCars(review);

  return (
    <section
      className="bay-section bay-rise-delay mt-10 rounded-md border p-4 sm:p-5"
      aria-label="Featured bay review"
    >
      <p className="text-xs uppercase tracking-[0.2em] text-steel">Featured</p>
      <h2 className="mt-2 font-display text-xl text-mist">Pinned from the bay</h2>
      <p className="mt-1 text-sm text-steel">
        Brad’s pick — Watch the film, or Open car when a listing is known.
      </p>

      <div className="mt-5 border-t border-white/10 pt-5">
        <div className="car-card-media bay-rise overflow-hidden rounded-md border border-white/10 bg-bay-deep/40">
          <Link
            to={`/reviews/${review.id}`}
            className="group grid gap-4 p-3 no-underline sm:grid-cols-[minmax(0,14rem)_1fr_auto] sm:items-center sm:p-4"
          >
            <ReviewCarsMedia
              type={review.type ?? "review"}
              car={review.car}
              carB={review.carB ?? null}
              size="card"
            />
            <div className="min-w-0">
              <p className="font-display text-lg font-semibold text-mist group-hover:text-white">
                {review.title}
              </p>
              <p className="mt-1 text-sm text-steel">
                {review.type === "drag_race" ? (
                  <span className="mr-2 text-lime">Drag race</span>
                ) : null}
                {reviewCarsCaption(review.type ?? "review", review.car, review.carB ?? null)} ·{" "}
                {review.publisher.displayName}
                {" · "}
                {review.likeCount === 1 ? "1 like" : `${review.likeCount ?? 0} likes`}
              </p>
            </div>
            <span className="shrink-0 font-display text-sm text-lime sm:pl-4">Watch featured →</span>
          </Link>
          {relatedCars.length > 0 ? (
            <div
              className="flex flex-wrap gap-2 border-t border-white/8 px-3 pb-3 sm:px-4 sm:pb-4"
              aria-label="Related car actions"
            >
              {relatedCars.map((car) => (
                <Link
                  key={`featured-${car.listingId}`}
                  to={reviewOpenCarHref(car.listingId)}
                  aria-label={reviewOpenCarAriaLabel(car)}
                  className="rounded-md border border-white/15 px-3 py-1.5 font-display text-sm text-mist no-underline transition hover:border-lime/40 hover:text-lime"
                >
                  Open car
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
