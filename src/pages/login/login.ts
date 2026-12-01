import { Component, Vue, toNative } from "vue-facing-decorator";
import { FormInput, Store, $t } from "lib";
import auth from "@/modules/auth";
import userStore from "@/modules/userStore";

@Component({
    components: { FormInput }
})
class LoginPage extends Vue {

    warning: string = Store.getSync('message') || '';
    username = '';
    password = '';
    loading = false;
    errorMsg = '';

    created() {
        Store.clear('message');
    }

    submit() {
        if (this.loading) return;

        this.loading = true;
        this.errorMsg = '';

        auth.login(this.username.trim(), this.password)
            .then(() => auth.fetchUserData())
            .then(() => {
                if (!userStore.data?.isAdmin) {
                    auth.logout();
                    this.loading = false;
                    this.errorMsg = $t('login.notAdmin');
                    return;
                }
                this.loading = false;
                this.to('/users');
            })
            .catch(() => {
                this.loading = false;
                this.errorMsg = $t('login.error');
            });
    }

}
export default toNative(LoginPage);
