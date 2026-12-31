// Tiny history-API router (paths `/`, `/lekce/:id`, `/uloha/:id`, `/dril`, …) wired into
// @skripta/ui through `SkriptaProvider` (`Link`, `pathname`, `navigate`).
import { forwardRef, useSyncExternalStore } from 'react'
import type { LinkComponent, LinkProps, NavigateOptions } from '@skripta/ui'

export type Route = { page: string; id?: string }

/** `/` → home, `/lekce/hs-fold` → { page: 'lekce', id: 'hs-fold' }. */
export function parsePath(pathname: string): Route {
  const [page = '', id] = pathname.replace(/^\/+|\/+$/g, '').split('/').map(decodeURIComponent)
  return { page, id }
}

// `sk:navigate` is the event @skripta/ui listens to for query params; we use it for the pathname too.
const EVENT = 'sk:navigate'

function subscribe(cb: () => void) {
  window.addEventListener('popstate', cb)
  window.addEventListener(EVENT, cb)
  return () => {
    window.removeEventListener('popstate', cb)
    window.removeEventListener(EVENT, cb)
  }
}

/** Current `location.pathname` + hash (re-renders on navigation). */
export function useLocation(): { pathname: string; hash: string } {
  const href = useSyncExternalStore(
    subscribe,
    () => window.location.pathname + window.location.hash,
    () => '/',
  )
  const i = href.indexOf('#')
  return i < 0 ? { pathname: href, hash: '' } : { pathname: href.slice(0, i), hash: href.slice(i + 1) }
}

/** Scroll to `#hash` (or to the top) after the next paint. */
export function scrollToHash(hash: string) {
  requestAnimationFrame(() => {
    const el = hash ? document.getElementById(decodeURIComponent(hash)) : null
    if (el) el.scrollIntoView({ block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  })
}

export function navigate(href: string, opts: NavigateOptions = {}) {
  const url = new URL(href, window.location.href)
  if (url.origin !== window.location.origin) {
    window.location.href = href
    return
  }
  const to = url.pathname + url.search + url.hash
  const cur = window.location.pathname + window.location.search + window.location.hash
  if (to !== cur) {
    if (opts.replace) window.history.replaceState(null, '', to)
    else window.history.pushState(null, '', to)
    window.dispatchEvent(new Event(EVENT))
  }
  if (opts.scroll !== false) scrollToHash(url.hash.slice(1))
}

/** `<a>` that navigates client-side (modifier / middle clicks, new tabs and external links behave normally). */
export const RouterLink: LinkComponent = forwardRef<HTMLAnchorElement, LinkProps>(function RouterLink(
  { href, replace, scroll, prefetch: _prefetch, onClick, target, ...rest },
  ref,
) {
  return (
    <a
      ref={ref}
      href={href}
      target={target}
      {...rest}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        if (target && target !== '_self') return
        if (/^[a-z][a-z0-9+.-]*:/i.test(href) && !href.startsWith(window.location.origin)) return
        e.preventDefault()
        navigate(href, { replace, scroll })
      }}
    />
  )
}) as LinkComponent
