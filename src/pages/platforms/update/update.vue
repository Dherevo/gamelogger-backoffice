<template>
    <div id="platforms-update-page">
        <form @submit.prevent="save()">
            <div class="page-head">
                <button type="button" class="gl-btn gl-btn--secondary gl-btn--sm" @click="to('/platforms')">
                    <SvgIcon name="gl/arrow-left"/> {{ $t('generic.back') }}
                </button>
                <h1>{{ platform.name || $t('platform.update.title') }}</h1>
            </div>

            <PlatformsForm :platform :validator/>

            <div class="form-actions">
                <button type="submit" class="gl-btn" :disabled="saving">
                    <SvgIcon name="gl/check"/> {{ $t('platform.update.save') }}
                </button>
                <button type="button" class="gl-btn gl-btn--ghost" :disabled="saving" @click="to('/platforms')">{{ $t('generic.cancel') }}</button>
            </div>
        </form>
    </div>
</template>

<script lang="ts" src="./update.ts"></script>
<style lang="scss" src="./update.scss"></style>
