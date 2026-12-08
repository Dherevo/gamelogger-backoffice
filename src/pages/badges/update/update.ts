import { Component, Vue, toNative } from 'vue-facing-decorator';
import { App, Store, $t } from 'lib';
import Badge, { badgeProblems } from '@/models/badge';
import BadgesForm from '@/pages/badges/form/form.vue';

@Component({
    components: { BadgesForm }
})
class BadgesUpdatePage extends Vue {

    badge: Badge = new Badge();
    saving: boolean = false;
    errors: string[] = [];

    created() {
        const id = (this as any).$route?.params?.id as string;
        if (!id) { this.to('/badges'); return; }
        // No single-badge GET endpoint; the list has everything
        Badge.list()
            .then(items => {
                const found = items.find(b => String(b.id) === String(id));
                if (found) this.badge = found;
                else this.to('/badges');
            })
            .catch(() => {
                App.notification($t('badges.errors.load')).setType('error').setTime(6000).show();
                this.to('/badges');
            });
    }

    save() {
        if (this.saving) return;
        this.errors = badgeProblems(this.badge).map(p => $t(`badges.errors.${p}`));
        if (this.errors.length) return;

        this.saving = true;
        this.badge.save()
            .then(() => {
                Store.set('message', $t('badges.update.notifications.success'));
                this.to('/badges');
            })
            .catch(error => {
                const code = String(error?.data?.error ?? '').replace('badge.', '');
                const known = code && $t(`badges.errors.${code}`) !== `badges.errors.${code}`;
                App.notification(known ? $t(`badges.errors.${code}`) : $t('badges.update.notifications.error')).setType('error').setTime(6000).show();
            })
            .finally(() => { this.saving = false; });
    }

}
export default toNative(BadgesUpdatePage);
