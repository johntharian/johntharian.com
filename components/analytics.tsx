"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/*
 * Vercel Web Analytics.
 *
 * Cookieless and identifier-free: no `document.cookie`, no `localStorage`, no
 * cross-site ID. That's why there's no consent banner anywhere on this site.
 *
 * This file exists only because `beforeSend` is a *function* prop, and
 * functions can't cross the Server -> Client boundary. The root layout is a
 * Server Component, so the filter has to live behind its own "use client"
 * module. Without a filter, `<Analytics />` could be dropped straight into
 * `app/layout.tsx` with no wrapper at all.
 *
 * `<Analytics />` renders `null` — it only injects a deferred script — so this
 * adds no markup and doesn't affect static prerendering of any route.
 */

/**
 * Runs in the browser before each event is sent. Return the event to record
 * it, a modified event to reshape it, or `null` to drop it silently.
 *
 * TODO(john): decide what never reaches the dashboard. Right now: everything
 * is recorded. That's a legitimate choice — an unfiltered number you trust
 * beats a filtered one you've forgotten the rules of.
 *
 * Worth considering, roughly in order of usefulness on a low-traffic site:
 *
 *   1. Drop your own preview visits. Every time you open a deploy preview to
 *      check something, that's a "visitor". At single-digit daily traffic this
 *      is the distortion that actually matters.
 *          new URL(event.url).hostname.endsWith(".vercel.app") -> null
 *
 *   2. Strip query strings. A page shared with ?utm_source=... on five
 *      different links becomes five rows in the dashboard instead of one.
 *      Collapsing them makes "which post is read most" answerable — at the
 *      cost of "where did they come from", which you'd lose entirely.
 *          const u = new URL(event.url);
 *          return { ...event, url: u.origin + u.pathname };
 *
 *   3. Drop specific paths outright, if you ever add something you'd rather
 *      not measure.
 *
 * The event is a union (pageview | custom event) and both members carry `url`,
 * so spreading `{ ...event, url }` keeps the variant intact.
 */
function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  return event;
}

export function SiteAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
