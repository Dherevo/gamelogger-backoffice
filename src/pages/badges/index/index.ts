import { App, AppTable, Store, Table, $t } from 'lib';
import { Component, Vue, toNative } from 'vue-facing-decorator';
import Badge from '@/models/badge';
import Platform from '@/models/platform';
import Message from 'primevue/message';

@Component({
    components: { AppTable, Message }
})
class BadgesIndexPage extends Vue {

    table: Table = Table.create();
    message: string = Store.getSync('message');
    loadError: string = '';

    created() {
        Store.clear('message');
        this.configureTable();
    }

    configureTable() {
        this.table
            .gridlines()
            .fetch(resolve => {
                this.loadError = '';
                Promise.all([Badge.list(), Platform.list().catch(() => [] as Platform[])]).then(([badges, platforms]) => {
                    const names = new Map(platforms.map(p => [p.id, p.name]));
                    resolve(badges.map(b => Object.assign(b, {
                        titleText: b.title,
                        metricText: b.levelMetrics.map(m => $t(`badges.metrics.${m}`)).join(' · ') || '—',
                        platformText: b.platform_ids.length ? b.platform_ids.map(id => names.get(id) ?? `#${id}`).join(', ') : '—',
                        gamesText: b.isFranchise ? $t('badges.games.count', { n: b.games.length }) : $t('badges.games.any'),
                        levelsCount: b.levels.length,
                        usersCount: b.usersTotal,
                        enabledText: b.enabled ? $t('generic.yes') : $t('generic.no'),
                    })));
                }).catch(() => {
                    // Without this the table waits for ever
                    this.loadError = $t('badges.errors.load');
                    resolve([]);
                });
            })
            .setColumns([
                { header: $t('badges.labels.title'), name: 'titleText', sortable: true },
                { header: $t('badges.labels.requirements'), name: 'metricText', sortable: true },
                { header: $t('badges.labels.platforms'), name: 'platformText', sortable: true },
                { header: $t('badges.labels.games'), name: 'gamesText', sortable: true, width: 110 },
                { header: $t('badges.labels.levels'), name: 'levelsCount', sortable: true, width: 100 },
                { header: '', name: 'levelsPreview', width: 200 },
                { header: $t('badges.labels.users'), name: 'usersCount', sortable: true, width: 120 },
                { header: $t('badges.labels.enabled'), name: 'enabledText', sortable: true, width: 110 },
                { header: '', name: 'actions', fixed: true, width: 130 },
            ]);
    }

    editBadge(item: Badge) {
        this.to(`/badges/update/${item.id}`);
    }

    deleteBadge(badge: Badge) {
        App.confirm(`<div class="flex-row gap10">
            <i class="pi pi-exclamation-triangle"></i>
            <div>${$t('badges.modals.delete.text')}</div>
        </div>`, {
            title: $t('badges.modals.delete.title'),
            cancelButton: { content: $t('generic.cancel'), class: 'primary-dark backoffice' },
            confirmButton: { content: $t('badges.modals.delete.button'), class: 'danger', icon: 'prime/trash' },
        }).then((ok: boolean) => {
            if (ok) {
                badge.delete()
                    .then(() => this.table.refresh())
                    .catch(() => App.notification($t('badges.modals.delete.error')).setType('error').setTime(5000).show());
            }
        });
    }

}
export default toNative(BadgesIndexPage);
