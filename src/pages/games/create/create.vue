<template>
    <div id="games-create-page">
        <form @submit.prevent="save()">
            <div class="flex-bottom m-bottom-20" style="justify-content: space-between;">
                <div>
                    <Btn ripple class="link" @click="to('/games')">
                        <SvgIcon name="prime/arrow-left"/> {{ $t('generic.back') }}
                    </Btn>
                    <h1 class="h2 m-bottom-0">{{ $t('game.create.title') }}</h1>
                </div>
                <Btn ripple class="primary" type="submit" :loading="saving">
                    <SvgIcon name="prime/file-edit"/> {{ $t('game.create.save') }}
                </Btn>
            </div>
            <div class="card m-bottom-20 igdb-card">
                <h2 class="h6 m-bottom-15">{{ $t('game.igdb.title') }}</h2>
                <div class="igdb-search">
                    <input v-model="igdbQuery" class="igdb-input" type="text" :placeholder="$t('game.igdb.placeholder')" @keydown.enter.prevent="searchIgdb()" />
                    <Btn ripple class="secondary" :loading="igdbSearching" :disabled="igdbQuery.trim().length < 3" @click="searchIgdb()">{{ $t('game.igdb.search') }}</Btn>
                </div>
                <p v-if="igdbSearched && !igdbResults.length" class="igdb-empty">{{ $t('game.igdb.none') }}</p>
                <div v-for="r in igdbResults" :key="r.igdb_id" class="igdb-result">
                    <img v-if="r.cover" :src="r.cover" class="igdb-cover" alt="" />
                    <div v-else class="igdb-cover igdb-cover-empty"></div>
                    <div class="igdb-info">
                        <strong>{{ r.name }}</strong>
                        <span class="igdb-meta">{{ r.year ?? '' }}<template v-if="r.platforms?.length"> · {{ r.platforms.slice(0, 6).join(', ') }}</template></span>
                    </div>
                    <Btn ripple :class="r.game_id ? 'no-fill small' : 'primary small'" :loading="igdbImporting === r.igdb_id" :disabled="!!igdbImporting" @click="importIgdb(r)">
                        {{ r.game_id ? $t('game.igdb.open') : $t('game.igdb.import') }}
                    </Btn>
                </div>
            </div>
            <GamesForm :game :validator/>
            <div class="card m-top-20">
                <h2 class="h6 m-bottom-15">{{ $t('game.images.title') }}</h2>
                <div class="images-row">
                    <div class="image-block">
                        <span class="image-label">{{ $t('game.labels.icon') }}</span>
                        <FormInput type="image" v-model="iconFile"/>
                    </div>
                    <div class="image-block">
                        <span class="image-label">{{ $t('game.labels.cover') }}</span>
                        <FormInput type="image" v-model="coverFile"/>
                    </div>
                    <div class="image-block">
                        <span class="image-label">{{ $t('game.labels.logo') }}</span>
                        <FormInput type="image" v-model="logoFile"/>
                    </div>
                </div>
            </div>
        </form>
    </div>
</template>

<script lang="ts" src="./create.ts"></script>
<style lang="scss" src="./create.scss"></style>
