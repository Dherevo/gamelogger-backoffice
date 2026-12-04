<template>
    <div class="platforms-form">
        <section class="form card">
            <h2 class="section-title">{{ $t('platform.sections.general') }}</h2>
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
        </section>

        <section class="form card">
            <h2 class="section-title">{{ $t('platform.badge.title') }}</h2>
            <p class="section-intro">{{ $t('platform.badge.intro') }}</p>
            <div class="badge-editor">
                <div class="badge-preview" :title="platform.name">
                    <div class="badge-square" :style="{ backgroundColor: platform.badge_color || '#374151', color: platform.badge_fg || '#ffffff' }">
                        <span v-if="maskUrl" class="badge-ico" :style="{ maskImage: maskUrl, webkitMaskImage: maskUrl, backgroundColor: platform.badge_fg || '#ffffff' }"></span>
                        <template v-else>{{ platform.badge_label || platform.name }}</template>
                        <small v-if="maskUrl && platform.badge_label" class="badge-sub">{{ platform.badge_label }}</small>
                    </div>
                    <span class="badge-preview-caption">{{ $t('platform.badge.preview') }}</span>
                </div>

                <div class="badge-fields">
                    <div class="family-field">
                        <label class="family-label">{{ $t('platform.badge.logo') }}</label>
                        <div class="logo-actions">
                            <button type="button" class="logo-btn" @click="pickFile">{{ $t('platform.badge.upload') }}</button>
                            <button type="button" class="logo-btn logo-btn--ghost" v-if="platform.badge_icon" @click="removeLogo">{{ $t('platform.badge.remove') }}</button>
                            <input ref="svgFile" type="file" accept=".svg,image/svg+xml" class="logo-file" @change="onFile" />
                        </div>
                        <small v-if="fileError" class="logo-error">{{ fileError }}</small>
                        <details class="logo-code">
                            <summary>{{ $t('platform.badge.paste') }}</summary>
                            <textarea class="badge-svg" rows="5" v-model="platform.badge_icon" placeholder="<svg viewBox=&quot;0 0 24 24&quot;>...</svg>"></textarea>
                        </details>
                    </div>

                    <div class="badge-colors">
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
                    </div>

                    <FormInput  v-model="platform.badge_label"
                                :label="$t('platform.badge.label')"
                                :placeholder="$t('platform.badge.labelPlaceholder')"/>
                    <small class="family-hint">{{ maskUrl ? $t('platform.badge.hintLogo') : $t('platform.badge.hintNoLogo') }}</small>
                </div>
            </div>
        </section>
    </div>
</template>

<script lang="ts" src="./form.ts"></script>
<style lang="scss" src="./form.scss"></style>
