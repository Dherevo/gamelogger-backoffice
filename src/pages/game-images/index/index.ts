import { App, AppTable, FormInput, PaginatorStructure, Table, $t } from 'lib';
import type { TableFilter } from 'lib/src/widgets/app-table/table';
import { Component, Vue, toNative } from 'vue-facing-decorator';
import GameImage, { GameImageItem } from '@/models/gameImage';

// Cells are rendered as HTML, and names/emails are typed by users
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

@Component({
    components: { AppTable, FormInput }
})
class GameImagesIndexPage extends Vue {

    table: Table = Table.create();

    created() {
        this.configureTable();
    }

    filters(): TableFilter[] {
        return [{
            type: 'select',
            name: 'type',
            label: $t('gameImage.labels.type'),
            width: 180,
            props: {
                required: false,
                options: ['cover', 'icon', 'logo'].map(t => ({ value: t, content: $t(`gameImage.types.${t}`) })),
            },
        }];
    }

    configureTable() {
        this.table
            .gridlines()
            .setFilters(this.filters())
            .fetch(resolve => {
                const params: any = {
                    search: this.table.filters.search,
                    offset: this.table.offset,
                    pageSize: this.table.pageSize,
                };
                if (this.table.filters.type) params.type = this.table.filters.type;

                GameImage.list(params).then(response => {
                    this.table.pagination({ resultsPerPage: response.pageSize, totalResults: response.total });
                    resolve(response.items);
                });
            })
            .setColumns([
                {
                    header: $t('gameImage.labels.image'),
                    name: 'url',
                    value: (item: GameImageItem) => `<a href="${esc(item.url)}" target="_blank" rel="noopener"><img class="gi-thumb" src="${esc(item.url)}" alt=""></a>`,
                },
                {
                    header: $t('gameImage.labels.type'),
                    name: 'type',
                    value: (item: GameImageItem) => esc($t(`gameImage.types.${item.type}`)),
                },
                {
                    header: $t('gameImage.labels.game'),
                    name: 'game_name',
                    value: (item: GameImageItem) => esc(item.game_name),
                },
                {
                    header: $t('gameImage.labels.user'),
                    name: 'user_name',
                    value: (item: GameImageItem) => `${esc(item.user_name)}<br><small>${esc(item.user_email)}</small>`,
                },
                {
                    header: $t('gameImage.labels.usedBy'),
                    name: 'used_by',
                    value: (item: GameImageItem) => String(item.used_by ?? 0),
                },
                {
                    header: $t('gameImage.labels.date'),
                    name: 'created_at',
                    value: (item: GameImageItem) => esc(String(item.created_at ?? '').slice(0, 16).replace('T', ' ')),
                },
            ])
            .setItemOptions((item: GameImageItem) => [
                {
                    label: $t('generic.delete'),
                    icon: 'prime/trash',
                    command: () => this.delete(item),
                },
            ], 'alwaysIcons')
            .paginator(
                PaginatorStructure.create()
                    .Text($t('backoffice.pagination', { first: '{first}', last: '{last}', totalRecords: '{totalRecords}' }))
                    .FirstPage().PrevPage().Numbers().NextPage().LastPage().PerPageSelector(),
                25
            );
    }

    delete(image: GameImageItem) {
        App.confirm(`<div class="flex-row gap10">
            <i class="pi pi-exclamation-triangle"></i>
            <div>${$t('gameImage.delete.text')}</div>
        </div>`, {
            title: $t('gameImage.delete.title'),
            cancelButton: { content: $t('generic.cancel'), class: 'primary-dark backoffice' },
            confirmButton: { content: $t('gameImage.delete.button'), class: 'danger', icon: 'prime/trash' },
        }).then((ok: boolean) => {
            if (!ok) return;
            GameImage.delete(image.id)
                .then(() => this.table.refresh())
                .catch(() => App.notification($t('gameImage.delete.error')).setType('error').setTime(5000).show());
        });
    }
}
export default toNative(GameImagesIndexPage);
