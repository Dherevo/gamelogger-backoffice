import { http, Model } from 'lib';

export type BadgeLocale = 'ca' | 'es' | 'en';
export const BADGE_LOCALES: BadgeLocale[] = ['ca', 'es', 'en'];

export interface BadgeMetric {
    metric: string;
    platform_filter: boolean;
}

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
    metric: string = '';
    platform_id: number | null = null;
    enabled: boolean = true;
    sort_order: number = 0;
    translations: BadgeTexts<'title' | 'description'> = emptyTexts(['title', 'description']);
    levels: BadgeLevel[] = [];

    constructor(api?: any) {
        super();
        if (api) {
            this.id = api.id ?? 0;
            this.code = api.code ?? null;
            this.metric = api.metric ?? '';
            this.platform_id = api.platform_id ?? null;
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
            metric: this.metric,
            platform_id: this.platform_id || null,
            enabled: this.enabled,
            sort_order: Number(this.sort_order) || 0,
            translations: this.translations,
            levels: this.levels.map(l => ({ id: l.id, target: Number(l.target), icon: l.icon ?? '', translations: l.translations })),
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
    if (!badge.metric) problems.push('metric_invalid');
    if (!badge.levels.length) problems.push('levels_required');
    let previous = 0;
    for (const level of badge.levels) {
        const target = Number(level.target);
        if (!target || target < 1) { problems.push('target_invalid'); break; }
        if (target <= previous) { problems.push('target_order'); break; }
        previous = target;
    }
    return problems;
}
