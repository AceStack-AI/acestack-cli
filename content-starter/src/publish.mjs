import { normalizeLocale } from './locale.mjs';

export function choosePublishable(drafts, reviews, locale) {
    const latest = drafts.filter(row => normalizeLocale(row.locale) === normalizeLocale(locale))
        .sort((left, right) => right.revision - left.revision)[0];
    if (!latest) return { ready: false, reason: 'draft_missing' };
    return reviews.some(row => row.decision === 'approved')
        ? { ready: true, draft: latest }
        : { ready: false, reason: 'review_required' };
}
