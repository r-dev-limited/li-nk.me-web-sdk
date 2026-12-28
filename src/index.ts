import { LinkMeController, type LinkMeControllerDeps } from './controller.js';
import { extractCidFromUrl as extractCid } from './url.js';
import type { LinkListener, LinkMePayload, LinkMeWebConfig } from './types.js';

const defaultController = new LinkMeController();

export async function configure(config: LinkMeWebConfig): Promise<void> {
    await defaultController.configure(config);
}

export function resolveFromUrl(url?: string): Promise<LinkMePayload | null> {
    return defaultController.resolveFromUrl(url);
}

export function handleLink(url: string): Promise<LinkMePayload | null> {
    return defaultController.handleLink(url);
}

export function claimDeferredIfAvailable(): Promise<LinkMePayload | null> {
    return defaultController.claimDeferredIfAvailable();
}

export function setUserId(userId: string | null): void {
    defaultController.setUserId(userId);
}

export function track(event: string, properties?: Record<string, any>): Promise<void> {
    return defaultController.track(event, properties);
}

export function onLink(listener: LinkListener): { remove: () => void } {
    return defaultController.onLink(listener);
}

export function getLastPayload(): LinkMePayload | null {
    return defaultController.getLastPayload();
}

export function cancelPendingRequests(): void {
    defaultController.cancelPendingRequests();
}

export function dispose(): void {
    defaultController.dispose();
}

export function extractCidFromUrl(url: string): string | null {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://placeholder.local';
    return extractCid(url, origin);
}

export { BrowserEnvironment } from './environment.js';
export type { LinkMeEnvironment } from './environment.js';
export { LinkMeController } from './controller.js';
export type { LinkMeControllerDeps } from './controller.js';
export type { LinkMePayload, LinkMeWebConfig, LinkListener } from './types.js';

export class LinkMeWebClient extends LinkMeController {
    constructor(deps?: LinkMeControllerDeps) {
        super(deps);
    }
}

export default LinkMeWebClient;

/** Parse only the account-return fragment on the customer's own HTTPS page.
 * Remove the fragment with history.replaceState before loading third-party code.
 * Send the reference to your signed-in backend, never directly to a management API. */
export function accountContinuation(url: string, trustedOrigin: string): { continuation: string; cleanUrl: string } | null {
    try {
        const u = new URL(url);
        if (u.protocol !== 'https:' || u.origin !== trustedOrigin || u.username || u.password) return null;
        const match = /^#linkme=([a-f0-9]{48})$/.exec(u.hash);
        if (!match) return null;
        u.hash = '';
        return { continuation: match[1], cleanUrl: u.href };
    } catch {
        return null;
    }
}
