/**
 * What email reports to the system health of admin (message `getHealth`, `common.supportedMessages.health`): what
 * only the adapter knows. A finding is a condition, not an event: it is reported as long as it is true, and admin
 * drops it when it is no longer reported.
 */
type Languages = 'en' | 'de' | 'ru' | 'pt' | 'nl' | 'fr' | 'it' | 'es' | 'pl' | 'uk' | 'zh-cn';
type Texts = Record<Languages, string>;
/** One finding, as admin wants it */
export interface HealthFinding {
    check: string;
    severity: 'error' | 'warning' | 'info';
    lens?: 'running' | 'config' | 'devices' | 'security' | 'recovery' | 'tidy';
    subject?: string;
    title: Texts;
    message: Texts;
    link?: string;
}
/** What the adapter knows, see {@link healthFindings} */
export interface HealthInput {
    /** Outlook/Office 365 only: the Microsoft login; `undefined` if another service is used or it is not read yet */
    microsoftLogin?: 'valid' | 'missing' | 'expired';
    /** The last email sent with the settings of the instance failed: the error and when (ms); null if it was sent */
    sendError: {
        error: string;
        ts: number;
    } | null;
}
/**
 * The findings of the adapter now
 *
 * @param input what the adapter knows
 */
export declare function healthFindings(input: HealthInput): HealthFinding[];
export {};
