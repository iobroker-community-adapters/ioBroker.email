/**
 *
 *      ioBroker email Adapter
 *
 *      (c) 2014-2025 bluefox <dogafox@gmail.com>
 *
 *      MIT License
 *
 */
import { Adapter, type AdapterOptions } from '@iobroker/adapter-core';
import type { EmailAdapterConfig, EmailTransportOptions, FilteredNotificationCategory, NotificationMessageObject } from './types';
type EmailMessage = {
    from?: string;
    to?: string;
    subject?: string;
    text?: string;
} | string;
export declare class EmailAdapter extends Adapter {
    config: EmailAdapterConfig;
    private emailTransport;
    private lastMessageTime;
    private lastMessageText;
    private systemLang;
    private microsoftToken;
    /** The last email sent with the settings of the instance failed: for the system health of admin */
    private lastSendError;
    constructor(options?: Partial<AdapterOptions>);
    onStateChange(id: string, state: ioBroker.State | null | undefined): void;
    onMessage(obj: ioBroker.Message): void;
    main(): Promise<void>;
    /**
     * Older versions stored the password in plain text. As it is declared in `encryptedNative` now, js-controller
     * "decrypts" such a value into garbage, so it is encrypted once here.
     *
     * @returns true if the configuration was changed and the instance will be restarted
     */
    encryptStoredPassword(): Promise<boolean>;
    /** Process a `sendNotification` request */
    processNotification(obj: ioBroker.Message): Promise<void>;
    /** Build up a mail object from the notification message */
    buildMessageFromNotification(message: {
        category: FilteredNotificationCategory;
        host: string;
    }): {
        subject: string;
        text: string;
    };
    /** Extract the newest message out of a notification messages together with the localized date */
    getNewestMessage(messages: NotificationMessageObject[]): string;
    processMessage(obj: ioBroker.Message): Promise<void>;
    /**
     * Sends an email. The result of an email with the settings of the instance (no options) is kept for the system
     * health of admin: options of a script are not the problem of the instance.
     */
    sendEmail(options: EmailTransportOptions | null, message: EmailMessage): Promise<string>;
    transmitEmail(options: EmailTransportOptions | null, message: EmailMessage): Promise<string>;
}
export {};
