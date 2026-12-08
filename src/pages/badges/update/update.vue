<template>
    <div id="badges-update-page">
        <form @submit.prevent="save()">
            <div class="page-head">
                <button type="button" class="gl-btn gl-btn--secondary gl-btn--sm" @click="to('/badges')">
                    <SvgIcon name="gl/arrow-left"/> {{ $t('generic.back') }}
                </button>
                <h1>{{ badge.title || $t('badges.update.title') }}</h1>
            </div>

            <BadgesForm :badge/>

            <ul v-if="errors.length" class="form-errors">
                <li v-for="e in errors" :key="e">{{ e }}</li>
            </ul>

            <div class="form-actions">
                <button type="submit" class="gl-btn" :disabled="saving">
                    <SvgIcon name="gl/check"/> {{ $t('badges.update.save') }}
                </button>
                <button type="button" class="gl-btn gl-btn--ghost" :disabled="saving" @click="to('/badges')">{{ $t('generic.cancel') }}</button>
            </div>
        </form>
    </div>
</template>

<script lang="ts" src="./update.ts"></script>
<style lang="scss" src="./update.scss"></style>
