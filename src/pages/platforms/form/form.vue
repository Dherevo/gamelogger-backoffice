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
        </div>
    </div>
</template>

<script lang="ts" src="./form.ts"></script>
<style lang="scss" src="./form.scss"></style>
