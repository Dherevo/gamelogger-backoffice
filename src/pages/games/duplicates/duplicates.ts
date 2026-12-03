import { App, $t } from 'lib';
import { Component, Vue, toNative } from 'vue-facing-decorator';
import Game, { DuplicateGame, DuplicateGroup, MergeKeep } from '@/models/game';

const MANUAL = 'manual';

@Component({})
class GamesDuplicatesPage extends Vue {

    groups: DuplicateGroup[] = [];
    loading = true;
    busy = false;
    // group key -> id of the game that stays / name it gets (empty = keeps its own) / id of the game whose images stay
    target: Record<string, number> = {};
    newName: Record<string, string> = {};
    imagesFrom: Record<string, number> = {};

    // Merge by hand: two games searched by name
    query: string[] = ['', ''];
    results: DuplicateGame[][] = [[], []];
    picked: (DuplicateGame | null)[] = [null, null];
    private timers: any[] = [null, null];

    created() {
        this.load();
    }

    load() {
        this.loading = true;
        Game.duplicates()
            .then(groups => {
                this.groups = groups;
                for (const g of groups) {
                    if (!this.target[g.key]) this.target[g.key] = g.games[0].id;
                }
            })
            .catch(() => App.notification($t('game.duplicates.error')).setType('error').setTime(5000).show())
            .finally(() => { this.loading = false; });
    }

    /** The suggested groups plus, once two games are picked, the one made by hand (first). */
    get shown(): DuplicateGroup[] {
        const [a, b] = this.picked;
        if (!a || !b || a.id === b.id) return this.groups;
        return [{ key: MANUAL, conflict: this.sharePlatform(a, b), games: [a, b] }, ...this.groups];
    }

    sharePlatform(a: DuplicateGame, b: DuplicateGame) {
        return a.platforms.some(p => b.platforms.includes(p));
    }

    targetOf(g: DuplicateGroup) {
        return g.games.find(x => x.id === this.target[g.key]) ?? g.games[0];
    }

    setTarget(g: DuplicateGroup, id: number) {
        this.target[g.key] = id;
    }

    imagesOf(g: DuplicateGroup): number {
        const id = this.imagesFrom[g.key];
        return g.games.some(x => x.id === id) ? id : this.targetOf(g).id;
    }

    setImages(g: DuplicateGroup, id: number) {
        this.imagesFrom[g.key] = id;
    }

    images(x: DuplicateGame): { type: string; url: string }[] {
        return (['icon', 'logo', 'cover'] as const)
            .filter(t => x[t])
            .map(t => ({ type: t, url: x[t] as string }));
    }

    // Manual search: wait for the typing to stop
    typed(i: number) {
        clearTimeout(this.timers[i]);
        const q = this.query[i].trim();
        if (q.length < 2) { this.results[i] = []; return; }
        this.timers[i] = setTimeout(() => {
            Game.list({ search: q, pageSize: 20, sort_by: 'name', sort_order: 'asc' })
                .then(r => {
                    this.results[i] = r.items.map(g => ({
                        id: g.id, name: g.name, year: g.year || null, platforms: g.platform_names ?? [],
                        icon: g.icon || null, logo: g.logo || null, cover: g.cover || null,
                    }));
                })
                .catch(() => App.notification($t('game.duplicates.error')).setType('error').setTime(5000).show());
        }, 300);
    }

    pick(i: number, x: DuplicateGame) {
        this.picked[i] = x;
        this.query[i] = '';
        this.results[i] = [];
        delete this.target[MANUAL];
        delete this.imagesFrom[MANUAL];
    }

    unpick(i: number) {
        this.picked[i] = null;
    }

    // They are different games (original and remake...): the group is not suggested again
    notDuplicates(g: DuplicateGroup) {
        if (this.busy) return;
        Game.ignoreDuplicates(g.games.map(x => x.id))
            .then(() => { this.groups = this.groups.filter(x => x.key !== g.key); })
            .catch(() => App.notification($t('game.duplicates.error')).setType('error').setTime(5000).show());
    }

    // Every other game of the group goes into the chosen one
    merge(g: DuplicateGroup) {
        if (this.busy || g.conflict) return;
        const keep = this.targetOf(g);
        const imagesId = this.imagesOf(g);
        // The one whose images stay goes last, so nothing else overwrites them
        const others = g.games.filter(x => x.id !== keep.id).sort((a, b) => Number(a.id === imagesId) - Number(b.id === imagesId));
        const name = (this.newName[g.key] || '').trim();

        const list = others.map(o => '#' + o.id + ' ' + o.name).join('<br>');
        const images = g.games.find(x => x.id === imagesId)!;
        const text = $t('game.duplicates.confirm', { keep: name || keep.name, n: others.length })
            + '<br><br>' + list + '<br><br>' + $t('game.duplicates.images') + ': #' + images.id + ' ' + images.name;

        App.confirm(text)
            .then(async (ok: boolean) => {
                if (!ok) return;
                this.busy = true;
                try {
                    for (const o of others) {
                        const keepImages: MergeKeep = o.id === imagesId ? { icon: 'source', logo: 'source', cover: 'source' } : {};
                        await Game.merge(o.id, keep.id, name, keepImages);
                    }
                    App.notification($t('game.duplicates.done')).setType('success').setTime(4000).show();
                    if (g.key === MANUAL) {
                        this.picked = [null, null];
                        delete this.target[MANUAL];
                        delete this.imagesFrom[MANUAL];
                        delete this.newName[MANUAL];
                    }
                    this.load();
                } catch (e: any) {
                    const code = e?.data?.error;
                    App.notification(code === 'game.merge_same_platform' ? $t('game.duplicates.samePlatform') : $t('game.duplicates.error')).setType('error').setTime(6000).show();
                    this.load();
                } finally {
                    this.busy = false;
                }
            });
    }

}
export default toNative(GamesDuplicatesPage);
