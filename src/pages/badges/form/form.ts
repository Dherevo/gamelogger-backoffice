import { Component, Vue, toNative, Prop } from 'vue-facing-decorator';
import { FormInput, $t, App } from 'lib';
import Badge, { BadgeLevel, BadgeMetric, BADGE_LOCALES, BadgeLocale, COUNTED_GAMES_METRICS, GAMES_METRICS, PLATFORM_METRICS } from '@/models/badge';
import Game from '@/models/game';
import Platform from '@/models/platform';

const MAX_IMAGE = 2 * 1024 * 1024;

@Component({
    components: { FormInput }
})
class BadgesFormComponent extends Vue {

    @Prop
    badge: Badge = new Badge();

    readonly locales = BADGE_LOCALES;
    locale: BadgeLocale = 'ca';
    metrics: BadgeMetric[] = [];
    platforms: Platform[] = [];
    pickingIndex = -1;
    imageError = '';

    // The optional list of games of the badge: searched by name (waits for the typing to stop)
    query = '';
    results: { id: number; name: string; icon: string | null; meta: string }[] = [];
    searching = false;
    private searchTimer: ReturnType<typeof setTimeout> | undefined;

    created() {
        Badge.metrics().then(m => { this.metrics = m; }).catch(() => { /* the select stays empty */ });
        Platform.list().then(p => { this.platforms = p; }).catch(() => { /* no platform filter */ });
    }

    // What the API says about a metric; the constants stand in until /admin/badges/metrics answers
    private info(metric: string): { platform_filter: boolean; games_filter: boolean } {
        const m = this.metrics.find(x => x.metric === metric);
        return m ?? { platform_filter: PLATFORM_METRICS.includes(metric), games_filter: GAMES_METRICS.includes(metric) };
    }

    // The platform filter and the list of games show up when some level uses a metric that needs them
    get platformFilter(): boolean {
        return this.badge.levels.some(l => l.metric && this.info(l.metric).platform_filter);
    }

    get gamesFilter(): boolean {
        return this.badge.levels.some(l => l.metric && this.info(l.metric).games_filter);
    }

    // Changing or removing a level's metric drops what no level needs any more
    tidy() {
        if (!this.platformFilter) this.badge.platform_ids = [];
        if (!this.gamesFilter) this.badge.games = [];
    }

    togglePlatform(id: number) {
        const ids = this.badge.platform_ids;
        this.badge.platform_ids = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id];
    }

    typed() {
        clearTimeout(this.searchTimer);
        const q = this.query.trim();
        if (q.length < 2) { this.results = []; return; }
        this.searchTimer = setTimeout(() => {
            this.searching = true;
            Game.list({ search: q, pageSize: 15, sort_by: 'name', sort_order: 'asc' })
                .then(r => {
                    this.results = r.items.map(g => ({
                        id: g.id, name: g.name, icon: g.cover || g.icon || null,
                        meta: [g.year || '', (g.platform_names ?? []).join(', ')].filter(Boolean).join(' · '),
                    }));
                })
                .catch(() => App.notification($t('badges.games.error')).setType('error').setTime(5000).show())
                .finally(() => { this.searching = false; });
        }, 300);
    }

    hasGame(id: number): boolean {
        return this.badge.games.some(g => g.id === id);
    }

    addGame(r: { id: number; name: string; icon: string | null }) {
        if (this.hasGame(r.id)) return;
        this.badge.games.push({ id: r.id, name: r.name, icon: r.icon });
    }

    removeGame(index: number) {
        this.badge.games.splice(index, 1);
    }

    moveGame(index: number, delta: number) {
        const to = index + delta;
        if (to < 0 || to >= this.badge.games.length) return;
        const [game] = this.badge.games.splice(index, 1);
        this.badge.games.splice(to, 0, game);
    }

    addLevel() {
        const last = this.badge.levels[this.badge.levels.length - 1];
        const level = new BadgeLevel();
        level.metric = last?.metric || 'completed_games';
        level.target = last?.target ? Number(last.target) + 1 : 1;
        this.badge.levels.push(level);
    }

    // A saved level with winners takes what they earned with it: asks first
    removeLevel(index: number) {
        const level = this.badge.levels[index];
        const drop = () => {
            if (level.preview) URL.revokeObjectURL(level.preview);
            this.badge.levels.splice(this.badge.levels.indexOf(level), 1);
            this.tidy();
        };
        if (!level.users) { drop(); return; }

        App.confirm(`<div class="flex-row gap10">
            <i class="pi pi-exclamation-triangle"></i>
            <div>${$t('badges.level.removeWarning')}</div>
        </div>`, {
            title: $t('badges.level.removeTitle'),
            cancelButton: { content: $t('generic.cancel'), class: 'primary-dark backoffice' },
            confirmButton: { content: $t('generic.delete'), class: 'danger', icon: 'prime/trash' },
        }).then((ok: boolean) => { if (ok) drop(); });
    }

    move(index: number, delta: number) {
        const to = index + delta;
        if (to < 0 || to >= this.badge.levels.length) return;
        const [level] = this.badge.levels.splice(index, 1);
        this.badge.levels.splice(to, 0, level);
    }

    // Targets grow among the levels with the same metric, and with a list of games a level cannot ask for more games than the list has
    invalidTarget(index: number): boolean {
        const level = this.badge.levels[index];
        const target = Number(level.target);
        if (!target || target < 1) return true;
        if (this.targetTooHigh(index)) return true;
        const before = this.badge.levels.slice(0, index).filter(l => l.metric === level.metric);
        return before.length > 0 && target <= Math.max(...before.map(l => Number(l.target)));
    }

    targetTooHigh(index: number): boolean {
        const level = this.badge.levels[index];
        return this.badge.games.length > 0 && COUNTED_GAMES_METRICS.includes(level.metric) && Number(level.target) > this.badge.games.length;
    }

    pickImage(index: number) {
        this.pickingIndex = index;
        (this.$refs.imageFile as HTMLInputElement).click();
    }

    onImage(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        this.imageError = '';
        const level = this.badge.levels[this.pickingIndex];
        if (!file || !level) return;
        if (!file.type.startsWith('image/')) { this.imageError = $t('badges.errors.image_invalid'); return; }
        if (file.size > MAX_IMAGE) { this.imageError = $t('badges.errors.image_too_large'); return; }

        if (level.preview) URL.revokeObjectURL(level.preview);
        level.file = file;
        level.preview = URL.createObjectURL(file);
        level.removeImage = false;
    }

    removeImage(level: BadgeLevel) {
        if (level.preview) URL.revokeObjectURL(level.preview);
        level.file = null;
        level.preview = null;
        level.removeImage = !!level.image;
    }

    beforeUnmount() {
        clearTimeout(this.searchTimer);
        this.badge.levels.forEach(l => { if (l.preview) URL.revokeObjectURL(l.preview); });
    }

}
export default toNative(BadgesFormComponent);
