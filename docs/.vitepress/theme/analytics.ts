// PostHog product + web analytics. Public write-only key is safe in client code.
// A personal key (phx_) must never be committed here.
import type { PostHog } from 'posthog-js'

const POSTHOG_KEY = 'phc_oA9YRYsvPM4TWSAfaGwHzKeXJPsEEQKGunhTkzqALPyt'
const POSTHOG_HOST = 'https://us.i.posthog.com'
const POSTHOG_UI_HOST = 'https://us.i.posthog.com'

let client: PostHog | null = null
let loading = false

export function initAnalytics() {
  if (loading || typeof window === 'undefined' || window.location.origin !== 'https://listing.reposell.dev' || navigator.webdriver) return
  loading = true
  import('posthog-js').then(({ default: posthog }) => {
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      ui_host: POSTHOG_UI_HOST,
      capture_pageview: 'history_change',
      capture_pageleave: true,
      autocapture: false,
      disable_surveys: true,
      cross_subdomain_cookie: false,
      person_profiles: 'identified_only',
      disable_session_recording: true,
      before_send: (event) => {
        if (!event?.properties) return event
        const properties = { ...event.properties, agentix_project_id: 'reposell-listing', environment: 'production' }
        for (const key of ['$current_url', '$referrer', '$initial_current_url', '$initial_referrer']) {
          const value = properties[key]
          if (typeof value === 'string') properties[key] = value.split(/[?#]/u)[0]
        }
        return { ...event, properties }
      },
    })
    client = posthog
  }).catch((error) => {
    loading = false
    console.warn('Analytics failed to load', error)
  })
}

export function track(event: string, properties?: Record<string, string | number | boolean>) {
  client?.capture(event, properties)
}
