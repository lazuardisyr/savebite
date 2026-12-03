import type { SyntheticEvent } from 'react';

/**
 * Hybrid food imagery: an optional donor-supplied URL wins; otherwise the
 * package category resolves to a sharp local editorial SVG. The fallback
 * always lands on a category asset, never an empty frame.
 */
const CATEGORY_IMAGES: Record<string, string> = {
  bakery: '/images/food/bakery.svg',
  pastry: '/images/food/bakery.svg',
  'cooked meals': '/images/food/meals.svg',
  meals: '/images/food/meals.svg',
  dairy: '/images/food/produce.svg',
  produce: '/images/food/produce.svg',
  beverages: '/images/food/beverages.svg',
  beverage: '/images/food/beverages.svg',
};

export const FOOD_IMAGE_FALLBACK = '/images/food/meals.svg';

export function categoryImageFor(category: string): string {
  return CATEGORY_IMAGES[category.trim().toLowerCase()] ?? FOOD_IMAGE_FALLBACK;
}

export function foodImageFor(category: string, imageUrl?: string | null): string {
  const supplied = imageUrl?.trim();
  return supplied ? supplied : categoryImageFor(category);
}

export function onFoodImageError(
  event: SyntheticEvent<HTMLImageElement>,
  category = ''
): void {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied === 'true') {
    image.onerror = null;
    return;
  }
  image.dataset.fallbackApplied = 'true';
  const fallback = categoryImageFor(category);
  image.src = image.src.endsWith(fallback) ? FOOD_IMAGE_FALLBACK : fallback;
}
