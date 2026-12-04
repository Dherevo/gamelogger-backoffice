import { Component, Vue, toNative, Prop } from 'vue-facing-decorator';
import { FormInput, Validator } from 'lib';
import Platform from '@/models/platform';

const NEW = '__new__';

@Component({
    components: { FormInput }
})
class PlatformsFormComponent extends Vue {

    @Prop
    platform: Platform = new Platform();
    @Prop
    validator: Validator = new Validator();

    families: string[] = [];
    creating = false;   // "new family" picked: the text box is shown

    created() {
        Platform.list().then(platforms => {
            const names = new Map<string, string>();
            for (const p of platforms) {
                const f = (p.family ?? '').trim();
                if (f && !names.has(f.toLowerCase())) names.set(f.toLowerCase(), f);
            }
            this.families = [...names.values()].sort((a, b) => a.localeCompare(b));
        }).catch(() => { /* typing a family still works */ });
    }

    get NEW() {
        return NEW;
    }

    // Value of the dropdown: the family, empty for none, or "new" while typing one that does not exist yet
    get selected(): string {
        const current = (this.platform.family ?? '').trim();
        if (this.creating) return NEW;
        if (!current) return '';
        return this.families.some(f => f.toLowerCase() === current.toLowerCase()) ? this.families.find(f => f.toLowerCase() === current.toLowerCase())! : NEW;
    }

    // The address the library gets with the family and the slug
    get preview(): string {
        const slugify = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        const family = slugify(this.platform.family ?? '');
        const slug = slugify(this.platform.slug ?? '') || slugify(this.platform.name ?? '');
        return '/library/' + (family ? family + '/' : '') + slug;
    }

    // <input type="color"> only takes #rrggbb
    get colorValue(): string {
        const c = (this.platform.badge_color ?? '').trim();
        if (/^#[0-9a-f]{6}$/i.test(c)) return c;
        if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map(x => x + x).join('');
        return '#374151';
    }

    // The logo as a mask, so it paints white whatever colours it has (as in the library)
    get maskUrl(): string {
        const svg = (this.platform.badge_icon ?? '').trim();
        if (!/^<svg[\s>]/i.test(svg)) return '';
        const withNs = /xmlns\s*=/.test(svg) ? svg : svg.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
        return `url("data:image/svg+xml;utf8,${encodeURIComponent(withNs)}")`;
    }

    get fgValue(): string {
        const c = (this.platform.badge_fg ?? '').trim();
        if (/^#[0-9a-f]{6}$/i.test(c)) return c;
        if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map(x => x + x).join('');
        return '#ffffff';
    }

    fileError = '';

    pickFile() {
        (this.$refs.svgFile as HTMLInputElement).click();
    }

    // Reads the chosen .svg file into the logo
    onFile(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        this.fileError = '';
        if (!file) return;
        if (file.size > 30000) { this.fileError = $t('platform.badge.fileInvalid'); input.value = ''; return; }
        const reader = new FileReader();
        reader.onload = () => {
            const text = String(reader.result ?? '').replace(/<\?xml.*?\?>/s, '').replace(/<!--.*?-->/gs, '').trim();
            if (/^<svg[\s>][\s\S]*<\/svg>$/i.test(text)) this.platform.badge_icon = text;
            else this.fileError = $t('platform.badge.fileInvalid');
            input.value = '';
        };
        reader.readAsText(file);
    }

    removeLogo() {
        this.platform.badge_icon = null;
        this.fileError = '';
    }

    onFg(event: Event) {
        this.platform.badge_fg = (event.target as HTMLInputElement).value;
    }

    onColor(event: Event) {
        this.platform.badge_color = (event.target as HTMLInputElement).value;
    }

    get showNew(): boolean {
        return this.selected === NEW;
    }

    onPick(event: Event) {
        const value = (event.target as HTMLSelectElement).value;
        if (value === NEW) {
            this.creating = true;
            this.platform.family = '';
        } else {
            this.creating = false;
            this.platform.family = value || null;
        }
    }

}
export default toNative(PlatformsFormComponent);
