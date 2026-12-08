import { Component, Vue, toNative, Prop } from 'vue-facing-decorator';
import { FormInput, $t, App } from 'lib';
import Badge, { BadgeLevel, BadgeMetric, BADGE_LOCALES, BadgeLocale } from '@/models/badge';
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

    created() {
        Badge.metrics().then(m => { this.metrics = m; }).catch(() => { /* the select stays empty */ });
        Platform.list().then(p => { this.platforms = p; }).catch(() => { /* no platform filter */ });
    }

    get platformFilter(): boolean {
        return !!this.metrics.find(m => m.metric === this.badge.metric)?.platform_filter;
    }

    // A metric without platform filter drops the platform
    onMetric() {
        if (!this.platformFilter) this.badge.platform_id = null;
    }

    addLevel() {
        const last = this.badge.levels[this.badge.levels.length - 1];
        const level = new BadgeLevel();
        level.target = last?.target ? Number(last.target) + 1 : 1;
        this.badge.levels.push(level);
    }

    // A saved level with winners takes what they earned with it: asks first
    removeLevel(index: number) {
        const level = this.badge.levels[index];
        const drop = () => {
            if (level.preview) URL.revokeObjectURL(level.preview);
            this.badge.levels.splice(this.badge.levels.indexOf(level), 1);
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

    // Targets must grow with the level
    invalidTarget(index: number): boolean {
        const target = Number(this.badge.levels[index].target);
        if (!target || target < 1) return true;
        return index > 0 && target <= Number(this.badge.levels[index - 1].target);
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
        this.badge.levels.forEach(l => { if (l.preview) URL.revokeObjectURL(l.preview); });
    }

}
export default toNative(BadgesFormComponent);
