import { createApp } from 'vue';
import { App, Table } from 'lib';
import AppMain from './App.vue';
import config from './config/environments/config';
import routes from './config/routes';
import http from './config/httpConfig';
import locales from './assets/translations/locales';
import packageJSON from '../package.json';
import { http as httpLib } from 'lib';
//import baseComponent from './modules/baseComponent';

////////////////// CSS Styles
import './assets/styles.scss';
//////////////////////////

// Create APP
const app = createApp(AppMain);

// Initialize lib
App.init(packageJSON.version, app, config, routes, locales);

// A deploy replaces the hashed chunks: a tab opened before it fails to load the next page (the click seems to do
// nothing). Reload once to pick up the new version; the flag stops a loop if the failure has another cause.
const reloadOnStaleChunk = () => {
    const key = 'stale-chunk-reload';
    if (sessionStorage.getItem(key) === '1') return;
    sessionStorage.setItem(key, '1');
    window.location.reload();
};
window.addEventListener('vite:preloadError', (e: Event) => { e.preventDefault(); reloadOnStaleChunk(); });
App.router.onError((error: any) => {
    if (/Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(String(error?.message ?? error))) reloadOnStaleChunk();
});
window.addEventListener('load', () => setTimeout(() => sessionStorage.removeItem('stale-chunk-reload'), 5000));

// Root redirect guard
App.router.beforeEach((to: any, _from: any, next: any) => {
    if (to.path === '/') {
        next(httpLib.token.get() ? '/users' : '/login');
    } else {
        next();
    }
});

// Descomenta para usar el baseComponent
// baseComponent(app);

// Initialize things here:
http();                         // HTTP Client configuration

// Default table configuration:
Table.defaultTable(table => {
    table
        .useVisibility()
        .resizeColumns();
})

// Mount app
app.mount('#app');