import { Component, Vue, toNative } from 'vue-facing-decorator';
import { App, FormInput, IOption, Loader, Validator, translate, $t } from 'lib';
import Game, { GAME_LOCALES, GameLocale, STEAM_LANGUAGES, IgdbResult } from '@/models/game';
import Platform from '@/models/platform';
import PlatformGame from '@/models/platformGame';
import Achievement, { RaPlatformMatches } from '@/models/achievement';
import GameImage, { GameImageItem } from '@/models/gameImage';
import GamesForm from '@/pages/games/form/form.vue';

@Component({
    components: { GamesForm, FormInput, Loader }
})
class GamesUpdatePage extends Vue {

    game: Game = new Game();
    validator: Validator = new Validator();
    saving: boolean = false;
    savingTranslations: boolean = false;
    loaded: boolean = false;

    // Translation languages, the one the backoffice is in first (Spanish when it is in none of them)
    get locales(): GameLocale[] {
        const current = translate.currentLanguage as GameLocale;
        const first: GameLocale = GAME_LOCALES.includes(current) ? current : 'es';
        return [first, ...GAME_LOCALES.filter(l => l !== first)];
    }

    newLanguage: string | null = null;
    savingLanguages: boolean = false;

    iconFile: File | null = null;
    logoFile: File | null = null;
    coverFile: File | null = null;

    allPlatforms: Platform[] = [];
    newPlatformId: number | null = null;
    newPlatformKey: string = '';
    addingPlatform: boolean = false;

    userImages: GameImageItem[] = [];
    deletingImage: number = 0;

    // Sections of the sheet
    tab: 'data' | 'platforms' | 'images' | 'languages' | 'content' | 'achievements' = 'data';
    imagesTab: 'game' | 'players' = 'game';
    achPlatformId: number = 0;                          // platform whose achievements are shown
    achievementCounts: Record<number, number> = {};     // achievements of each platform of the game

    achievements: Achievement[] = [];
    achievementsLoaded: boolean = false;
    achievementsTotal: number = 0;
    achievementsOffset: number = 0;
    achievementsPageSize: number = 20;
    expandedAchievements: Record<number, boolean> = {};
    savingAchievements: Record<number, boolean> = {};
    changingStory: Record<number, boolean> = {};
    syncingAchievements: boolean = false;
    syncingGame: boolean = false;

    // IGDB: search by name and pick by hand which game this is, then its info is read
    igdbOpen: boolean = false;
    igdbQuery: string = '';
    igdbResults: IgdbResult[] = [];
    igdbSearching: boolean = false;
    igdbSearched: boolean = false;
    igdbLinking: number = 0;   // igdb id being linked
    igdbManual: string = '';   // an IGDB id (or igdb.com/games/slug address is not supported: the id only)

    // RetroAchievements: matches per platform, picked by hand before importing
    raOpen: boolean = false;
    raLoading: boolean = false;
    raManual: string = '';   // a RetroAchievements game id or address typed by hand
    raImporting: number = 0;   // id of the RetroAchievements game being imported
    raMatches: RaPlatformMatches[] = [];

    created() {
        const id = (this as any).$route?.params?.id as string;
        if (!id) { this.to('/games'); return; }

        // The icon/logo FormInput widgets only read their initial `:src` once,
        // in their own created() hook — they don't react to it changing later.
        // So the game (and its icon/logo URLs) must be fully loaded BEFORE this
        // page's template mounts them, or the existing image preview never shows.
        Game.findById(id)
            .then(g => { this.game = g; this.loaded = true; this.loadUserImages(); this.initAchievements(); })
            .catch(() => this.to('/games'));

        Platform.list()
            .then(items => { this.allPlatforms = items; })
            .catch(() => { this.allPlatforms = []; });

    }

    get tabs(): { key: string, count?: number }[] {
        const total = Object.values(this.achievementCounts).reduce((sum, n) => sum + n, 0);
        return [
            { key: 'data' },
            { key: 'platforms', count: this.game.platforms.length },
            { key: 'images', count: this.userImages.length },
            { key: 'languages', count: this.game.languages.length },
            { key: 'content', count: this.game.media.length },
            { key: 'achievements', count: total },
        ];
    }

    isSteam(pg?: PlatformGame): boolean {
        return !!pg && pg.name.toLowerCase() === 'steam';
    }

    get currentPlatform(): PlatformGame | undefined {
        return this.game.platforms.find(p => p.id === this.achPlatformId);
    }

    /** RetroAchievements matches shown for the platform of the open sub-tab only. */
    get platformRaMatches(): RaPlatformMatches[] {
        const name = this.currentPlatform?.name;
        return this.raMatches.filter(m => m.platform === name);
    }

    /** Reads how many achievements each platform has and opens the first one that has some. */
    initAchievements() {
        const platforms = this.game.platforms;
        if (!platforms.length) { this.achievementsLoaded = true; return; }

        Achievement.listForGame(this.game.id, { pageSize: 1 })
            .then(res => {
                this.achievementCounts = res.by_platform;
                this.achPlatformId = (platforms.find(p => (res.by_platform[p.id] ?? 0) > 0) ?? platforms[0]).id;
            })
            .catch(() => { this.achPlatformId = platforms[0].id; })
            .finally(() => this.loadAchievements());
    }

    selectAchPlatform(id: number) {
        if (this.achPlatformId === id) return;
        this.achPlatformId = id;
        this.achievementsOffset = 0;
        this.raOpen = false;
        this.loadAchievements();
    }

    get achievementsPage(): number {
        return Math.floor(this.achievementsOffset / this.achievementsPageSize) + 1;
    }

    get achievementsTotalPages(): number {
        return Math.max(1, Math.ceil(this.achievementsTotal / this.achievementsPageSize));
    }

    loadAchievements() {
        this.achievementsLoaded = false;
        Achievement.listForGame(this.game.id || (this as any).$route?.params?.id, {
            offset: this.achievementsOffset,
            pageSize: this.achievementsPageSize,
            platform_id: this.achPlatformId || undefined,
        })
            .then(res => {
                this.achievementCounts = res.by_platform;
                this.achievements = res.items;
                this.achievementsTotal = res.total;
                this.achievementsOffset = res.offset;
                this.achievementsPageSize = res.pageSize;
            })
            .catch(() => { this.achievements = []; this.achievementsTotal = 0; })
            .finally(() => { this.achievementsLoaded = true; });
    }

    prevAchievementsPage() {
        if (this.achievementsOffset <= 0) return;
        this.achievementsOffset = Math.max(0, this.achievementsOffset - this.achievementsPageSize);
        this.loadAchievements();
    }

    nextAchievementsPage() {
        if (this.achievementsOffset + this.achievementsPageSize >= this.achievementsTotal) return;
        this.achievementsOffset += this.achievementsPageSize;
        this.loadAchievements();
    }

    get availablePlatforms(): IOption[] {
        const attached = new Set(this.game.platforms.map(p => p.id));
        return this.allPlatforms
            .filter(p => !attached.has(p.id))
            .map(p => ({ value: p.id, content: p.name }));
    }

    // --- Base fields ---
    save() {
        if (this.saving) return;
        if (this.validator.validate(this.game)) {
            this.saving = true;
            this.game.save()
                .then(() => App.notification($t('game.update.notifications.success')).setType('success').setTime(3000).show())
                .catch(() => App.notification($t('game.update.notifications.error')).setType('error').setTime(5000).show())
                .finally(() => { this.saving = false; });
        }
    }

    // --- Translations ---
    saveTranslations() {
        if (this.savingTranslations) return;
        this.savingTranslations = true;
        Promise.all(this.translatedLocales.map(locale => this.game.setTranslation(locale)))
            .then(() => App.notification($t('game.translations.notifications.success')).setType('success').setTime(3000).show())
            .catch(() => App.notification($t('game.translations.notifications.error')).setType('error').setTime(5000).show())
            .finally(() => { this.savingTranslations = false; });
    }

    // --- Languages ---
    get availableLanguages(): IOption[] {
        const used = new Set(this.game.languages.map(l => l.name));
        return STEAM_LANGUAGES.filter(n => !used.has(n)).map(n => ({ value: n, content: n }));
    }

    addLanguage() {
        if (!this.newLanguage) return;
        this.game.languages.push({ name: this.newLanguage, text: true, audio: false, is_mod: false, mod_url: null });
        this.newLanguage = null;
    }

    removeLanguage(index: number) {
        this.game.languages.splice(index, 1);
    }

    saveLanguages() {
        if (this.savingLanguages) return;
        this.savingLanguages = true;
        this.game.saveLanguages()
            .then(() => App.notification($t('game.languages.notifications.success')).setType('success').setTime(3000).show())
            .catch((error: any) => {
                const msg = error?.data?.error === 'languages.invalid_url'
                    ? $t('game.languages.errors.url')
                    : $t('game.languages.notifications.error');
                App.notification(msg).setType('error').setTime(5000).show();
            })
            .finally(() => { this.savingLanguages = false; });
    }

    // --- Icon / Logo ---
    onIconChange(file: File | null) {
        if (!file) {
            this.game.deleteIcon()
                .then((res: any) => { this.game.icon = res?.icon || ''; })
                .catch(() => App.notification($t('game.images.notifications.error')).setType('error').setTime(5000).show());
            return;
        }
        this.game.uploadIcon(file)
            .then((res: any) => {
                this.game.icon = res?.icon || '';
                App.notification($t('game.images.notifications.success')).setType('success').setTime(3000).show();
            })
            .catch(() => App.notification($t('game.images.notifications.error')).setType('error').setTime(5000).show());
    }

    onCoverChange(file: File | null) {
        if (!file) {
            this.game.deleteCover()
                .then((res: any) => { this.game.cover = res?.cover || ''; })
                .catch(() => App.notification($t('game.images.notifications.error')).setType('error').setTime(5000).show());
            return;
        }
        this.game.uploadCover(file)
            .then((res: any) => {
                this.game.cover = res?.cover || '';
                App.notification($t('game.images.notifications.success')).setType('success').setTime(3000).show();
            })
            .catch(() => App.notification($t('game.images.notifications.error')).setType('error').setTime(5000).show());
    }

    onLogoChange(file: File | null) {
        if (!file) {
            this.game.deleteLogo()
                .then((res: any) => { this.game.logo = res?.logo || ''; })
                .catch(() => App.notification($t('game.images.notifications.error')).setType('error').setTime(5000).show());
            return;
        }
        this.game.uploadLogo(file)
            .then((res: any) => {
                this.game.logo = res?.logo || '';
                App.notification($t('game.images.notifications.success')).setType('success').setTime(3000).show();
            })
            .catch(() => App.notification($t('game.images.notifications.error')).setType('error').setTime(5000).show());
    }

    // --- Platforms ---
    reloadPlatforms() {
        return Game.findById(this.game.id)
            .then(fresh => {
                this.game.platforms = fresh.platforms;
                // A platform was added (or the open one removed): the achievements sub-tab follows
                if (!this.currentPlatform) this.initAchievements();
            });
    }

    // Stores that can re-read the game from their side: Steam (platform 1), PlayStation and RetroAchievements (by key)
    syncSourceOf(pg: PlatformGame): string | null {
        if (pg.key.startsWith('ra:')) return 'retroachievements';
        if (pg.key.startsWith('psn:')) return 'psn';
        return pg.id === 1 ? 'steam' : null;
    }

    syncingPlatform: string = '';

    syncPlatform(pg: PlatformGame) {
        const source = this.syncSourceOf(pg);
        if (!source || this.syncingPlatform) return;
        this.syncingPlatform = source;
        Game.syncSource(this.game.id, source)
            .then(() => {
                App.notification($t('game.index.syncDone', { name: this.game.name })).setType('success').setTime(3000).show();
                // The image widgets only read their src once: remount the page with the fresh game
                this.loaded = false;
                return Game.findById(this.game.id)
                    .then(g => { this.game = g; })
                    .finally(() => { this.loaded = true; });
            })
            .catch(() => App.notification($t('game.index.syncError')).setType('error').setTime(5000).show())
            .finally(() => { this.syncingPlatform = ''; });
    }

    addPlatform() {
        if (this.addingPlatform) return;
        if (!this.newPlatformId) return;
        this.addingPlatform = true;
        PlatformGame.attach(this.game.id, this.newPlatformId, this.newPlatformKey.trim())
            .then(() => {
                this.newPlatformId = null;
                this.newPlatformKey = '';
                return this.reloadPlatforms();
            })
            .catch(error => {
                const msg = error?.data?.error === 'platform_game.key_taken'
                    ? $t('game.platforms.errors.keyTaken')
                    : $t('game.platforms.errors.add');
                App.notification(msg).setType('error').setTime(5000).show();
            })
            .finally(() => { this.addingPlatform = false; });
    }

    removePlatform(pg: PlatformGame) {
        App.confirm(`<div class="flex-row gap10">
            <i class="pi pi-exclamation-triangle"></i>
            <div>${$t('game.platforms.modals.remove.text', { name: pg.name })}</div>
        </div>`, {
            title: $t('game.platforms.modals.remove.title'),
            cancelButton: { content: $t('generic.cancel'), class: 'primary-dark backoffice' },
            confirmButton: { content: $t('game.platforms.modals.remove.button'), class: 'danger', icon: 'prime/trash' },
        }).then((ok: boolean) => {
            if (!ok) return;
            pg.detach(this.game.id)
                .then(() => this.reloadPlatforms())
                .catch(error => {
                    const msg = error?.data?.error === 'platform_game.has_library_entries'
                        ? $t('game.platforms.errors.hasLibraryEntries')
                        : $t('game.platforms.errors.remove');
                    App.notification(msg).setType('error').setTime(5000).show();
                });
        });
    }

    // --- Sync now ---
    // Custom posters / horizontal images / logos users uploaded for this game
    loadUserImages() {
        GameImage.list({ game_id: this.game.id, pageSize: 100 })
            .then(response => { this.userImages = response.items; })
            .catch(() => { this.userImages = []; });
    }

    deleteUserImage(image: GameImageItem) {
        App.confirm(`<div class="flex-row gap10">
            <i class="pi pi-exclamation-triangle"></i>
            <div>${$t('gameImage.delete.text')}</div>
        </div>`, {
            title: $t('gameImage.delete.title'),
            cancelButton: { content: $t('generic.cancel'), class: 'primary-dark backoffice' },
            confirmButton: { content: $t('gameImage.delete.button'), class: 'danger', icon: 'prime/trash' },
        }).then((ok: boolean) => {
            if (!ok) return;
            this.deletingImage = image.id;
            GameImage.delete(image.id)
                .then(() => { this.userImages = this.userImages.filter(i => i.id !== image.id); })
                .catch(() => App.notification($t('gameImage.delete.error')).setType('error').setTime(5000).show())
                .finally(() => { this.deletingImage = 0; });
        });
    }

    /** Refresh the game's info and images from Steam right now, skipping the queue. */
    syncGameNow() {
        if (this.syncingGame) return;
        this.syncingGame = true;
        this.game.syncNow()
            .then(() => {
                App.notification($t('game.images.sync.notifications.success')).setType('success').setTime(4000).show();
                // The image widgets only read their src once: remount the page with the fresh game.
                this.loaded = false;
                return Game.findById(this.game.id)
                    .then(g => { this.game = g; })
                    .finally(() => { this.loaded = true; });
            })
            .catch(error => {
                const msg = error?.data?.error === 'game.no_steam'
                    ? $t('game.images.sync.errors.noSteam')
                    : $t('game.images.sync.errors.generic');
                App.notification(msg).setType('error').setTime(5000).show();
            })
            .finally(() => { this.syncingGame = false; });
    }

    // --- Achievements ---
    /** Import the game's achievement list from Steam (it is missing for games nobody has played). */
    syncAchievementsFromSteam() {
        if (this.syncingAchievements) return;
        this.syncingAchievements = true;
        Achievement.syncFromSteam(this.game.id)
            .then(res => {
                App.notification($t('game.achievements.sync.notifications.success', { added: res.added, total: res.total }))
                    .setType('success').setTime(4000).show();
                this.achievementsOffset = 0;
                this.loadAchievements();
            })
            .catch(error => {
                const msg = error?.data?.error === 'game.no_steam'
                    ? $t('game.achievements.sync.errors.noSteam')
                    : $t('game.achievements.sync.errors.generic');
                App.notification(msg).setType('error').setTime(5000).show();
            })
            .finally(() => { this.syncingAchievements = false; });
    }

    openIgdb() {
        this.igdbOpen = true;
        this.igdbQuery = this.game.name;
        this.igdbResults = [];
        this.igdbSearched = false;
        this.searchIgdb();
    }

    searchIgdb() {
        const q = this.igdbQuery.trim();
        if (q.length < 3 || this.igdbSearching) return;
        this.igdbSearching = true;
        Game.searchIgdb(q)
            .then(results => { this.igdbResults = results; this.igdbSearched = true; })
            .catch(() => App.notification($t('game.igdb.errors.search')).setType('error').setTime(5000).show())
            .finally(() => { this.igdbSearching = false; });
    }

    linkIgdbManual() {
        const id = Number(this.igdbManual.trim());
        if (!id) { App.notification($t('game.content.sync.invalidId')).setType('error').setTime(5000).show(); return; }
        this.linkIgdb(id);
    }

    /** Links this game to the chosen IGDB game and reads it: what was empty is filled in. */
    linkIgdb(igdbId: number) {
        if (this.igdbLinking) return;
        this.igdbLinking = igdbId;
        Game.linkIgdb(this.game.id, igdbId)
            .then(() => Game.findById(this.game.id))
            .then(fresh => {
                const g = this.game;
                Object.assign(g, {
                    igdb_id: fresh.igdb_id, igdb_rating: fresh.igdb_rating, igdb_rating_count: fresh.igdb_rating_count,
                    igdb_synced_at: fresh.igdb_synced_at, descriptions: fresh.descriptions, tags: fresh.tags, media: fresh.media,
                    genres: fresh.genres, aliases: fresh.aliases, languages: fresh.languages, developer: fresh.developer, publisher: fresh.publisher, year: fresh.year,
                });
                if (!g.description) g.description = fresh.description;
                this.igdbOpen = false;
                App.notification($t('game.content.sync.done')).setType('success').setTime(4000).show();
            })
            .catch(error => {
                const code = error?.data?.error;
                const msg = code === 'igdb.already_used' ? (error?.data?.message ?? $t('game.content.sync.alreadyUsed'))
                    : code === 'igdb.not_found' ? $t('game.content.sync.notFound')
                    : $t('game.content.sync.error');
                App.notification(msg).setType('error').setTime(6000).show();
            })
            .finally(() => { this.igdbLinking = 0; });
    }

    /** Looks for this game on RetroAchievements (for the consoles it has) and lists what it finds to pick from. */
    openRetroAchievements() {
        if (this.raLoading) return;
        this.raOpen = true;
        this.raLoading = true;
        this.raMatches = [];
        Achievement.searchRetroAchievements(this.game.id)
            .then(matches => { this.raMatches = matches; })
            .catch(error => {
                const code = error?.data?.error;
                App.notification(code === 'ra.not_configured' ? $t('game.achievements.ra.errors.notConfigured') : $t('game.achievements.ra.errors.generic'))
                    .setType('error').setTime(5000).show();
                this.raOpen = false;
            })
            .finally(() => { this.raLoading = false; });
    }

    /** For when the search finds nothing: the id (or the retroachievements.org/game/ID address) typed by hand, into the open platform. */
    importRetroAchievementsManual() {
        const id = Number((this.raManual.match(/game\/(\d+)/) ?? this.raManual.match(/^\s*(\d+)\s*$/))?.[1]);
        if (!id || !this.currentPlatform) {
            App.notification($t('game.achievements.ra.errors.invalidId')).setType('error').setTime(5000).show();
            return;
        }
        this.importRetroAchievements(this.currentPlatform.id, id);
    }

    importRetroAchievements(platformGameId: number, raGameId: number) {
        if (this.raImporting) return;
        this.raImporting = raGameId;
        Achievement.importRetroAchievements(this.game.id, platformGameId, raGameId)
            .then(res => {
                App.notification($t('game.achievements.ra.imported', { added: res.added, total: res.total })).setType('success').setTime(4000).show();
                this.raOpen = false;
                this.achievementsOffset = 0;
                this.loadAchievements();
            })
            .catch(error => {
                const code = error?.data?.error;
                const msg = code === 'ra.already_used' ? $t('game.achievements.ra.errors.alreadyUsed')
                    : code === 'ra.no_achievements' ? $t('game.achievements.ra.errors.none')
                    : $t('game.achievements.ra.errors.generic');
                App.notification(msg).setType('error').setTime(5000).show();
            })
            .finally(() => { this.raImporting = 0; });
    }

    /** Languages names and achievements are translated to: the default text (the one synced from the platform) already is English */
    get translatedLocales(): GameLocale[] {
        return this.locales.filter(l => l !== 'en');
    }

    /** Platforms of this game that already have a "story completed" achievement chosen. */
    get storyPlatforms(): PlatformGame[] {
        return this.game.platforms.filter(p => p.story_achievement);
    }

    toggleStory(a: Achievement) {
        if (this.changingStory[a.id]) return;
        const marking = !a.is_story_completion;
        if (!marking) { this.applyStory(a, false); return; }

        // Marking has effects on players (those who already have it get the game as completed), so confirm.
        App.confirm(`<div class="flex-row gap10">
            <i class="pi pi-info-circle"></i>
            <div>${$t('game.achievements.story.modals.mark.text', { title: a.title || a.name })}</div>
        </div>`, {
            title: $t('game.achievements.story.modals.mark.title'),
            cancelButton: { content: $t('generic.cancel'), class: 'primary-dark backoffice' },
            confirmButton: { content: $t('game.achievements.story.modals.mark.button'), class: 'primary', icon: 'prime/check' },
        }).then((ok: boolean) => { if (ok) this.applyStory(a, true); });
    }

    /** Unmark the story achievement from the summary line (it may be on another page of the list). */
    unmarkStory(pg: PlatformGame) {
        if (!pg.story_achievement) return;
        this.applyStory(new Achievement({ id: pg.story_achievement.id }), false);
    }

    private applyStory(a: Achievement, marking: boolean) {
        this.changingStory[a.id] = true;
        a.setStoryCompletion(marking)
            .then((res: any) => {
                const message = marking
                    ? $t('game.achievements.story.notifications.marked', { count: res?.users_marked ?? 0 })
                    : $t('game.achievements.story.notifications.unmarked');
                App.notification(message).setType('success').setTime(4000).show();
                // Marking one unmarks the previous one, which may be on another page: reload both.
                this.loadAchievements();
                return this.reloadPlatforms();
            })
            .catch(() => App.notification($t('game.achievements.story.notifications.error')).setType('error').setTime(5000).show())
            .finally(() => { this.changingStory[a.id] = false; });
    }

    toggleAchievement(a: Achievement) {
        this.expandedAchievements[a.id] = !this.expandedAchievements[a.id];
    }

    saveAchievement(a: Achievement) {
        if (this.savingAchievements[a.id]) return;
        this.savingAchievements[a.id] = true;

        const requests: Promise<any>[] = [a.save()];
        if (this.expandedAchievements[a.id]) {
            requests.push(...this.translatedLocales.map(locale => a.setTranslation(locale)));
        }

        Promise.all(requests)
            .then(() => App.notification($t('game.achievements.notifications.success')).setType('success').setTime(3000).show())
            .catch(() => App.notification($t('game.achievements.notifications.error')).setType('error').setTime(5000).show())
            .finally(() => { this.savingAchievements[a.id] = false; });
    }

}
export default toNative(GamesUpdatePage);