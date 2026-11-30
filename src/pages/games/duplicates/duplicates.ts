import { App, $t } from 'lib';
import { Component, Vue, toNative } from 'vue-facing-decorator';
import Game, { DuplicateGroup } from '@/models/game';

@Component({})
class GamesDuplicatesPage extends Vue {

    groups: DuplicateGroup[] = [];
    loading = true;
    busy = false;
    // group key -> id of the game that stays / name it gets (empty = keeps its own)
    target: Record<string, number> = {};
    newName: Record<string, string> = {};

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

    targetOf(g: DuplicateGroup) {
        return g.games.find(x => x.id === this.target[g.key]) ?? g.games[0];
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
        if (this.busy) return;
        const keep = this.targetOf(g);
        const others = g.games.filter(x => x.id !== keep.id);
        const name = (this.newName[g.key] || '').trim();

        const list = others.map(o => '#' + o.id + ' ' + o.name).join('<br>');
        const text = $t('game.duplicates.confirm', { keep: name || keep.name, n: others.length });

        App.confirm(text + '<br><br>' + list)
            .then(async (ok: boolean) => {
                if (!ok) return;
                this.busy = true;
                try {
                    for (const o of others) await Game.merge(o.id, keep.id, name);
                    App.notification($t('game.duplicates.done')).setType('success').setTime(4000).show();
                    this.groups = this.groups.filter(x => x.key !== g.key);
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
