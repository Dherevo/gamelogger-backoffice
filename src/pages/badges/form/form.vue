<template>
    <div class="badges-form">

        <div class="locale-tabs" role="tablist">
            <button v-for="l in locales" :key="l" type="button" role="tab" class="locale-tab" :class="{ active: locale === l }" :aria-selected="locale === l" @click="locale = l">
                {{ l.toUpperCase() }}
                <span v-if="!badge.translations[l].title.trim()" class="locale-empty" :title="$t('badges.hints.emptyLocale')">·</span>
            </button>
        </div>

        <section class="form card">
            <h2 class="section-title">{{ $t('badges.sections.general') }}</h2>
            <FormInput  v-model="badge.translations[locale].title"
                        :label="`${$t('badges.labels.title')} (${locale.toUpperCase()})`"
                        :placeholder="$t('badges.placeholders.title')"/>
            <div class="field">
                <label class="field-label">{{ `${$t('badges.labels.description')} (${locale.toUpperCase()})` }}</label>
                <textarea class="field-control" rows="2" v-model="badge.translations[locale].description" :placeholder="$t('badges.placeholders.description')"></textarea>
            </div>

            <div class="field-row">
                <div class="field">
                    <label class="field-label">{{ $t('badges.labels.metric') }}</label>
                    <select class="field-control" v-model="badge.metric" @change="onMetric">
                        <option value="" disabled>{{ $t('badges.placeholders.metric') }}</option>
                        <option v-for="m in metrics" :key="m.metric" :value="m.metric">{{ $t(`badges.metrics.${m.metric}`) }}</option>
                    </select>
                </div>
                <div class="field" v-if="platformFilter">
                    <label class="field-label">{{ $t('badges.labels.platform') }}</label>
                    <select class="field-control" v-model="badge.platform_id">
                        <option :value="null">{{ $t('badges.platformAll') }}</option>
                        <option v-for="p in platforms" :key="p.id" :value="p.id">{{ p.name }}</option>
                    </select>
                </div>
            </div>
            <small class="field-hint" v-if="badge.metric">{{ $t(`badges.metricHints.${badge.metric}`) }}</small>

            <div class="field-row">
                <label class="check">
                    <input type="checkbox" v-model="badge.enabled" /> {{ $t('badges.labels.enabled') }}
                </label>
                <div class="field field--narrow">
                    <label class="field-label">{{ $t('badges.labels.order') }}</label>
                    <input class="field-control" type="number" min="0" v-model.number="badge.sort_order" />
                </div>
            </div>
        </section>

        <section class="form card">
            <div class="levels-head">
                <h2 class="section-title">{{ $t('badges.sections.levels') }}</h2>
                <button type="button" class="gl-btn gl-btn--secondary gl-btn--sm" @click="addLevel">
                    <SvgIcon name="gl/plus"/> {{ $t('badges.levelAdd') }}
                </button>
            </div>
            <p class="section-intro">{{ $t('badges.hints.levels') }}</p>

            <p v-if="!badge.levels.length" class="levels-empty">{{ $t('badges.levelsEmpty') }}</p>

            <div v-for="(level, i) in badge.levels" :key="level.key" class="level">
                <div class="level-image">
                    <div class="level-preview" :title="$t('badges.level.image')">
                        <img v-if="level.shownImage" :src="level.shownImage" alt="" />
                        <span v-else-if="level.icon" class="level-emoji">{{ level.icon }}</span>
                        <span v-else class="level-none">{{ $t('badges.level.noImage') }}</span>
                    </div>
                    <div class="level-image-actions">
                        <button type="button" class="logo-btn" @click="pickImage(i)">{{ $t('badges.level.upload') }}</button>
                        <button type="button" class="logo-btn logo-btn--ghost" v-if="level.shownImage" @click="removeImage(level)">{{ $t('badges.level.remove') }}</button>
                    </div>
                </div>

                <div class="level-fields">
                    <div class="level-title-row">
                        <span class="level-number">{{ $t('badges.level.number', { n: i + 1 }) }}</span>
                        <span v-if="level.users" class="level-users">{{ $t('badges.level.users', { n: level.users }) }}</span>
                        <span class="level-spacer"></span>
                        <button type="button" class="row-btn" :disabled="i === 0" :title="$t('badges.level.up')" @click="move(i, -1)">↑</button>
                        <button type="button" class="row-btn" :disabled="i === badge.levels.length - 1" :title="$t('badges.level.down')" @click="move(i, 1)">↓</button>
                        <button type="button" class="row-btn row-btn--danger" :title="$t('generic.delete')" @click="removeLevel(i)"><SvgIcon name="gl/trash"/></button>
                    </div>
                    <div class="field-row">
                        <div class="field">
                            <label class="field-label">{{ $t('badges.level.target') }}</label>
                            <input class="field-control" type="number" min="1" v-model.number="level.target" :class="{ invalid: invalidTarget(i) }" />
                        </div>
                        <div class="field field--narrow">
                            <label class="field-label">{{ $t('badges.level.icon') }}</label>
                            <input class="field-control" type="text" maxlength="8" v-model="level.icon" placeholder="🏆" />
                        </div>
                    </div>
                    <div class="field">
                        <label class="field-label">{{ `${$t('badges.level.title')} (${locale.toUpperCase()})` }}</label>
                        <input class="field-control" type="text" v-model="level.translations[locale].title" :placeholder="$t('badges.level.titlePlaceholder')" />
                    </div>
                    <small v-if="invalidTarget(i)" class="field-error">{{ $t('badges.errors.target_order') }}</small>
                    <small v-if="level.users" class="field-hint">{{ $t('badges.level.removeWarning') }}</small>
                </div>
            </div>
            <input ref="imageFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="logo-file" @change="onImage" />
            <small v-if="imageError" class="field-error">{{ imageError }}</small>
            <small class="field-hint">{{ $t('badges.hints.image') }}</small>
        </section>
    </div>
</template>

<script lang="ts" src="./form.ts"></script>
<style lang="scss" src="./form.scss"></style>
