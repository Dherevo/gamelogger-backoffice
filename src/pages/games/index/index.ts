import { App, AppTable, FormInput, IOption, PaginatorStructure, Store, Table, $t } from 'lib';
import { Component, Vue, toNative } from 'vue-facing-decorator';
import Game, { IgdbLinkBatch, SteamSuggestion, SteamImportResult } from '@/models/game';
import Platform from '@/models/platform';
import Message from 'primevue/message';
import SuggestInput from '@/components/suggest-input/suggest-input.vue';

// Filters the list sends to the API (anything else in table.filters, like URL state, is ignored).
const FILTER_KEYS = ['publisher', 'developer', 'year_from', 'year_to', 'hidden', 'source', 'story', 'achievements', 'platform_id', 'missing'];

// Names are shown as HTML in the select options
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] as string));

@Component({
    components: { AppTable, FormInput, Message, SuggestInput }
})
class GamesIndexPage extends Vue {

    table: Table = Table.create();
    message: string = Store.getSync('message');
    merging = false;

    // Toolbar: filters panel, visible-columns menu and tools menu
    filtersOpen = false;
    columnsOpen = false;
    toolsOpen = false;
    platformOptions: IOption[] = [];

    // Columns shown by default; the rest are enabled from the "Columns" menu (and remembered)
    readonly defaultColumns = ['name', 'year', 'platform_names', 'hide'];
    readonly columnsStorageKey = 'gamelogger.games.columns';

    closeMenus() {
        this.columnsOpen = false;
        this.toolsOpen = false;
    }

    toggleFilters() { this.filtersOpen = !this.filtersOpen; this.closeMenus(); }
    toggleColumns() { this.columnsOpen = !this.columnsOpen; this.toolsOpen = false; }
    toggleTools() { this.toolsOpen = !this.toolsOpen; this.columnsOpen = false; }

    runTool(action: () => void) {
        this.toolsOpen = false;
        action();
    }

    openDuplicates() {
        this.to('/game-duplicates');
    }

    get activeFilterCount(): number {
        return FILTER_KEYS.filter(k => {
            const v = this.table.filters[k];
            return v !== undefined && v !== null && v !== '';
        }).length;
    }

    applyFilters() {
        this.table.refresh();
    }

    private filterTimer: any = null;

    // Text filters with suggestions apply a moment after the last keystroke
    applyFiltersSoon() {
        clearTimeout(this.filterTimer);
        this.filterTimer = setTimeout(() => this.applyFilters(), 450);
    }

    suggestDevelopers = (q: string) => Game.suggestCredits('developer', q);
    suggestPublishers = (q: string) => Game.suggestCredits('publisher', q);

    sourceOptions(): IOption[] {
        return ['steam', 'psn', 'retroachievements', 'igdb', 'manual', 'no_steam', 'no_psn', 'no_retroachievements', 'no_igdb']
            .map(v => ({ value: v, content: $t(`game.filters.sources.${v}`) }));
    }

    /**
     * Platforms grouped by family: the family itself (value family:<name>, every console of it) followed by its
     * consoles, indented. Platforms alone in their family, or without one, are plain options.
     */
    groupedPlatforms(platforms: Platform[]): IOption[] {
        const families = new Map<string, Platform[]>();
        const alone: Platform[] = [];
        for (const p of platforms) {
            if (p.family) families.set(p.family, [...(families.get(p.family) ?? []), p]);
            else alone.push(p);
        }

        const out: { sort: string, options: IOption[] }[] = [];
        for (const [family, list] of families) {
            if (list.length === 1) {
                alone.push(list[0]);
                continue;
            }
            out.push({
                sort: family.toLowerCase(),
                options: [
                    { value: `family:${family}`, content: `<strong>${esc(family)}</strong> <small>(${esc($t('game.filters.allFamily'))})</small>` },
                    ...list.sort((a, b) => a.name.localeCompare(b.name))
                        .map(p => ({ value: String(p.id), content: `&nbsp;&nbsp;&nbsp;&nbsp;${esc(p.name)}` })),
                ],
            });
        }
        for (const p of alone) out.push({ sort: p.name.toLowerCase(), options: [{ value: String(p.id), content: `<strong>${esc(p.name)}</strong>` }] });

        return out.sort((a, b) => a.sort.localeCompare(b.sort)).flatMap(g => g.options);
    }

    clearFilters() {
        for (const key of FILTER_KEYS) delete this.table.filters[key];
        this.table.refresh();
    }

    setColumnVisible(col: any, visible: boolean) {
        col.visible = visible;
        this.saveColumns();
    }

    private saveColumns() {
        try {
            const visible = (this.table.columns as any[]).filter(col => col.visible !== false).map(col => col.name);
            localStorage.setItem(this.columnsStorageKey, JSON.stringify(visible));
        } catch { /* the choice just is not remembered */ }
    }

    private applySavedColumns() {
        let visible: string[] = this.defaultColumns;
        try {
            const saved = JSON.parse(localStorage.getItem(this.columnsStorageKey) ?? 'null');
            if (Array.isArray(saved)) visible = saved;
        } catch { /* use the defaults */ }

        for (const col of this.table.columns as any[]) col.visible = visible.includes(col.name);
    }

    // Lists the games added from IGDB that are really a Steam game, asks, and merges them
    mergeDuplicates() {
        if (this.merging) return;
        this.merging = true;

        Game.mergeIgdbDuplicates(true)
            .then(found => {
                if (!found.merged.length) {
                    App.notification($t('game.index.mergeNone')).setType('success').setTime(4000).show();
                    return null;
                }
                const list = found.merged.map(m => `#${m.duplicate_id} ${m.name} → #${m.game_id}`).join('<br>');
                return App.confirm(`${$t('game.index.mergeConfirm', { n: found.merged.length })}<br><br>${list}`)
                    .then((accepted: boolean) => accepted ? Game.mergeIgdbDuplicates(false) : null);
            })
            .then(done => {
                if (done) {
                    App.notification($t('game.index.mergeDone', { n: done.merged.length })).setType('success').setTime(5000).show();
                    this.table.refresh();
                }
            })
            .catch(() => App.notification($t('game.index.mergeError')).setType('error').setTime(5000).show())
            .finally(() => { this.merging = false; });
    }

    fetchingNames = false;

    // Lists the names IGDB has in Spanish/English for games without them, asks, and stores them
    fetchIgdbNames() {
        if (this.fetchingNames) return;
        this.fetchingNames = true;

        Game.igdbNames(true)
            .then(found => {
                if (!found.names.length) {
                    App.notification($t('game.index.namesNone')).setType('success').setTime(4000).show();
                    return null;
                }
                const list = found.names.slice(0, 40).map(n => '[' + n.locale + '] ' + n.name + ' → ' + n.text).join('<br>');
                const more = found.names.length > 40 ? '<br>…' : '';
                return App.confirm($t('game.index.namesConfirm', { n: found.names.length }) + '<br><br>' + list + more)
                    .then((accepted: boolean) => accepted ? Game.igdbNames(false) : null);
            })
            .then(done => {
                if (done) {
                    App.notification($t('game.index.namesDone', { n: done.names.length })).setType('success').setTime(5000).show();
                    this.table.refresh();
                }
            })
            .catch(() => App.notification($t('game.index.namesError')).setType('error').setTime(5000).show())
            .finally(() => { this.fetchingNames = false; });
    }

    linkingIgdb = false;
    linkedSoFar = 0;

    loadingTime = false;
    timeSoFar = 0;

    // Reads from IGDB how long the games with an IGDB id take to finish (once per game), batch after batch
    loadTimeToBeat() {
        if (this.loadingTime) return;
        this.loadingTime = true;
        this.timeSoFar = 0;
        let withTime = 0;
        const step = (after: number): Promise<void> =>
            Game.igdbTime(after).then(b => {
                withTime += b.with_time;
                this.timeSoFar += b.read;
                return b.next ? step(b.next) : undefined;
            });

        step(0)
            .then(() => App.notification($t('game.index.timeDone', { n: this.timeSoFar, withTime })).setType('success').setTime(6000).show())
            .catch(() => App.notification($t('game.index.timeError')).setType('error').setTime(5000).show())
            .finally(() => { this.loadingTime = false; });
    }

    // Goes through every batch of games without an IGDB id, collecting what the API finds
    private collectIgdbLinks(dry: boolean) {
        const all: IgdbLinkBatch = { dry, matched: [], conflicts: [], missing: [], next: null };
        const step = (after: number): Promise<IgdbLinkBatch> =>
            Game.igdbLink(dry, after).then(b => {
                all.matched.push(...b.matched);
                all.conflicts.push(...b.conflicts);
                all.missing.push(...b.missing);
                this.linkedSoFar = all.matched.length;
                return b.next ? step(b.next) : all;
            });
        return step(0);
    }

    // Looks every game without an IGDB id up (Steam by app id, the others by exact name), asks, and stores the ids.
    // The ones it does not find stay without: the "Without IGDB" origin filter lists them to do by hand.
    linkIgdbAll() {
        if (this.linkingIgdb) return;
        this.linkingIgdb = true;
        this.linkedSoFar = 0;

        this.collectIgdbLinks(true)
            .then(found => {
                if (!found.matched.length) {
                    App.notification($t('game.index.linkIgdbNone', { missing: found.missing.length, conflicts: found.conflicts.length })).setType('success').setTime(6000).show();
                    return null;
                }
                const steam = found.matched.filter(m => m.via === 'steam').length;
                const conflicts = found.conflicts.slice(0, 12)
                    .map(c => `#${c.game_id} ${c.name} = #${c.other_id} ${c.other_name}`).join('<br>');
                const text = $t('game.index.linkIgdbConfirm', {
                    n: found.matched.length, steam, name: found.matched.length - steam,
                    conflicts: found.conflicts.length, missing: found.missing.length,
                }) + (conflicts ? `<br><br>${$t('game.index.linkIgdbConflicts')}<br>${conflicts}${found.conflicts.length > 12 ? '<br>…' : ''}` : '');
                return App.confirm(text).then((accepted: boolean) => accepted ? this.collectIgdbLinks(false) : null);
            })
            .then(done => {
                if (done) {
                    App.notification($t('game.index.linkIgdbDone', { n: done.matched.length })).setType('success').setTime(6000).show();
                    this.table.refresh();
                }
            })
            .catch(() => App.notification($t('game.index.linkIgdbError')).setType('error').setTime(5000).show())
            .finally(() => { this.linkingIgdb = false; });
    }

    created() {
        this.loadPending();
        Store.clear('message');
        this.configureTable();
        this.table._useVisibility = false;
        this.applySavedColumns();

        // Platforms come from the API, so their filter options are filled once they are loaded.
        Platform.list()
            .then(platforms => { this.platformOptions = this.groupedPlatforms(platforms); })
            .catch(() => { /* the rest of the filters still work */ });
    }

    yesNo(): IOption[] {
        return [
            { value: '1', content: $t('generic.yes') },
            { value: '0', content: $t('generic.no') },
        ];
    }

    missingOptions(): IOption[] {
        return ['any', 'icon', 'logo', 'publisher', 'developer', 'year', 'genres', 'description', 'cover', 'tags']
            .map(field => ({ value: field, content: $t(`game.filters.missingOptions.${field}`) }));
    }

    configureTable() {
        this.table
            .gridlines()
            // Tick games to sync their info in one go
            .selectableAndBulkActions([
                { content: $t('game.index.bulkSync'), icon: 'prime/refresh', onClick: () => this.syncSelected('auto') },
                { content: $t('game.index.bulkSyncSteam'), icon: 'prime/refresh', onClick: () => this.syncSelected('steam') },
                { content: $t('game.index.bulkSyncIgdb'), icon: 'prime/refresh', onClick: () => this.syncSelected('igdb') },
                { content: $t('game.index.steamFind'), icon: 'prime/search', onClick: () => this.findSteam() },
            ])
            .fetch(resolve => {
                const params: any = {
                    ...this.filterParams(),
                    offset: this.table.offset,
                    pageSize: this.table.pageSize,
                };
                if (this.table.sort) {
                    params.sort_by = this.table.sort.by;
                    params.sort_order = this.table.sort.order.toLowerCase();
                }

                Game.list(params).then(response => {
                    this.total = response.total;
                    this.table.pagination({
                        resultsPerPage: response.pageSize,
                        totalResults: response.total,
                    });
                    resolve(response.items);
                });
            })
            .setColumns([
                { header: $t('game.labels.name'), name: 'name', sortable: true, width: 380, overflow: 'dots' },
                {
                    header: $t('game.labels.year'),
                    name: 'year',
                    sortable: true,
                    value: (item: Game) => item.year ? String(item.year).slice(0, 4) : '',
                },
                {
                    header: $t('game.labels.platforms'),
                    name: 'platform_names',
                    value: (item: Game) => (item.platform_names || []).join(', '),
                },
                {
                    header: $t('game.labels.hidden'),
                    name: 'hide',
                    sortable: true,
                    value: (item: Game) => item.hide ? $t('generic.yes') : $t('generic.no'),
                },
                { header: $t('game.labels.publisher'), name: 'publisher', sortable: true },
                { header: $t('game.labels.developer'), name: 'developer', sortable: true },
                {
                    header: $t('game.labels.achievements'),
                    name: 'achievements_count',
                    sortable: true,
                    value: (item: Game) => String(item.achievements_count ?? 0),
                },
                {
                    header: $t('game.labels.story'),
                    name: 'has_story_achievement',
                    sortable: true,
                    value: (item: Game) => item.has_story_achievement ? $t('generic.yes') : $t('generic.no'),
                },
                { header: '', name: 'actions', fixed: true, width: 200 },
            ])
            .paginator(
                PaginatorStructure.create()
                    .Text($t('backoffice.pagination', { first: '{first}', last: '{last}', totalRecords: '{totalRecords}' }))
                    .FirstPage().PrevPage().Numbers().NextPage().LastPage().PerPageSelector(),
                25
            );
    }

    // ---- Pending work: what the catalog still lacks, and the way to fill it in bulk ----

    readonly pendingKeys = ['any', 'icon', 'logo', 'cover', 'publisher', 'developer', 'year', 'genres', 'description', 'tags'];
    pending: Record<string, number> | null = null;
    total = 0;                       // games matching the current filters
    allIds: number[] = [];           // every id matching the filters, when "tick them all" was used
    allSignature = '';               // the filters those ids belong to
    selectingAll = false;
    syncingBulk = false;

    loadPending() {
        Game.pending().then(p => { this.pending = p; }).catch(() => { /* the card just shows no counts */ });
    }

    // The filters of the list as request parameters (without the page)
    filterParams(): any {
        const params: any = { search: this.table.filters.search };
        for (const key of FILTER_KEYS) {
            const value = this.table.filters[key];
            if (value !== undefined && value !== null && value !== '') params[key] = value;
        }
        return params;
    }

    // Shows the games lacking that thing (a second click goes back to all of them)
    setMissing(key: string) {
        this.table.filters.missing = this.table.filters.missing === key ? '' : key;
        this.table.selectedItems = [];
        this.table.refresh();
    }

    // The ids ticked "all of the filter" are only valid while the filters stay the same
    get allSelected(): boolean {
        return this.allIds.length > 0 && this.allSignature === JSON.stringify(this.filterParams());
    }

    get selectionCount(): number {
        return this.allSelected ? this.allIds.length : (this.table.selectedItems?.length ?? 0);
    }

    selectAllMatching() {
        if (this.selectingAll) return;
        this.selectingAll = true;
        const params = this.filterParams();
        Game.listIds(params)
            .then(ids => { this.allIds = ids; this.allSignature = JSON.stringify(params); })
            .catch(() => App.notification($t('game.index.bulkSyncError')).setType('error').setTime(5000).show())
            .finally(() => { this.selectingAll = false; });
    }

    clearSelection() {
        this.allIds = [];
        this.table.selectedItems = [];
    }

    // Queues the info sync of the ticked games (or of all the ones matching the filters): from Steam, from IGDB, or
    // whichever the game has (Steam, else IGDB). RetroAchievements is always searched too.
    syncSelected(source: 'auto' | 'steam' | 'igdb' = 'auto') {
        const ids = this.allSelected ? this.allIds : (this.table.selectedItems as Game[]).map(g => g.id);
        if (!ids.length || this.syncingBulk) return;

        App.confirm($t(`game.index.bulkSyncConfirm_${source}`, { n: ids.length }))
            .then(async (accepted: boolean) => {
                if (!accepted) return;
                this.syncingBulk = true;
                const total = { queued: 0, steam: 0, igdb: 0, retroachievements: 0, skipped: 0 };
                // The API takes 200 at a time
                for (let i = 0; i < ids.length; i += 200) {
                    const done = await Game.syncInfo(ids.slice(i, i + 200), source);
                    for (const k of Object.keys(total) as (keyof typeof total)[]) total[k] += done[k] ?? 0;
                }
                App.notification($t('game.index.bulkSyncDone', { n: total.queued, steam: total.steam, igdb: total.igdb, ra: total.retroachievements })
                    + (total.skipped ? ' ' + $t('game.index.bulkSyncSkipped', { n: total.skipped }) : ''))
                    .setType('success').setTime(8000).show();
                this.clearSelection();
                this.table.refresh();
                this.loadPending();
            })
            .catch(() => App.notification($t('game.index.bulkSyncError')).setType('error').setTime(5000).show())
            .finally(() => { this.syncingBulk = false; });
    }

    // ---- Import the games of a public Steam profile ----

    importOpen = false;
    importProfile = '';
    importPlayed = true;
    importLimit = 500;
    importResult: SteamImportResult | null = null;
    importing = false;

    auto: { running: boolean, profiles: number, batch: number, queued: number, waiting: number } | null = null;

    openImport() {
        this.importOpen = !this.importOpen;
        this.importResult = null;
        if (this.importOpen) this.refreshAuto();
    }

    // Profiles typed separated by spaces, commas or new lines
    get importProfiles(): string[] {
        return this.importProfile.split(/[\s,]+/).filter(Boolean);
    }

    refreshAuto() {
        Game.importSteamAuto('status').then(a => { this.auto = a; }).catch(() => { /* the card works without it */ });
    }

    startAuto() {
        if (!this.importProfiles.length || this.importing) return;
        App.confirm($t('game.index.autoConfirm', { n: this.importProfiles.length, batch: Number(this.importLimit) || 500 }))
            .then((ok: boolean) => {
                if (!ok) return;
                this.importing = true;
                return Game.importSteamAuto('start', this.importProfiles, this.importPlayed, Number(this.importLimit) || 500)
                    .then(a => { this.auto = a; App.notification($t('game.index.autoStarted')).setType('success').setTime(6000).show(); })
                    .catch(() => App.notification($t('game.index.importError')).setType('error').setTime(6000).show())
                    .finally(() => { this.importing = false; });
            });
    }

    stopAuto() {
        Game.importSteamAuto('stop').then(a => { this.auto = a; App.notification($t('game.index.autoStopped')).setType('success').setTime(5000).show(); });
    }

    runImport(dry: boolean) {
        if (!this.importProfiles.length || this.importing) return;
        const go = () => {
            this.importing = true;
            return Game.importSteamProfile(this.importProfiles[0], dry, this.importPlayed, Number(this.importLimit) || 0)
                .then(r => {
                    this.importResult = r;
                    if (!dry) App.notification($t('game.index.importQueued', { n: r.queued })).setType('success').setTime(7000).show();
                })
                .catch(() => App.notification($t('game.index.importError')).setType('error').setTime(6000).show())
                .finally(() => { this.importing = false; });
        };
        if (dry) return go();
        const n = Math.min(this.importResult?.new ?? 0, Number(this.importLimit) || Infinity);
        App.confirm($t('game.index.importConfirm', { n })).then((ok: boolean) => ok ? go() : null);
    }

    // ---- Games without Steam: the Steam store is searched by name and the person confirms each match ----

    steamProposals: SteamSuggestion[] = [];
    steamSearching = false;
    steamProgress = '';
    steamLinking: Record<number, boolean> = {};

    async findSteam() {
        const ids = this.allSelected ? this.allIds : (this.table.selectedItems as Game[]).map(g => g.id);
        if (!ids.length || this.steamSearching) return;

        this.steamSearching = true;
        this.steamProposals = [];
        let skipped = 0, failed = 0;
        try {
            // 10 at a time: the store search is slow and not meant for bulk use
            for (let i = 0; i < ids.length; i += 10) {
                this.steamProgress = `${Math.min(i + 10, ids.length)}/${ids.length}`;
                const r = await Game.steamSuggest(ids.slice(i, i + 10));
                skipped += r.skipped; failed += r.failed;
                this.steamProposals.push(...r.suggestions.filter(s => s.candidates.length));
            }
            App.notification($t('game.index.steamFound', { n: this.steamProposals.length, skipped, failed })).setType('success').setTime(7000).show();
        } catch {
            App.notification($t('game.index.steamError')).setType('error').setTime(5000).show();
        } finally {
            this.steamSearching = false;
            this.steamProgress = '';
        }
    }

    // The exact, free candidate of a proposal (the one that can be accepted without looking)
    exactCandidate(p: SteamSuggestion) {
        const exact = p.candidates.filter(c => c.exact && !c.taken_by);
        return exact.length === 1 ? exact[0] : null;
    }

    get exactCount(): number {
        return this.steamProposals.filter(p => this.exactCandidate(p)).length;
    }

    linkSteam(p: SteamSuggestion, appid: number): Promise<boolean> {
        this.steamLinking[p.game_id] = true;
        return Game.steamLink(p.game_id, appid)
            .then(() => { this.steamProposals = this.steamProposals.filter(x => x.game_id !== p.game_id); return true; })
            .catch(() => { App.notification($t('game.index.steamLinkError', { name: p.name })).setType('error').setTime(5000).show(); return false; })
            .finally(() => { this.steamLinking[p.game_id] = false; });
    }

    async linkAllExact() {
        const todo = this.steamProposals.map(p => ({ p, c: this.exactCandidate(p) })).filter(x => x.c);
        if (!todo.length) return;
        if (!(await App.confirm($t('game.index.steamLinkAllConfirm', { n: todo.length })))) return;
        let done = 0;
        for (const { p, c } of todo) if (await this.linkSteam(p, c!.appid)) done++;
        App.notification($t('game.index.steamLinked', { n: done })).setType('success').setTime(6000).show();
        this.table.refresh();
        this.loadPending();
    }

    discardProposal(p: SteamSuggestion) {
        this.steamProposals = this.steamProposals.filter(x => x.game_id !== p.game_id);
    }

    // One button per store the game has an id on: fills in the images and data it lacks from there
    syncing: Record<string, boolean> = {};

    syncLabel(source: string): string {
        return { steam: $t('game.index.syncSteam'), psn: $t('game.index.syncPsn'), retroachievements: $t('game.index.syncRa') }[source] ?? source;
    }

    // The store logo with a small "refresh" badge: it re-reads the game from there
    syncIcon(source: string): string {
        return { steam: 'gl/steam-sync', psn: 'gl/psn-sync', retroachievements: 'gl/ra-sync' }[source] ?? 'gl/steam-sync';
    }

    syncFrom(item: Game, source: string) {
        const key = item.id + source;
        if (this.syncing[key]) return;
        this.syncing[key] = true;

        Game.syncSource(item.id, source)
            .then(() => {
                App.notification($t('game.index.syncDone', { name: item.name })).setType('success').setTime(3000).show();
                this.table.refresh();
            })
            .catch(() => App.notification($t('game.index.syncError')).setType('error').setTime(5000).show())
            .finally(() => { this.syncing[key] = false; });
    }

    deleteGame(game: Game) {
        App.confirm(`<div class="flex-row gap10">
            <i class="pi pi-exclamation-triangle"></i>
            <div>${$t('game.modals.delete.text')}</div>
        </div>`, {
            title: $t('game.modals.delete.title'),
            cancelButton: { content: $t('generic.cancel'), class: 'primary-dark backoffice' },
            confirmButton: { content: $t('game.modals.delete.button'), class: 'danger', icon: 'prime/trash' },
        }).then((ok: boolean) => {
            if (ok) {
                game.delete()
                    .then(() => this.table.refresh())
                    .catch(error => {
                        const msg = error?.data?.error === 'game.has_library_entries'
                            ? $t('game.errors.hasLibraryEntries')
                            : $t('game.modals.delete.error');
                        App.notification(msg).setType('error').setTime(5000).show();
                    });
            }
        });
    }

}
export default toNative(GamesIndexPage);
