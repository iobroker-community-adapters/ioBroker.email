const assert = require('node:assert');
const path = require('node:path');
const { healthFindings } = require('../build/lib/health');
const { TokenRefresher } = require('../build/lib/TokenRefresher');

const buildDir = path.join(__dirname, '../build');
const mainPath = require.resolve('../build/main');
const HOUR = 3_600_000;

/** Puts a fake module into the require cache as the build would resolve it */
function fakeModule(name, exports) {
    const filename = require.resolve(name, { paths: [buildDir] });
    require.cache[filename] = { id: filename, filename, loaded: true, exports };
    return filename;
}

/** The adapter with a fake adapter core and a fake nodemailer whose sendMail fails while `smtp.error` is set */
function createAdapter(answers, smtp) {
    class FakeAdapter {
        constructor() {
            this.config = {
                transportOptions: { service: 'Gmail', auth: { user: 'me@x.com', pass: 'p' } },
                defaults: {},
            };
            this.log = { debug() {}, info() {}, warn() {}, error() {} };
        }
        sendTo(from, command, message) {
            answers.push({ command, message });
        }
    }
    const transport = {
        sendMail(message, callback) {
            smtp.error ? callback(new Error(smtp.error)) : callback(null, { response: '250 OK' });
        },
        close() {},
    };
    const fakes = [
        fakeModule('@iobroker/adapter-core', { Adapter: FakeAdapter }),
        fakeModule('nodemailer', { createTransport: () => transport }),
    ];
    delete require.cache[mainPath];
    try {
        return require(mainPath)();
    } finally {
        for (const filename of [...fakes, mainPath]) {
            delete require.cache[filename];
        }
    }
}

/** A fake adapter for the token refresher, with the tokens in the state */
function tokenAdapter(tokens) {
    return {
        log: { debug() {}, info() {}, warn() {}, error() {} },
        getStateAsync: async () => (tokens ? { val: JSON.stringify(tokens) } : null),
        subscribeStatesAsync: async () => {},
        setTimeout: () => 1,
        clearTimeout: () => {},
    };
}

describe('Findings for the system health of admin', () => {
    it('reports nothing while all is well', () => {
        assert.deepStrictEqual(healthFindings({ sendError: null }), []);
        assert.deepStrictEqual(healthFindings({ microsoftLogin: 'valid', sendError: null }), []);
    });

    it('reports a failed email with its error, in every language', () => {
        const [finding] = healthFindings({ sendError: { error: 'Invalid login: 535 not accepted', ts: Date.now() } });
        assert.deepStrictEqual([finding.check, finding.severity, finding.lens], ['sendFailed', 'error', 'config']);
        assert.strictEqual(Object.keys(finding.message).length, 11);
        for (const text of Object.values(finding.message)) {
            assert.ok(text.endsWith('Invalid login: 535 not accepted') && !text.includes('%s'), text);
        }
    });

    it('reports a missing or expired Microsoft login, and not the failed emails because of it', () => {
        const sendError = { error: 'No tokens for outlook and co. found', ts: Date.now() };
        const [missing, ...rest] = healthFindings({ microsoftLogin: 'missing', sendError });
        assert.strictEqual(rest.length, 0);
        assert.deepStrictEqual(
            [missing.check, missing.severity, missing.lens],
            ['oauthTokensMissing', 'error', 'config'],
        );
        const [expired] = healthFindings({ microsoftLogin: 'expired', sendError: null });
        assert.strictEqual(expired.check, 'oauthTokensMissing');
        assert.notStrictEqual(expired.message.en, missing.message.en);
        for (const finding of [missing, expired]) {
            for (const texts of [finding.title, finding.message]) {
                assert.strictEqual(Object.keys(texts).length, 11);
                assert.ok(Object.values(texts).every(text => text && !text.includes('%s')));
            }
        }
    });

    it('knows the Microsoft login from the stored tokens', async () => {
        const status = async tokens => {
            const refresher = new TokenRefresher(tokenAdapter(tokens), 'microsoftTokens', 'https://oauth.example');
            assert.strictEqual(refresher.getLoginStatus(), undefined, 'not read yet');
            await refresher.getAccessToken();
            refresher.destroy();
            return refresher.getLoginStatus();
        };
        const tokens = { access_token: 'a', refresh_token: 'r' };
        assert.strictEqual(await status(null), 'missing');
        assert.strictEqual(
            await status({ ...tokens, access_token_expires_on: new Date(Date.now() + HOUR).toISOString() }),
            'valid',
        );
        assert.strictEqual(
            await status({ ...tokens, access_token_expires_on: new Date(Date.now() - HOUR).toISOString() }),
            'expired',
        );
    });

    it('answers getHealth: a failed email until the next one is sent', async () => {
        const answers = [];
        const smtp = { error: 'Invalid login: 535 not accepted' };
        const adapter = createAdapter(answers, smtp);
        const ask = () => {
            answers.length = 0;
            adapter.onMessage({ command: 'getHealth', from: 'system.adapter.admin.0', callback: { id: 1 } });
            return answers[0].message;
        };
        const send = message =>
            adapter.processMessage({ command: 'send', from: 'system.adapter.javascript.0', message });

        assert.deepStrictEqual(ask(), []);
        await send({ text: 'one' });
        const [finding] = ask();
        assert.strictEqual(finding.check, 'sendFailed');
        assert.ok(finding.message.en.endsWith(': Invalid login: 535 not accepted'), finding.message.en);

        // an email with other SMTP settings of a script says nothing about the settings of the instance
        smtp.error = null;
        await send({ text: 'two', options: { host: 'other.example', port: 25 } });
        assert.strictEqual(ask().length, 1);

        await send({ text: 'three' });
        assert.deepStrictEqual(ask(), []);
    });
});
