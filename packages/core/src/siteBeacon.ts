// What a site with a site key tells TensorPass for Explore, the TensorPass app's suggestions of sites: `load`
// once the page built its client, which shows the key runs on the key's own domain and lists the site, and
// `connect` once a visitor connected an AI account, which ranks the site among the others. Each is sent once a
// page load at most, with `navigator.sendBeacon`, and carries the key and the event alone. TensorPass reads the
// page's origin from the browser and counts a visitor once a day through a hash of the address and the browser
// under a salt of the day, which it deletes the next day. A site without a site key sends nothing.

import { PLAN_GATEWAY } from './webAccounts/tensorPassAccount.ts';

export type SiteEvent = 'load' | 'connect';

export interface SiteBeaconOptions {
  siteKey?: string;
  planGateway?: string;
}

// The browser's way to send a small body that outlives the page, `navigator.sendBeacon` where it exists.
export type SendBeacon = (address: string, body: string) => boolean;

function browserBeacon(): SendBeacon | null {
  if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') {
    return null;
  }
  return (address, body) => navigator.sendBeacon(address, body);
}

// The function that announces an event of the site's page, each event once. It does nothing without a site key
// or where the browser cannot send a beacon.
export function siteBeacon(
  options: SiteBeaconOptions, send: SendBeacon | null = browserBeacon(),
): (event: SiteEvent) => void {
  const sent = new Set<SiteEvent>();
  const address = `${options.planGateway ?? PLAN_GATEWAY}/_plan/explore/seen`;
  return (event) => {
    if (!options.siteKey || !send || sent.has(event)) {
      return;
    }
    sent.add(event);
    send(address, JSON.stringify({ key: options.siteKey, event }));
  };
}
