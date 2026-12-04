<template>
    <div class="platforms-form">
        <div class="form card">
            <FormInput  v-model="platform.name"
                        :label="$t('platform.labels.name')"
                        :placeholder="$t('platform.placeholders.name')"
                        :validator="validator.add('name', () => platform.name).notEmpty().causesError($t('platform.errors.name'))"/>
            <div class="family-field">
                <label class="family-label">{{ $t('platform.labels.family') }}</label>
                <select class="family-select" :value="selected" @change="onPick">
                    <option value="">{{ $t('platform.family.none') }}</option>
                    <option v-for="f in families" :key="f" :value="f">{{ f }}</option>
                    <option :value="NEW">{{ $t('platform.family.new') }}</option>
                </select>
            </div>
            <FormInput  v-if="showNew"
                        v-model="platform.family"
                        :label="$t('platform.family.newLabel')"
                        :placeholder="$t('platform.placeholders.family')"/>
            <small class="family-hint">{{ $t('platform.hints.family') }}</small>
            <FormInput  v-model="platform.slug"
                        :label="$t('platform.labels.slug')"
                        :placeholder="$t('platform.placeholders.slug')"/>
            <small class="family-hint">{{ $t('platform.hints.slug') }} <code>{{ preview }}</code></small>

            <h3 class="badge-title">{{ $t('platform.badge.title') }}</h3>
            <div class="badge-row">
                <div class="family-field">
                    <label class="family-label">{{ $t('platform.badge.color') }}</label>
                    <div class="color-pick">
                        <input type="color" :value="colorValue" @input="onColor" />
                        <input type="text" class="color-text" v-model="platform.badge_color" placeholder="#374151" maxlength="9" />
                    </div>
                </div>
                <div class="family-field">
                    <label class="family-label">{{ $t('platform.badge.fg') }}</label>
                    <div class="color-pick">
                        <input type="color" :value="fgValue" @input="onFg" />
                        <input type="text" class="color-text" v-model="platform.badge_fg" placeholder="#ffffff" maxlength="9" />
                    </div>
                </div>
                <FormInput  v-model="platform.badge_label"
                            :label="$t('platform.badge.label')"
                            :placeholder="$t('platform.badge.labelPlaceholder')"/>
                <div class="badge-preview" :title="platform.name">
                    <div class="badge-square" :style="{ backgroundColor: platform.badge_color || '#374151', color: platform.badge_fg || '#ffffff' }">
                        <span v-if="maskUrl" class="badge-ico" :style="{ maskImage: maskUrl, webkitMaskImage: maskUrl, backgroundColor: platform.badge_fg || '#ffffff' }"></span>
                        <template v-else>{{ platform.badge_label || platform.name }}</template>
                        <small v-if="maskUrl && platform.badge_label" class="badge-sub">{{ platform.badge_label }}</small>
                    </div>
                </div>
            </div>
            <div class="family-field">
                <label class="family-label">{{ $t('platform.badge.icon') }}</label>
                <textarea class="badge-svg" rows="5" v-model="platform.badge_icon" placeholder="<svg viewBox=&quot;0 0 24 24&quot;>...</svg>"></textarea>
            </div>
            <small class="family-hint">{{ $t('platform.badge.hint') }}</small>
        </div>
    </div>
</template>

<script lang="ts" src="./form.ts"></script>
<style lang="scss" src="./form.scss"></style>
