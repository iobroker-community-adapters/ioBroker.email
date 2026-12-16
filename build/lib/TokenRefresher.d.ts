export interface AccessTokens {
    access_token: string;
    expires_in: number;
    access_token_expires_on: string;
    ext_expires_in: number;
    token_type: 'Bearer';
    scope: string;
    refresh_token: string;
}
export declare class TokenRefresher {
    private readonly adapter;
    private readonly stateName;
    private refreshTokenTimeout;
    private accessToken;
    private readonly url;
    private readonly readyPromise;
    private readonly name;
    /** The tokens were read from the state */
    private loaded;
    constructor(adapter: ioBroker.Adapter, stateName: string, oauthURL: string);
    destroy(): void;
    onStateChange(id: string, state: ioBroker.State | null | undefined): void;
    /**
     * Whether the login works, for the system health of admin. An expired access token is not refreshed any more,
     * so it needs a new login as well.
     *
     * @returns `undefined` while the tokens are not read yet
     */
    getLoginStatus(): 'valid' | 'missing' | 'expired' | undefined;
    getAccessToken(): Promise<string | undefined>;
    private refreshTokens;
    getAuthUrl(): Promise<string>;
    static getAuthUrl(url: string): Promise<string>;
}
