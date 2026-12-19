// Counts visits and sign-up steps with PostHog, so the organizer can see where people stop.
// No cookies, nothing saved on the device, no names, emails, phone numbers or photos, no screen recording.
import { POSTHOG_KEY, POSTHOG_HOST } from "./config.js";

const on = !!POSTHOG_KEY && /\.github\.io$/.test(location.hostname);
// Links to one player or one team hold an ID, so only the kind of page is sent.
const clean = (u) => (typeof u === "string" ? u.replace(/#((?:padel-)?(?:player|team))-[^?&]*/, "#$1") : u);

if (on) {
  try {
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once unregister identify reset set_config opt_in_capturing opt_out_capturing has_opted_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST, defaults: "2026-08-30",
      persistence: "memory", person_profiles: "never", respect_dnt: true,
      autocapture: false, capture_pageview: false, capture_pageleave: true,
      disable_session_recording: true, disable_surveys: true, capture_heatmaps: false, capture_dead_clicks: false,
      before_send: (ev) => {
        if (ev?.properties) for (const k of Object.keys(ev.properties)) if (/url|referrer|pathname/i.test(k)) ev.properties[k] = clean(ev.properties[k]);
        return ev;
      }
    });
  } catch (e) { /* counting must never break the site */ }
}

export function track(name, props = {}) {
  if (!on) return;
  try { window.posthog.capture(name, props); } catch (e) { /* ignore */ }
}
let last = "";
// One page view for each page opened. raw is the part after "#".
export function trackPage(raw, sport, lang) {
  const page = clean("#" + raw).slice(1);
  if (page === last) return; last = page;
  track("$pageview", { page, sport, lang });
}
