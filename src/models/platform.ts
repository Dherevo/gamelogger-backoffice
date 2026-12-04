import { http, Model } from 'lib';

export default class Platform extends Model {

    id: number = 0;
    name: string = '';
    family: string | null = null;
    slug: string = '';   // its part of the library URL: /library/<family>/<slug>
    badge_icon: string | null = null;    // SVG markup of its logo for the library cards
    badge_color: string | null = null;   // background of its square, #rrggbb
    badge_fg: string | null = null;      // colour of its logo and text (empty = white)
    badge_label: string | null = null;   // generation over the logo, or text when there is no logo

    constructor(api?: any) {
        super();
        this.import(api);
    }

    static list(): Promise<Platform[]> {
        return (http.get('/admin/platforms').promise() as Promise<any>)
            .then((items: any[]) => (items || []).map((p: any) => new Platform(p)));
    }

    save(): Promise<any> {
        const payload = { name: this.name, family: this.family ?? '', slug: this.slug ?? '', badge_icon: this.badge_icon ?? '', badge_color: this.badge_color ?? '', badge_fg: this.badge_fg ?? '', badge_label: this.badge_label ?? '' };
        return !this.id
            ? http.post('/admin/platforms', payload).promise()
            : http.put(`/admin/platforms/${this.id}`, payload).promise();
    }

    delete(): Promise<any> {
        return http.delete(`/admin/platforms/${this.id}`).promise();
    }
}
