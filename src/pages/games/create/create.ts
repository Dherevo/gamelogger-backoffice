import { Component, Vue, toNative } from 'vue-facing-decorator';
import { App, FormInput, Validator, $t } from 'lib';
import Game, { IgdbResult } from '@/models/game';
import GamesForm from '@/pages/games/form/form.vue';

@Component({
    components: { GamesForm, FormInput }
})
class GamesCreatePage extends Vue {

    game: Game = new Game();
    validator: Validator = new Validator();
    saving: boolean = false;
    iconFile: File | null = null;
    logoFile: File | null = null;
    coverFile: File | null = null;

    // Import from IGDB: search, pick, and go on to the game's page (platforms and the rest are set there)
    igdbQuery: string = '';
    igdbResults: IgdbResult[] = [];
    igdbSearching: boolean = false;
    igdbSearched: boolean = false;
    igdbImporting: number = 0;

    searchIgdb() {
        const q = this.igdbQuery.trim();
        if (q.length < 3 || this.igdbSearching) return;
        this.igdbSearching = true;
        Game.searchIgdb(q)
            .then(results => { this.igdbResults = results; this.igdbSearched = true; })
            .catch(() => App.notification($t('game.igdb.errors.search')).setType('error').setTime(5000).show())
            .finally(() => { this.igdbSearching = false; });
    }

    importIgdb(r: IgdbResult) {
        if (this.igdbImporting) return;
        // Already in the catalog: just open it
        if (r.game_id) { this.to(`/games/update/${r.game_id}`); return; }

        this.igdbImporting = r.igdb_id;
        Game.importIgdb(r.igdb_id)
            .then(res => {
                App.notification($t(res.existing ? 'game.igdb.existing' : 'game.igdb.imported')).setType('success').setTime(3000).show();
                this.to(`/games/update/${res.id}`);
            })
            .catch(() => App.notification($t('game.igdb.errors.import')).setType('error').setTime(5000).show())
            .finally(() => { this.igdbImporting = 0; });
    }

    save() {
        if (this.saving) return;
        if (this.validator.validate(this.game)) {
            this.saving = true;
            this.game.save()
                .then((created: any) => {
                    // Images need an existing id: upload them now, then go on to the edit screen.
                    this.game.id = created.id;
                    const uploads: Promise<any>[] = [];
                    if (this.iconFile) uploads.push(this.game.uploadIcon(this.iconFile));
                    if (this.coverFile) uploads.push(this.game.uploadCover(this.coverFile));
                    if (this.logoFile) uploads.push(this.game.uploadLogo(this.logoFile));
                    return Promise.allSettled(uploads).then(results => {
                        if (results.some(r => r.status === 'rejected')) {
                            App.notification($t('game.images.notifications.error')).setType('error').setTime(5000).show();
                        }
                        return created;
                    });
                })
                .then((created: any) => {
                    App.notification($t('game.create.notifications.success')).setType('success').setTime(3000).show();
                    // Translations, languages and platforms need an existing id, so
                    // continue straight to the edit screen.
                    this.to(`/games/update/${created.id}`);
                })
                .catch(() => {
                    App.notification($t('game.create.notifications.error')).setType('error').setTime(5000).show();
                })
                .finally(() => { this.saving = false; });
        }
    }

}
export default toNative(GamesCreatePage);
