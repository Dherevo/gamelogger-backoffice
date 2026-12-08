import { http, Model } from 'lib';

export type BadgeLocale = 'ca' | 'es' | 'en';
export const BADGE_LOCALES: BadgeLocale[] = ['ca', 'es', 'en'];

export interface BadgeMetric {
    metric: string;
    platform_filter: boolean;
    games_filter: boolean;           // the list of games of the badge limits it
}

export interface BadgeGame {
    id: number;
    name: string;
    icon: string | null;
}

/** Metrics that accept a platform filter and the list of games (the API's /admin/badges/metrics says the same) */
export const PLATFORM_METRICS = ['completed_games', 'platined_games', 'playtime_hours', 'achievements_unlocked'];
export const GAMES_METRICS = ['completed_games', 'platined_games', 'playtime_hours', 'achievements_unlocked'];

/** With a list of games these count whole games, so a target cannot be higher than the list */
export const COUNTED_GAMES_METRICS = ['completed_games', 'platined_games'];

export type BadgeTexts<F extends string> = Record<BadgeLocale, Record<F, string>>;

const emptyTexts = <F extends string>(fields: F[]): BadgeTexts<F> => {
    const out: any = {};
    for (const l of BADGE_LOCALES) out[l] = Object.fromEntries(fields.map(f => [f, '']));
    return out;
};

const mergeTexts = <F extends string>(fields: F[], from?: any): BadgeTexts<F> => {
    const out = emptyTexts(fields);
    for (const l of BADGE_LOCALES) for (const f of fields) out[l][f] = String(from?.[l]?.[f] ?? '');
    return out;
};

export class BadgeLevel {
    id: number | null = null;
    metric: string = '';             // each level has its own requirement
    target: number | null = null;
    icon: string = '';
    image: string | null = null;     // url of the saved image
    users: number = 0;               // users who earned this level
    translations: BadgeTexts<'title'> = emptyTexts(['title']);

    // Local state, never sent
    key: number = BadgeLevel.nextKey();
    file: File | null = null;        // image chosen, uploaded after saving
    preview: string | null = null;   // object url of `file`
    removeImage: boolean = false;    // the saved image is to be deleted

    private static seq = 0;

    private static nextKey(): number {
        BadgeLevel.seq += 1;
        return BadgeLevel.seq;
    }

    constructor(api?: any) {
        if (api) {
            this.id = api.id ?? null;
            this.metric = api.metric ?? '';
            this.target = api.target ?? null;
            this.icon = api.icon ?? '';
            this.image = api.image ?? null;
            this.users = api.users ?? 0;
            this.translations = mergeTexts(['title'], api.translations);
        }
    }

    get shownImage(): string | null {
        if (this.preview) return this.preview;
        return this.removeImage ? null : this.image;
    }
}

export default class Badge extends Model {

    id: number = 0;
    code: string | null = null;
    platform_ids: number[] = [];         // empty = any platform
    games: BadgeGame[] = [];             // optional list of specific games (a franchise), in order
    enabled: boolean = true;
    sort_order: number = 0;
    translations: BadgeTexts<'title' | 'description'> = emptyTexts(['title', 'description']);
    levels: BadgeLevel[] = [];

    constructor(api?: any) {
        super();
        if (api) {
            this.id = api.id ?? 0;
            this.code = api.code ?? null;
            this.platform_ids = Array.isArray(api.platform_ids) ? api.platform_ids.map(Number) : [];
            this.games = Array.isArray(api.games) ? api.games.map((g: any) => ({ id: g.id, name: g.name, icon: g.icon ?? null })) : [];
            this.enabled = !!api.enabled;
            this.sort_order = api.sort_order ?? 0;
            this.translations = mergeTexts(['title', 'description'], api.translations);
            this.levels = (api.levels ?? []).map((l: any) => new BadgeLevel(l));
        }
    }

    /** Title in the first language that has one (ca, es, en) */
    get title(): string {
        for (const l of BADGE_LOCALES) {
            if (this.translations[l].title.trim()) return this.translations[l].title;
        }
        return this.code ?? '';
    }

    /** The badge counts only the games of its list */
    get isFranchise(): boolean {
        return this.games.length > 0;
    }

    /** Some level uses a metric the list of games can limit */
    get acceptsGames(): boolean {
        return this.levels.some(l => GAMES_METRICS.includes(l.metric));
    }

    /** Some level accepts the platform filter */
    get hasPlatformFilter(): boolean {
        return this.levels.some(l => PLATFORM_METRICS.includes(l.metric));
    }

    /** The different metrics of its levels, in order */
    get levelMetrics(): string[] {
        return [...new Set(this.levels.map(l => l.metric).filter(Boolean))];
    }

    get usersTotal(): number {
        return this.levels.reduce((sum, l) => sum + l.users, 0);
    }

    static list(): Promise<Badge[]> {
        return (http.get('/admin/badges').promise() as Promise<any>)
            .then((items: any[]) => (items || []).map(b => new Badge(b)));
    }

    static metrics(): Promise<BadgeMetric[]> {
        return http.get('/admin/badges/metrics').promise() as Promise<BadgeMetric[]>;
    }

    /** Saves the badge and then its level images (they need the level ids the API gives back). */
    save(): Promise<Badge> {
        const payload = {
            platform_ids: this.hasPlatformFilter ? this.platform_ids : [],
            game_ids: this.acceptsGames ? this.games.map(g => g.id) : [],
            enabled: this.enabled,
            sort_order: Number(this.sort_order) || 0,
            translations: this.translations,
            levels: this.levels.map(l => ({ id: l.id, metric: l.metric, target: Number(l.target), icon: l.icon ?? '', translations: l.translations })),
        };
        const request = !this.id ? http.post('/admin/badges', payload) : http.put(`/admin/badges/${this.id}`, payload);

        return (request.promise() as Promise<any>).then((saved: any) => {
            const levels: any[] = saved?.levels ?? [];
            const uploads: Promise<any>[] = [];
            this.levels.forEach((l, i) => {
                const id = levels[i]?.id;
                if (!id) return;
                if (l.file) uploads.push(http.post(`/admin/badges/levels/${id}/image`).data({ image: l.file }).multipart().promise() as Promise<any>);
                else if (l.removeImage && l.image) uploads.push(http.delete(`/admin/badges/levels/${id}/image`).promise() as Promise<any>);
            });
            return Promise.all(uploads).then(() => new Badge(saved));
        });
    }

    delete(): Promise<any> {
        return http.delete(`/admin/badges/${this.id}`).promise();
    }
}

/** Problems of a badge before sending it (keys under badges.errors) */
export function badgeProblems(badge: Badge): string[] {
    const problems: string[] = [];
    if (!BADGE_LOCALES.some(l => badge.translations[l].title.trim())) problems.push('title_required');
    if (!badge.levels.length) problems.push('levels_required');
    if (badge.levels.some(l => !l.metric)) problems.push('metric_invalid');
    const last: Record<string, number> = {};
    for (const level of badge.levels) {
        const target = Number(level.target);
        if (!target || target < 1) { problems.push('target_invalid'); break; }
        if (target <= (last[level.metric] ?? 0)) { problems.push('target_order'); break; }
        if (badge.games.length && COUNTED_GAMES_METRICS.includes(level.metric) && target > badge.games.length) { problems.push('target_games'); break; }
        last[level.metric] = target;
    }
    return problems;
}
