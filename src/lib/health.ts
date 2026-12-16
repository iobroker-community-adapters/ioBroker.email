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
    sendError: { error: string; ts: number } | null;
}

const LANGUAGES: Languages[] = ['en', 'de', 'ru', 'pt', 'nl', 'fr', 'it', 'es', 'pl', 'uk', 'zh-cn'];

const TEXTS: Record<string, Texts> = {
    sendFailedTitle: {
        en: 'Emails that could not be sent',
        de: 'E-Mails, die nicht gesendet werden konnten',
        ru: 'Письма, которые не удалось отправить',
        pt: 'E-mails que não puderam ser enviados',
        nl: 'E-mails die niet verzonden konden worden',
        fr: "E-mails qui n'ont pas pu être envoyés",
        it: 'E-mail che non è stato possibile inviare',
        es: 'Correos que no se pudieron enviar',
        pl: 'E-maile, których nie udało się wysłać',
        uk: 'Листи, які не вдалося надіслати',
        'zh-cn': '无法发送的邮件',
    },
    sendFailed: {
        en: 'Sending the last email (%s) failed: %s',
        de: 'Das Senden der letzten E-Mail (%s) ist fehlgeschlagen: %s',
        ru: 'Не удалось отправить последнее письмо (%s): %s',
        pt: 'O envio do último e-mail (%s) falhou: %s',
        nl: 'Het verzenden van de laatste e-mail (%s) is mislukt: %s',
        fr: "L'envoi du dernier e-mail (%s) a échoué : %s",
        it: "L'invio dell'ultima e-mail (%s) non è riuscito: %s",
        es: 'El envío del último correo (%s) falló: %s',
        pl: 'Wysłanie ostatniego e-maila (%s) nie powiodło się: %s',
        uk: 'Не вдалося надіслати останній лист (%s): %s',
        'zh-cn': '最后一封邮件（%s）发送失败：%s',
    },
    oauthTokensMissingTitle: {
        en: 'Microsoft logins that are missing or expired',
        de: 'Fehlende oder abgelaufene Microsoft-Anmeldungen',
        ru: 'Отсутствующие или истёкшие входы Microsoft',
        pt: 'Inícios de sessão Microsoft em falta ou expirados',
        nl: 'Ontbrekende of verlopen Microsoft-aanmeldingen',
        fr: 'Connexions Microsoft manquantes ou expirées',
        it: 'Accessi Microsoft mancanti o scaduti',
        es: 'Inicios de sesión de Microsoft ausentes o caducados',
        pl: 'Brakujące lub wygasłe logowania Microsoft',
        uk: 'Відсутні або прострочені входи Microsoft',
        'zh-cn': '缺失或已过期的 Microsoft 登录',
    },
    oauthTokensMissing: {
        en: 'The email adapter is set to Outlook/Office 365 but is not logged in with Microsoft: no email can be sent. Log in with Microsoft in the settings',
        de: 'Der E-Mail-Adapter ist auf Outlook/Office 365 eingestellt, aber nicht bei Microsoft angemeldet: Es können keine E-Mails gesendet werden. In den Einstellungen bei Microsoft anmelden',
        ru: 'Адаптер email настроен на Outlook/Office 365, но вход в Microsoft не выполнен: письма не отправляются. Войдите в Microsoft в настройках',
        pt: 'O adaptador email está configurado para Outlook/Office 365, mas não tem sessão iniciada na Microsoft: não é possível enviar e-mails. Inicie sessão na Microsoft nas definições',
        nl: 'De e-mailadapter is ingesteld op Outlook/Office 365, maar niet aangemeld bij Microsoft: er kunnen geen e-mails worden verzonden. Meld u in de instellingen aan bij Microsoft',
        fr: "L'adaptateur email est configuré pour Outlook/Office 365 mais n'est pas connecté à Microsoft : aucun e-mail ne peut être envoyé. Connectez-vous à Microsoft dans les paramètres",
        it: "L'adattatore email è impostato su Outlook/Office 365 ma non ha effettuato l'accesso a Microsoft: non è possibile inviare e-mail. Accedi a Microsoft nelle impostazioni",
        es: 'El adaptador email está configurado para Outlook/Office 365, pero no ha iniciado sesión en Microsoft: no se puede enviar ningún correo. Inicia sesión en Microsoft en la configuración',
        pl: 'Adapter email jest ustawiony na Outlook/Office 365, ale nie jest zalogowany do Microsoft: nie można wysyłać e-maili. Zaloguj się do Microsoft w ustawieniach',
        uk: 'Адаптер email налаштовано на Outlook/Office 365, але вхід у Microsoft не виконано: листи не надсилаються. Увійдіть у Microsoft у налаштуваннях',
        'zh-cn': 'email 适配器设置为 Outlook/Office 365，但未登录 Microsoft：无法发送邮件。请在设置中登录 Microsoft',
    },
    oauthTokensExpired: {
        en: 'The Microsoft login of the email adapter has expired: no email can be sent. Log in with Microsoft again in the settings',
        de: 'Die Microsoft-Anmeldung des E-Mail-Adapters ist abgelaufen: Es können keine E-Mails gesendet werden. In den Einstellungen erneut bei Microsoft anmelden',
        ru: 'Срок действия входа Microsoft адаптера email истёк: письма не отправляются. Войдите в Microsoft в настройках ещё раз',
        pt: 'O início de sessão Microsoft do adaptador email expirou: não é possível enviar e-mails. Inicie sessão novamente na Microsoft nas definições',
        nl: 'De Microsoft-aanmelding van de e-mailadapter is verlopen: er kunnen geen e-mails worden verzonden. Meld u in de instellingen opnieuw aan bij Microsoft',
        fr: "La connexion Microsoft de l'adaptateur email a expiré : aucun e-mail ne peut être envoyé. Reconnectez-vous à Microsoft dans les paramètres",
        it: "L'accesso Microsoft dell'adattatore email è scaduto: non è possibile inviare e-mail. Accedi di nuovo a Microsoft nelle impostazioni",
        es: 'El inicio de sesión de Microsoft del adaptador email ha caducado: no se puede enviar ningún correo. Vuelve a iniciar sesión en Microsoft en la configuración',
        pl: 'Logowanie Microsoft adaptera email wygasło: nie można wysyłać e-maili. Zaloguj się ponownie do Microsoft w ustawieniach',
        uk: 'Термін дії входу Microsoft адаптера email закінчився: листи не надсилаються. Увійдіть у Microsoft у налаштуваннях ще раз',
        'zh-cn': 'email 适配器的 Microsoft 登录已过期：无法发送邮件。请在设置中重新登录 Microsoft',
    },
};

/**
 * The time in the format of a language
 *
 * @param ts the time in ms
 * @param lang the language
 */
function formatTime(ts: number, lang: Languages): string {
    try {
        return new Date(ts).toLocaleString(lang === 'zh-cn' ? 'zh-CN' : lang, {
            dateStyle: 'short',
            timeStyle: 'short',
        });
    } catch {
        return new Date(ts).toISOString().substring(0, 16).replace('T', ' ');
    }
}

/**
 * The findings of the adapter now
 *
 * @param input what the adapter knows
 */
export function healthFindings(input: HealthInput): HealthFinding[] {
    const findings: HealthFinding[] = [];
    if (input.microsoftLogin === 'missing' || input.microsoftLogin === 'expired') {
        // the settings of the instance: admin links there without a link
        findings.push({
            check: 'oauthTokensMissing',
            severity: 'error',
            lens: 'config',
            title: TEXTS.oauthTokensMissingTitle,
            message: input.microsoftLogin === 'missing' ? TEXTS.oauthTokensMissing : TEXTS.oauthTokensExpired,
        });
    } else if (input.sendError) {
        // without a login every email fails: the finding above tells why
        const { error, ts } = input.sendError;
        const text = error.length > 300 ? `${error.substring(0, 299)}…` : error;
        const message = {} as Texts;
        for (const lang of LANGUAGES) {
            let i = 0;
            const values = [formatTime(ts, lang), text];
            message[lang] = TEXTS.sendFailed[lang].replace(/%s/g, () => values[i++]);
        }
        findings.push({
            check: 'sendFailed',
            severity: 'error',
            lens: 'config',
            title: TEXTS.sendFailedTitle,
            message,
        });
    }
    return findings;
}
