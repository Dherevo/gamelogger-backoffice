import { http, Model } from 'lib';
import { GAME_LOCALES, GameLocale } from './game';

export interface AchievementListResponse {
    total: number;
    pageSize: number;
    offset: number;
    items: Achievement[];
    by_platform: Record<number, number>;   // achievements of each platform of the game (platform id => count)
}

/**
 * An achievement synced for a game from Steam/PSN. `name` (internal identifier)
 * and `icon` (external URL) are read-only — they come from the platform sync.
 * `title` and `description` are editable for manual corrections.
 */
export interface RaPlatformMatches {
    platform_game_id: number;
    platform: string;
    imported: number;
    candidates: { id: number; title: string; achievements: number; exact: boolean }[];
}

export default class Achievement extends Model {

    id: number = 0;
    name: string = '';           // internal Steam/PSN identifier (read-only)
    title: string = '';
    description: string = '';
    icon: string = '';           // full URL (read-only)
    platform: string = '';

    // The achievement that means "story completed" for its game (at most one per game).
    // Changed on its own (see setStoryCompletion), not through save(): marking it has effects on players.
    is_story_completion: boolean = false;

    // Per-locale title and description translations. Empty strings when no translation row exists.
    translations: Record<GameLocale, { title: string; description: string }> = {
        ca: { title: '', description: '' },
        es: { title: '', description: '' },
        en: { title: '', description: '' },
    };

    constructor(api?: any) {
        super();
        if (api) {
            const rest = { ...api };
            delete rest.translations;
            this.import(rest);

            if (api.translations) {
                for (const locale of GAME_LOCALES) {
                    this.translations[locale] = {
                        title: api.translations[locale]?.title ?? '',
                        description: api.translations[locale]?.description ?? '',
                    };
                }
            }
        }
    }

    static listForGame(gameId: number | string, params: any = {}): Promise<AchievementListResponse> {
        return (http.get(`/admin/games/${gameId}/achievements`).data(params).promise() as Promise<any>)
            .then((res: any) => ({
                total: res.total,
                pageSize: res.pageSize,
                offset: res.offset,
                items: (res.items || []).map((a: any) => new Achievement(a)),
                by_platform: res.by_platform || {},
            }));
    }

    /**
     * Reads the game's achievement list from Steam now (library syncs only import it for games someone
     * has played). Adds the missing ones; resolves with how many were added and how many the game has.
     */
    static syncFromSteam(gameId: number | string): Promise<{ added: number; total: number }> {
        return http.post(`/admin/games/${gameId}/achievements/sync`).promise() as Promise<any>;
    }

    /** RetroAchievements games that could be this game, per platform of it that has a RetroAchievements console. */
    static searchRetroAchievements(gameId: number | string): Promise<RaPlatformMatches[]> {
        return http.get(`/admin/games/${gameId}/retroachievements`).promise() as Promise<any>;
    }

    /** Stores the achievements of a RetroAchievements game as those of one platform of the game. */
    static importRetroAchievements(gameId: number | string, platformGameId: number, raGameId: number): Promise<{ added: number; total: number }> {
        return http.post(`/admin/games/${gameId}/retroachievements`).data({ platform_game_id: platformGameId, ra_game_id: raGameId }).promise() as Promise<any>;
    }

    save(): Promise<any> {
        return http.put(`/admin/achievements/${this.id}`, {
            title: this.title,
            description: this.description,
        }).promise();
    }

    /**
     * Marks (or unmarks) this achievement as the one that completes the game's story. Marking it
     * unmarks the game's previous one, and players who already unlocked it are marked as having
     * completed the game. Resolves with `users_marked` (players evaluated just now).
     */
    setStoryCompletion(value: boolean): Promise<{ users_marked?: number }> {
        return http.put(`/admin/achievements/${this.id}`, { is_story_completion: value }).promise() as Promise<any>;
    }

    setTranslation(locale: GameLocale): Promise<any> {
        return http.put(`/admin/achievements/${this.id}/translations/${locale}`, {
            title: this.translations[locale].title,
            description: this.translations[locale].description,
        }).promise();
    }
}
