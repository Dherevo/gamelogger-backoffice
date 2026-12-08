import { Component, Vue, toNative } from 'vue-facing-decorator';
import { App, Store, $t } from 'lib';
import Badge, { badgeProblems } from '@/models/badge';
import BadgesForm from '@/pages/badges/form/form.vue';

@Component({
    components: { BadgesForm }
})
class BadgesCreatePage extends Vue {

    badge: Badge = new Badge();
    saving: boolean = false;
    errors: string[] = [];

    save() {
        if (this.saving) return;
        this.errors = badgeProblems(this.badge).map(p => $t(`badges.errors.${p}`));
        if (this.errors.length) return;

        this.saving = true;
        this.badge.save()
            .then(() => {
                Store.set('message', $t('badges.create.notifications.success'));
                this.to('/badges');
            })
            .catch(error => {
                const code = String(error?.data?.error ?? '').replace('badge.', '');
                const known = code && $t(`badges.errors.${code}`) !== `badges.errors.${code}`;
                App.notification(known ? $t(`badges.errors.${code}`) : $t('badges.create.notifications.error')).setType('error').setTime(6000).show();
            })
            .finally(() => { this.saving = false; });
    }

}
export default toNative(BadgesCreatePage);
