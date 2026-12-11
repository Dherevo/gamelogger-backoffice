<template>
    <div id="games-update-page">

        <Loader v-if="!loaded" />

        <template v-else>

        <!-- Header -->
        <div class="page-head">
            <router-link to="/games" class="gl-btn gl-btn--secondary gl-btn--sm">
                <SvgIcon name="gl/arrow-left"/> {{ $t('generic.back') }}
            </router-link>
            <h1>{{ game.name || $t('game.update.title') }}</h1>
        </div>

        <!-- Sections -->
        <div class="tabs-bar" role="tablist">
            <button v-for="t in tabs" :key="t.key" class="tab-btn" :class="{ active: tab === t.key }" role="tab" @click="tab = t.key">
                {{ $t('game.tabs.' + t.key) }}
                <span v-if="t.count" class="tab-count">{{ t.count }}</span>
            </button>
        </div>

        <!-- ============ DATA ============ -->
        <div v-show="tab === 'data'" class="tab-panel">
            <form @submit.prevent="save()">
                <GamesForm :game :validator/>
                <div class="tab-actions">
                    <Btn ripple class="primary" type="submit" :loading="saving">
                        <SvgIcon name="prime/file-edit"/> {{ $t('game.update.save') }}
                    </Btn>
                </div>
            </form>

            <div class="card m-top-20">
                <div class="flex-center m-bottom-15" style="justify-content: space-between;">
                    <h2 class="h6 m-bottom-0">{{ $t('game.translations.title') }}</h2>
                    <Btn ripple class="primary small" :loading="savingTranslations" @click="saveTranslations()">
                        <SvgIcon name="prime/check"/> {{ $t('game.translations.save') }}
                    </Btn>
                </div>
                <div class="story-hint m-bottom-15">{{ $t('game.translations.defaultIsEnglish') }}</div>
                <FormInput v-for="locale in translatedLocales" :key="locale"
                           v-model="game.translations[locale]"
                           :label="$t('game.translations.name') + ' (' + locale.toUpperCase() + ')'"/>
            </div>
        </div>

        <!-- ============ PLATFORMS ============ -->
        <div v-show="tab === 'platforms'" class="tab-panel">
            <div class="card">
                <h2 class="h6 m-bottom-15">{{ $t('game.platforms.title') }}</h2>

                <div v-if="game.platforms.length === 0" class="empty-platforms m-bottom-15">
                    {{ $t('game.platforms.empty') }}
                </div>

                <div v-for="pg in game.platforms" :key="pg.id" class="platform-row">
                    <div class="platform-name">{{ pg.name }}</div>
                    <div class="platform-key-readonly" :title="$t('game.platforms.keyLocked')">
                        <a v-if="pg.url" :href="pg.url" target="_blank" rel="noopener">{{ pg.key }}</a>
                        <span v-else>{{ pg.key }}</span>
                        <SvgIcon name="prime/lock"/>
                    </div>
                    <Btn v-if="syncSourceOf(pg)" ripple class="primary-dark small" :loading="syncingPlatform === syncSourceOf(pg)"
                         :title="$t('game.platforms.syncFrom', { name: pg.name })" @click="syncPlatform(pg)">
                        <SvgIcon name="prime/refresh"/> {{ $t('game.platforms.sync') }}
                    </Btn>
                    <Btn ripple class="danger small" @click="removePlatform(pg)">
                        <SvgIcon name="prime/trash"/>
                    </Btn>
                </div>

                <!-- IGDB is not a platform but it is where the game's data comes from: read it again from here too -->
                <div class="platform-row">
                    <div class="platform-name">IGDB</div>
                    <div class="platform-key-readonly">
                        <a v-if="game.igdb_id" :href="`https://www.igdb.com/games/${game.igdb_id}`" target="_blank" rel="noopener">{{ game.igdb_id }}</a>
                        <span v-else>{{ $t('game.content.noIgdb') }}</span>
                    </div>
                    <Btn v-if="game.igdb_id" ripple class="primary-dark small" :loading="igdbLinking === game.igdb_id" :disabled="!!igdbLinking"
                         :title="$t('game.platforms.syncFrom', { name: 'IGDB' })" @click="linkIgdb(game.igdb_id)">
                        <SvgIcon name="prime/refresh"/> {{ $t('game.platforms.sync') }}
                    </Btn>
                    <Btn v-if="!igdbOpen" ripple class="no-fill small" @click="openIgdb()">
                        <SvgIcon name="prime/search"/> {{ game.igdb_id ? $t('game.platforms.changeIgdb') : $t('game.igdb.search') }}
                    </Btn>
                </div>
                <div v-if="igdbOpen" class="igdb-panel m-bottom-15">
                    <p class="story-hint">{{ $t('game.content.sync.hint') }}</p>
                    <div class="igdb-search">
                        <input v-model="igdbQuery" class="igdb-input" type="text" :placeholder="$t('game.igdb.placeholder')" @keydown.enter.prevent="searchIgdb()" />
                        <Btn ripple class="secondary small" :loading="igdbSearching" :disabled="igdbQuery.trim().length < 3" @click="searchIgdb()">{{ $t('game.igdb.search') }}</Btn>
                    </div>
                    <p v-if="igdbSearched && !igdbResults.length" class="igdb-empty">{{ $t('game.igdb.none') }}</p>
                    <div v-for="r in igdbResults" :key="r.igdb_id" class="igdb-result">
                        <img v-if="r.cover" :src="r.cover" class="igdb-cover" alt="" />
                        <div v-else class="igdb-cover igdb-cover-empty"></div>
                        <div class="igdb-info">
                            <strong>{{ r.name }}</strong>
                            <span class="igdb-meta">{{ r.year ?? '' }}<template v-if="r.platforms?.length"> · {{ r.platforms.slice(0, 6).join(', ') }}</template></span>
                        </div>
                        <Btn ripple class="primary small" :loading="igdbLinking === r.igdb_id" :disabled="!!igdbLinking" @click="linkIgdb(r.igdb_id)">
                            {{ $t('game.content.sync.pick') }}
                        </Btn>
                    </div>
                    <div class="igdb-search m-top-15">
                        <input v-model="igdbManual" class="igdb-input" type="text" :placeholder="$t('game.content.sync.manualPlaceholder')" @keydown.enter.prevent="linkIgdbManual()" />
                        <Btn ripple class="secondary small" :loading="!!igdbLinking" :disabled="!igdbManual.trim() || !!igdbLinking" @click="linkIgdbManual()">{{ $t('game.content.sync.manualLink') }}</Btn>
                    </div>
                    <Btn ripple class="no-fill small m-top-15" @click="igdbOpen = false">{{ $t('generic.cancel') }}</Btn>
                </div>

                <!-- Add platform -->
                <div class="platform-add m-top-15" v-if="availablePlatforms.length > 0">
                    <FormInput type="select"
                               class="platform-select"
                               v-model="newPlatformId"
                               :options="availablePlatforms"
                               :placeholder="$t('game.platforms.selectPlatform')"/>
                    <FormInput class="platform-key"
                               v-model="newPlatformKey"
                               :placeholder="$t('game.platforms.keyPlaceholder')"/>
                    <Btn ripple class="primary small" :loading="addingPlatform" @click="addPlatform()">
                        <SvgIcon name="prime/plus"/> {{ $t('game.platforms.add') }}
                    </Btn>
                </div>
            </div>
        </div>

        <!-- ============ IMAGES ============ -->
        <div v-show="tab === 'images'" class="tab-panel">
            <div class="subtabs">
                <button class="subtab-btn" :class="{ active: imagesTab === 'game' }" @click="imagesTab = 'game'">{{ $t('game.tabs.imagesGame') }}</button>
                <button class="subtab-btn" :class="{ active: imagesTab === 'players' }" @click="imagesTab = 'players'">
                    {{ $t('game.tabs.imagesPlayers') }}
                    <span v-if="userImages.length" class="tab-count">{{ userImages.length }}</span>
                </button>
            </div>

            <!-- The game's own images -->
            <div v-show="imagesTab === 'game'" class="card">
                <div class="flex-center m-bottom-15" style="justify-content: space-between;">
                    <h2 class="h6 m-bottom-0">{{ $t('game.images.title') }}</h2>
                    <Btn ripple class="no-fill small" :loading="syncingGame" @click="syncGameNow()">
                        <SvgIcon name="prime/refresh"/> {{ $t('game.images.sync.button') }}
                    </Btn>
                </div>
                <div class="images-row">
                    <div class="image-block">
                        <span class="image-label">{{ $t('game.labels.icon') }}</span>
                        <FormInput type="image"
                                   :src="game.icon || undefined"
                                   v-model="iconFile"
                                   @change="onIconChange($event)"/>
                    </div>
                    <div class="image-block">
                        <span class="image-label">{{ $t('game.labels.cover') }}</span>
                        <FormInput type="image"
                                   :src="game.cover || undefined"
                                   v-model="coverFile"
                                   @change="onCoverChange($event)"/>
                    </div>
                    <div class="image-block">
                        <span class="image-label">{{ $t('game.labels.logo') }}</span>
                        <FormInput type="image"
                                   :src="game.logo || undefined"
                                   v-model="logoFile"
                                   @change="onLogoChange($event)"/>
                    </div>
                    <div class="image-block app-icon-block">
                        <span class="image-label">{{ $t('game.labels.clientIcon') }}</span>
                        <img v-if="game.client_icon" class="app-icon-preview" :src="game.client_icon" alt="" />
                        <input v-model="game.client_icon" class="app-icon-input" type="text" :placeholder="$t('game.labels.appIconPlaceholder')" />
                        <small class="app-icon-hint">{{ $t('game.labels.clientIconHint') }}</small>
                    </div>
                    <div class="image-block app-icon-block">
                        <span class="image-label">{{ $t('game.labels.appIcon') }}</span>
                        <img v-if="game.app_icon" class="app-icon-preview" :src="game.app_icon" alt="" />
                        <input v-model="game.app_icon" class="app-icon-input" type="text" :placeholder="$t('game.labels.appIconPlaceholder')" />
                        <small class="app-icon-hint">{{ $t('game.labels.appIconHint') }}</small>
                    </div>
                </div>
            </div>

            <!-- Images uploaded by players for this game -->
            <div v-show="imagesTab === 'players'" class="card user-images-card">
                <h2 class="h6 m-bottom-15">{{ $t('gameImage.title') }}</h2>

                <div v-if="userImages.length === 0" class="empty-platforms">{{ $t('gameImage.empty') }}</div>

                <div v-else class="user-images-grid">
                    <div v-for="img in userImages" :key="img.id" class="user-image">
                        <a :href="img.url" target="_blank" rel="noopener" class="user-image-thumb">
                            <img :src="img.url" alt="" loading="lazy" />
                        </a>
                        <div class="user-image-info">
                            <span class="user-image-type">{{ $t('gameImage.types.' + img.type) }}</span>
                            <span class="user-image-user">{{ img.user_name }}</span>
                            <span class="user-image-meta">{{ $t('gameImage.labels.usedBy') }}: {{ img.used_by }} · {{ String(img.created_at ?? '').slice(0, 10) }}</span>
                        </div>
                        <Btn ripple class="danger small no-fill" :loading="deletingImage === img.id" @click="deleteUserImage(img)">
                            <SvgIcon name="prime/trash"/>
                        </Btn>
                    </div>
                </div>
            </div>
        </div>

        <!-- ============ LANGUAGES ============ -->
        <div v-show="tab === 'languages'" class="tab-panel">
            <div class="card">
                <div class="flex-center m-bottom-15" style="justify-content: space-between;">
                    <h2 class="h6 m-bottom-0">{{ $t('game.languages.title') }}</h2>
                    <Btn ripple class="primary small" :loading="savingLanguages" @click="saveLanguages()">
                        <SvgIcon name="prime/check"/> {{ $t('game.languages.save') }}
                    </Btn>
                </div>

                <div v-if="game.languages.length === 0" class="empty-platforms m-bottom-15">
                    {{ $t('game.languages.empty') }}
                </div>

                <div v-for="(l, i) in game.languages" :key="l.name" class="language-row">
                    <div class="platform-name">{{ l.name }}</div>
                    <FormInput v-model="l.text" type="toggle" :label="$t('game.languages.text')"/>
                    <FormInput v-model="l.audio" type="toggle" :label="$t('game.languages.audio')"/>
                    <FormInput v-model="l.is_mod" type="toggle" :label="$t('game.languages.mod')"/>
                    <FormInput v-if="l.is_mod" class="platform-key" v-model="l.mod_url" :placeholder="$t('game.languages.modUrl')"/>
                    <span v-else class="platform-key"></span>
                    <Btn ripple class="danger small" @click="removeLanguage(i)">
                        <SvgIcon name="prime/trash"/>
                    </Btn>
                </div>

                <div class="platform-add m-top-15" v-if="availableLanguages.length > 0">
                    <FormInput type="select"
                               class="platform-select"
                               v-model="newLanguage"
                               :options="availableLanguages"
                               :placeholder="$t('game.languages.select')"/>
                    <Btn ripple class="primary small" @click="addLanguage()">
                        <SvgIcon name="prime/plus"/> {{ $t('game.languages.add') }}
                    </Btn>
                </div>
            </div>
        </div>

        <!-- ============ CONTENT: what the game page shows, from Steam or IGDB ============ -->
        <div v-show="tab === 'content'" class="tab-panel">
            <div class="card">
                <h2 class="h6 m-bottom-15">{{ $t('game.content.igdb') }}</h2>
                <p v-if="!game.igdb_id" class="story-hint">{{ $t('game.content.noIgdb') }}</p>
                <dl v-else class="content-facts">
                    <dt>{{ $t('game.content.igdbId') }}</dt><dd>{{ game.igdb_id }}</dd>
                    <dt>{{ $t('game.content.score') }}</dt><dd>{{ game.igdb_rating ? game.igdb_rating + ' / 100 (' + (game.igdb_rating_count ?? 0) + ')' : '—' }}</dd>
                    <dt>{{ $t('game.content.readAt') }}</dt><dd>{{ game.igdb_synced_at ? String(game.igdb_synced_at).slice(0, 16).replace('T', ' ') : $t('game.content.neverRead') }}</dd>
                </dl>
                <Btn ripple class="no-fill small m-top-15" @click="tab = 'platforms'; openIgdb()">
                    <SvgIcon name="prime/refresh"/> {{ $t('game.content.sync.button') }}
                </Btn>

            </div>

            <div class="card m-top-20">
                <h2 class="h6 m-bottom-15">{{ $t('game.content.descriptions') }}</h2>
                <p v-if="!Object.values(game.descriptions).some(Boolean)" class="story-hint">{{ $t('game.content.noDescription') }}</p>
                <div v-for="(text, lang) in game.descriptions" :key="lang">
                    <div v-if="text" class="content-description">
                        <span class="content-lang">{{ lang === 'default' ? $t('game.content.defaultLang') : String(lang).toUpperCase() }}</span>
                        <p>{{ text }}</p>
                    </div>
                </div>
            </div>

            <div class="card m-top-20">
                <h2 class="h6 m-bottom-15">{{ $t('game.content.tags') }}</h2>
                <p v-if="!game.tags.length" class="story-hint">{{ $t('game.content.noTags') }}</p>
                <div v-else class="content-tags"><span v-for="t in game.tags" :key="t" class="content-tag">{{ t }}</span></div>
            </div>

            <div class="card m-top-20">
                <h2 class="h6 m-bottom-5">{{ $t('game.content.media') }}</h2>
                <div class="story-hint m-bottom-15">{{ $t('game.content.mediaHint') }}</div>
                <p v-if="!game.media.length" class="story-hint">{{ $t('game.content.noMedia') }}</p>
                <div v-else class="content-media">
                    <a v-for="(m, i) in game.media" :key="i" class="content-item" :href="m.url || (m.youtube ? 'https://www.youtube.com/watch?v=' + m.youtube : '#')" target="_blank" rel="noopener noreferrer">
                        <img v-if="m.thumb" :src="m.thumb" loading="lazy" alt="" />
                        <span class="content-badge" :class="m.source">{{ m.source }}</span>
                        <span class="content-kind">{{ $t('game.content.types.' + m.type) }}</span>
                    </a>
                </div>
            </div>
        </div>

        <!-- ============ ACHIEVEMENTS (one sub-tab per platform) ============ -->
        <div v-show="tab === 'achievements'" class="tab-panel">

            <div v-if="game.platforms.length === 0" class="card empty-platforms">{{ $t('game.achievements.noPlatforms') }}</div>

            <template v-else>
                <div class="subtabs">
                    <button v-for="pg in game.platforms" :key="pg.id" class="subtab-btn" :class="{ active: achPlatformId === pg.id }" @click="selectAchPlatform(pg.id)">
                        {{ pg.name }}
                        <span class="tab-count">{{ achievementCounts[pg.id] ?? 0 }}</span>
                    </button>
                </div>

                <div class="card achievements-card">
                    <div class="flex-center m-bottom-15 achievements-toolbar">
                        <h2 class="h6 m-bottom-0">{{ $t('game.achievements.title') }} · {{ currentPlatform?.name }}</h2>

                        <Btn v-if="isSteam(currentPlatform)" ripple class="no-fill small" :loading="syncingAchievements" @click="syncAchievementsFromSteam()">
                            <SvgIcon name="prime/refresh"/> {{ $t('game.achievements.sync.button') }}
                        </Btn>
                        <Btn v-else-if="currentPlatform?.ra_console_id" ripple class="no-fill small" :loading="raLoading" @click="openRetroAchievements()">
                            <SvgIcon name="prime/refresh"/> {{ $t('game.achievements.ra.button') }}
                        </Btn>
                        <span v-else class="story-hint">{{ $t('game.achievements.ra.noPlatformConsole') }}</span>

                        <div v-if="achievementsTotal > 0" class="achievements-pager">
                            <Btn ripple class="no-fill small" :disabled="achievementsOffset <= 0" @click="prevAchievementsPage()">
                                <SvgIcon name="prime/chevron-left"/>
                            </Btn>
                            <span class="achievements-pager-label">
                                {{ $t('game.achievements.page', { page: achievementsPage, total: achievementsTotalPages, count: achievementsTotal }) }}
                            </span>
                            <Btn ripple class="no-fill small" :disabled="achievementsOffset + achievementsPageSize >= achievementsTotal" @click="nextAchievementsPage()">
                                <SvgIcon name="prime/chevron-right"/>
                            </Btn>
                        </div>
                    </div>

                    <div v-if="currentPlatform?.story_achievement" class="story-summary m-bottom-15">
                        <SvgIcon name="prime/bookmark-fill"/>
                        <span>{{ $t('game.achievements.story.current') }}:
                            <strong>{{ currentPlatform.story_achievement.title || currentPlatform.story_achievement.name }}</strong>
                        </span>
                        <Btn ripple class="no-fill small" :loading="changingStory[currentPlatform.story_achievement.id]" @click="unmarkStory(currentPlatform)">
                            {{ $t('game.achievements.story.remove') }}
                        </Btn>
                    </div>
                    <div v-else-if="achievementsTotal > 0" class="story-hint m-bottom-15">
                        {{ $t('game.achievements.story.hint') }}
                    </div>

                    <div v-if="raOpen" class="ra-panel m-bottom-15">
                        <p v-if="raLoading">{{ $t('game.achievements.ra.searching') }}</p>
                        <p v-else-if="!platformRaMatches.length" class="ra-empty">{{ $t('game.achievements.ra.noConsole') }}</p>
                        <div v-for="m in platformRaMatches" :key="m.platform_game_id" class="ra-platform">
                            <h3 class="ra-platform-name">{{ m.platform }}<small v-if="m.imported"> · {{ $t('game.achievements.ra.already', { n: m.imported }) }}</small></h3>
                            <p v-if="!m.candidates.length" class="ra-empty">{{ $t('game.achievements.ra.noMatch') }}</p>
                            <div v-for="c in m.candidates" :key="c.id" class="ra-candidate">
                                <span class="ra-title"><strong v-if="c.exact">★ </strong>{{ c.title }}</span>
                                <span class="ra-count">{{ $t('game.achievements.ra.count', { n: c.achievements }) }}</span>
                                <Btn ripple class="primary small" :loading="raImporting === c.id" :disabled="!!raImporting" @click="importRetroAchievements(m.platform_game_id, c.id)">
                                    {{ $t('game.achievements.ra.import') }}
                                </Btn>
                            </div>
                        </div>
                        <div v-if="!raLoading" class="ra-manual">
                            <input v-model="raManual" class="ra-manual-input" type="text" :placeholder="$t('game.achievements.ra.manualPlaceholder')" @keyup.enter="importRetroAchievementsManual()" />
                            <Btn ripple class="primary small" :loading="!!raImporting" :disabled="!raManual.trim() || !!raImporting" @click="importRetroAchievementsManual()">
                                {{ $t('game.achievements.ra.manualImport') }}
                            </Btn>
                        </div>
                        <Btn ripple class="no-fill small" @click="raOpen = false">{{ $t('generic.cancel') }}</Btn>
                    </div>

                    <Loader v-if="!achievementsLoaded" />

                    <template v-else>
                        <div v-if="achievements.length === 0" class="empty-achievements">
                            {{ $t('game.achievements.empty') }}
                        </div>

                        <div v-for="a in achievements" :key="a.id" class="achievement">
                            <div class="achievement-row">
                                <div class="achievement-icon"
                                     :style="{ backgroundImage: a.icon ? `url('${a.icon}')` : '' }"></div>
                                <div class="achievement-main">
                                    <div class="achievement-name">{{ a.name }}</div>
                                    <FormInput class="achievement-title"
                                               v-model="a.title"
                                               :placeholder="$t('game.achievements.titlePlaceholder')"/>
                                    <FormInput type="textarea"
                                               class="achievement-description"
                                               v-model="a.description"
                                               :placeholder="$t('game.achievements.description')"/>
                                </div>
                                <Btn ripple :class="a.is_story_completion ? 'primary small' : 'no-fill small'"
                                     :loading="changingStory[a.id]" @click="toggleStory(a)">
                                    <SvgIcon :name="a.is_story_completion ? 'prime/bookmark-fill' : 'prime/bookmark'"/>
                                    {{ a.is_story_completion ? $t('game.achievements.story.isStory') : $t('game.achievements.story.mark') }}
                                </Btn>
                                <Btn ripple class="no-fill small" @click="toggleAchievement(a)">
                                    <SvgIcon :name="expandedAchievements[a.id] ? 'prime/chevron-up' : 'prime/chevron-down'"/>
                                    {{ $t('game.achievements.translations') }}
                                </Btn>
                                <Btn ripple class="primary small" :loading="savingAchievements[a.id]" @click="saveAchievement(a)">
                                    <SvgIcon name="prime/check"/> {{ $t('generic.save') }}
                                </Btn>
                            </div>

                            <div v-if="expandedAchievements[a.id]" class="achievement-expanded">
                                <div class="story-hint">{{ $t('game.achievements.defaultIsEnglish') }}</div>
                                <div v-for="locale in translatedLocales" :key="locale" class="achievement-locale">
                                    <FormInput v-model="a.translations[locale].title"
                                               :label="$t('game.achievements.title') + ' (' + locale.toUpperCase() + ')'"/>
                                    <FormInput type="textarea"
                                               v-model="a.translations[locale].description"
                                               :label="$t('game.achievements.description') + ' (' + locale.toUpperCase() + ')'"/>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </template>
        </div>

        </template>

    </div>
</template>

<script lang="ts" src="./update.ts"></script>
<style lang="scss" src="./update.scss"></style>
