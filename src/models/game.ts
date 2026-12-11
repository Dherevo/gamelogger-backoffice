import { http, Model } from 'lib';
import PlatformGame from './platformGame';

export type GameLocale = 'ca' | 'es' | 'en';
export const GAME_LOCALES: GameLocale[] = ['ca', 'es', 'en'];

export interface GameLanguage {
    name: string;          // as Steam writes it ("Catalan", "Spanish - Spain")
    text: boolean;
    audio: boolean;
    is_mod: boolean;       // exists thanks to a fan-made mod
    mod_url: string | null;
}

/** The languages Steam lists for a game: the names must match, they are what rules and Steam's own rows go by. */
export const STEAM_LANGUAGES: string[] = [
    'Arabic', 'Basque', 'Bulgarian', 'Catalan', 'Czech', 'Danish', 'Dutch', 'English', 'Finnish', 'French',
    'Galician', 'German', 'Greek', 'Hungarian', 'Indonesian', 'Italian', 'Japanese', 'Korean', 'Norwegian',
    'Polish', 'Portuguese - Brazil', 'Portuguese - Portugal', 'Romanian', 'Russian', 'Simplified Chinese',
    'Spanish - Latin America', 'Spanish - Spain', 'Swedish', 'Thai', 'Traditional Chinese', 'Turkish',
    'Ukrainian', 'Vietnamese',
];

export interface GameMedia {
    type: 'screenshot' | 'artwork' | 'video';
    source: 'steam' | 'igdb';
    name: string | null;
    thumb: string | null;
    url: string | null;
    youtube: string | null;
}

export interface GameListResponse {
    total: number;
    pageSize: number;
    offset: number;
    items: Game[];
}

export interface IgdbResult {
    igdb_id: number;
    name: string;
    year: number | null;
    cover: string | null;
    platforms: string[];
    game_id: number | null;
}

export interface DuplicateGroup {
    key: string;
    conflict: boolean;   // two of them share a platform: cannot be merged as they are
    games: DuplicateGame[];
}

export interface DuplicateGame {
    id: number;
    name: string;
    year: string | null;
    platforms: string[];
    icon?: string | null;
    logo?: string | null;
    cover?: string | null;
}

/** Which game's image stays, per field: 'source' = the one that goes away, otherwise the target's. */
export type MergeKeep = Partial<Record<'icon' | 'logo' | 'cover', 'source' | 'target'>>;

export interface IgdbLinkBatch {
    dry: boolean;
    matched: { game_id: number; name: string; igdb_id: number; via: 'steam' | 'name' }[];
    conflicts: { game_id: number; name: string; igdb_id: number; other_id: number; other_name: string }[];
    missing: { game_id: number; name: string }[];
    next: number | null;
}

export default class Game extends Model {

    id: number = 0;
    name: string = '';
    year: string = '';
    publisher: string = '';
    developer: string = '';
    hide: boolean = false;
    description: string = '';
    icon: string = '';
    logo: string = '';
    cover: string = '';
    client_icon: string = '';  // Steam's big transparent .ico (preferred by "now playing"); empty = none
    app_icon: string = '';   // the small square icon (Steam's), apart from the wide `icon`: what "now playing" shows
    is_manual: boolean = false;
    has_story_achievement: boolean = false; // a "story completed" achievement has been chosen (list only)
    achievements_count: number = 0;         // synced achievements (list only)
    platform_names: string[] = [];          // platforms the game is attached to (list only)
    sync_sources: string[] = [];            // stores the game has an id on: steam, psn, retroachievements (list only)

    // Per-locale name translations (only present after findById()).
    translations: Record<GameLocale, string> = { ca: '', es: '', en: '' };
    platforms: PlatformGame[] = [];
    languages: GameLanguage[] = [];
    genres: string[] = [];
    aliases: string[] = [];   // other names it is known by ("BioShock: Legacy Edition"); they only help to find the game

    // What the game page shows besides the basic data (only after findById()): the same for every source
    tags: string[] = [];
    media: GameMedia[] = [];
    descriptions: Record<string, string | null> = {};   // default (English) and translated ones
    igdb_id: number | null = null;
    igdb_rating: number | null = null;
    igdb_rating_count: number | null = null;
    igdb_synced_at: string | null = null;

    constructor(api?: any) {
        super();
        if (api) {
            const rest = { ...api };
            delete rest.translations;
            delete rest.platforms;
            delete rest.languages;
            delete rest.genres;
            delete rest.aliases;
            delete rest.tags;
            delete rest.media;
            delete rest.descriptions;
            this.import(rest);

            if (api.translations) {
                for (const locale of GAME_LOCALES) {
                    this.translations[locale] = api.translations[locale]?.name ?? '';
                }
            }
            this.genres = Array.isArray(api.genres) ? [...api.genres] : [];
            this.aliases = Array.isArray(api.aliases) ? [...api.aliases] : [];
            this.tags = Array.isArray(api.tags) ? [...api.tags] : [];
            this.media = Array.isArray(api.media) ? api.media : [];
            this.descriptions = api.descriptions ?? {};
            this.description = api.description ?? '';
            this.languages = (api.languages || []).map((l: any) => ({
                name: l.name, text: !!l.text, audio: !!l.audio, is_mod: !!l.is_mod, mod_url: l.mod_url || null,
            }));
            if (api.platforms) {
                this.platforms = api.platforms.map((p: any) => new PlatformGame(p));
            }
        }
    }

    static list(params: any = {}): Promise<GameListResponse> {
        return (http.get('/admin/games').data(params).promise() as Promise<any>)
            .then((res: any) => ({
                total: res.total,
                pageSize: res.pageSize,
                offset: res.offset,
                items: (res.items || []).map((g: any) => new Game(g)),
            }));
    }

    /** Names already used as developer/publisher, to reuse them (a new one is created by saving). */
    static suggestCredits(type: 'developer' | 'publisher', q: string): Promise<string[]> {
        return http.get('/admin/credits').data({ type, q }).promise() as Promise<string[]>;
    }

    static suggestGenres(q: string): Promise<string[]> {
        return http.get('/admin/genres').data({ q }).promise() as Promise<string[]>;
    }

    static findById(id: number | string): Promise<Game> {
        return (http.get(`/admin/games/${id}`).promise() as Promise<any>)
            .then((data: any) => new Game(data));
    }

    save(): Promise<any> {
        const payload: any = {
            name: this.name,
            year: this.year || null,
            publisher: this.publisher || null,
            developer: this.developer || null,
            hide: this.hide,
            app_icon: this.app_icon || null,
            client_icon: this.client_icon || null,
            description: this.description || null,
            genres: this.genres,
            aliases: this.aliases,
        };
        return !this.id
            ? http.post('/admin/games', payload).promise()
            : http.put(`/admin/games/${this.id}`, payload).promise();
    }

    delete(): Promise<any> {
        return http.delete(`/admin/games/${this.id}`).promise();
    }

    setTranslation(locale: GameLocale): Promise<any> {
        return http.put(`/admin/games/${this.id}/translations/${locale}`, { name: this.translations[locale] }).promise();
    }

    saveLanguages(): Promise<any> {
        return http.put(`/admin/games/${this.id}/languages`, { languages: this.languages }).promise();
    }

    uploadIcon(file: File): Promise<any> {
        return http.post(`/admin/games/${this.id}/icon`).data({ icon: file }).multipart().promise();
    }

    deleteIcon(): Promise<any> {
        return http.delete(`/admin/games/${this.id}/icon`).promise();
    }

    /** IGDB games matching a text, to import one into the catalog. game_id is set when the catalog already has it. */
    static searchIgdb(q: string): Promise<IgdbResult[]> {
        return http.get('/admin/games/igdb').data({ q }).promise() as Promise<IgdbResult[]>;
    }

    /** Adds an IGDB game to the catalog (or finds the one already there): resolves with its id. */
    static importIgdb(igdbId: number): Promise<{ id: number; existing: boolean }> {
        return http.post('/admin/games/igdb').data({ igdb_id: igdbId }).promise() as Promise<any>;
    }

    /** Links the game to the IGDB game picked by hand and reads its info right now. */
    static linkIgdb(id: number, igdbId: number): Promise<{ igdb_id: number }> {
        return http.post(`/admin/games/${id}/igdb`).data({ igdb_id: igdbId }).promise() as Promise<any>;
    }

    /** Spanish/English names IGDB has for games with an IGDB id: with dry only lists them, otherwise stores them. */
    static igdbNames(dry: boolean): Promise<{ dry: boolean, names: { game_id: number, name: string, locale: string, text: string }[] }> {
        return http.post('/admin/games/igdb-names').data({ dry: dry ? 1 : 0 }).promise();
    }

    /** One batch of the games without an IGDB id getting theirs (Steam by app id, the rest by exact name): call again with `next` until it is null. */
    static igdbLink(dry: boolean, afterId: number): Promise<IgdbLinkBatch> {
        return http.post('/admin/games/igdb-link').data({ dry: dry ? 1 : 0, after_id: afterId }).promise();
    }

    /** One batch of the games with an IGDB id whose time to beat was never read: call again with `next` until it is null. */
    static igdbTime(afterId: number): Promise<{ read: number; with_time: number; next: number | null }> {
        return http.post('/admin/games/igdb-time').data({ after_id: afterId }).promise();
    }

    /** Groups of games whose names only differ in punctuation, case or spaces. */
    static duplicates(): Promise<DuplicateGroup[]> {
        return http.get('/admin/games/duplicates').promise() as Promise<DuplicateGroup[]>;
    }

    /** The games of the group are different games (an original and its remake...): not suggested again. */
    static ignoreDuplicates(ids: number[]): Promise<any> {
        return http.post('/admin/games/duplicates/ignore').data({ ids }).promise();
    }

    /** Moves everything of `sourceId` to `targetId` (renaming it when a name is given) and deletes `sourceId`. */
    static merge(sourceId: number, targetId: number, name: string = '', keep: MergeKeep = {}): Promise<any> {
        return http.post('/admin/games/merge').data({ source_id: sourceId, target_id: targetId, name, keep }).promise();
    }

    /** Games added from IGDB that duplicate a Steam game: with dry only lists them, otherwise merges them. */
    static mergeIgdbDuplicates(dry: boolean): Promise<{ dry: boolean, merged: { duplicate_id: number, name: string, game_id: number, steam_appid: string }[] }> {
        return http.post('/admin/games/merge-igdb-duplicates').data({ dry: dry ? 1 : 0 }).promise();
    }

    /** Re-read the game's Steam info and images right now (no queue). */
    syncNow(): Promise<any> {
        return http.post(`/admin/games/${this.id}/sync`).promise();
    }

    /** Queue a re-read of the info of several games: Steam if they have it, else IGDB, and RetroAchievements too. */
    static syncInfo(ids: number[], source: 'auto' | 'steam' | 'igdb' = 'auto'): Promise<{ queued: number, steam: number, igdb: number, retroachievements: number, skipped: number, schemas: number }> {
        return http.post('/admin/games/sync-info').data({ ids, source }).promise();
    }

    /** Candidates in the Steam store for games without a Steam entry (nothing is saved). */
    static steamSuggest(ids: number[]): Promise<{ suggestions: SteamSuggestion[], skipped: number, failed: number }> {
        return http.post('/admin/games/steam-suggest').data({ ids }).promise() as Promise<any>;
    }

    /** Games of a public Steam profile that the catalog lacks (dry = only counts). */
    static importSteamProfile(profile: string, dry: boolean, played: boolean, limit: number): Promise<SteamImportResult> {
        return http.post('/admin/games/import-steam-profile').data({ profile, dry: dry ? 1 : 0, played: played ? 1 : 0, limit }).promise() as Promise<any>;
    }

    /** Keeps importing the games of those profiles by itself, in batches (start / stop / status). */
    static importSteamAuto(action: 'start' | 'stop' | 'status', profiles: string[] = [], played = true, batch = 500): Promise<{ running: boolean, profiles: number, batch: number, queued: number, waiting: number }> {
        return http.post('/admin/games/import-steam-auto').data({ action, profiles, played: played ? 1 : 0, batch }).promise() as Promise<any>;
    }

    /** Gives the game the Steam app the person confirmed. */
    static steamLink(id: number, appid: number): Promise<any> {
        return http.post(`/admin/games/${id}/steam-link`).data({ appid }).promise();
    }

    /** How many games lack each thing (same keys as the "missing" filter): the work left to fill in. */
    static pending(): Promise<Record<string, number>> {
        return http.get('/admin/games/pending').promise() as Promise<Record<string, number>>;
    }

    /** Every id matching the filters of the list (to tick them all, not only the page). */
    static listIds(params: any = {}): Promise<number[]> {
        return (http.get('/admin/games').data({ ...params, ids_only: 1 }).promise() as Promise<any>).then((r: any) => r.ids ?? []);
    }

    /** Fill in what the game lacks from one of its stores (steam, psn or retroachievements). */
    static syncSource(id: number, source: string): Promise<any> {
        return http.post(`/admin/games/${id}/sync/${source}`).promise();
    }

    uploadCover(file: File): Promise<any> {
        return http.post(`/admin/games/${this.id}/cover`).data({ cover: file }).multipart().promise();
    }

    deleteCover(): Promise<any> {
        return http.delete(`/admin/games/${this.id}/cover`).promise();
    }

    uploadLogo(file: File): Promise<any> {
        return http.post(`/admin/games/${this.id}/logo`).data({ logo: file }).multipart().promise();
    }

    deleteLogo(): Promise<any> {
        return http.delete(`/admin/games/${this.id}/logo`).promise();
    }
}

export interface SteamSuggestion {
    game_id: number;
    name: string;
    candidates: { appid: number, name: string, exact: boolean, taken_by: number | null }[];
}

export interface SteamImportResult {
    dry: boolean; steamid: string; total: number; known: number; rejected_before: number; already_queued: number;
    new: number; queued: number; sample: string[];
}
