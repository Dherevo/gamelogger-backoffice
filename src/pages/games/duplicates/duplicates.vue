<template>
    <div id="games-duplicates-page">
        <div class="header flex-center gap-20" style="justify-content: space-between;">
            <h1 class="h6 m-bottom-0">{{ $t('game.duplicates.title') }}</h1>
            <Btn ripple class="secondary" link="/games">{{ $t('game.duplicates.back') }}</Btn>
        </div>
        <p class="hint">{{ $t('game.duplicates.hint') }}</p>

        <p v-if="loading">{{ $t('game.duplicates.loading') }}</p>
        <p v-else-if="!groups.length">{{ $t('game.duplicates.none') }}</p>

        <div v-for="g in groups" :key="g.key" class="dup-group">
            <label v-for="x in g.games" :key="x.id" class="dup-game" :class="{ keep: target[g.key] === x.id }">
                <input type="radio" :name="g.key" :value="x.id" v-model="target[g.key]" />
                <span class="dup-name">{{ x.name }}</span>
                <span class="dup-meta">#{{ x.id }}<template v-if="x.year"> · {{ x.year }}</template> · {{ x.platforms.length ? x.platforms.join(', ') : '—' }}</span>
            </label>

            <div class="dup-actions">
                <input v-model="newName[g.key]" class="dup-rename" type="text" :placeholder="$t('game.duplicates.rename', { name: targetOf(g).name })" />
                <Btn ripple class="secondary" :disabled="busy" @click="notDuplicates(g)">{{ $t('game.duplicates.notDuplicates') }}</Btn>
                <Btn ripple class="primary" :disabled="busy" @click="merge(g)">{{ $t('game.duplicates.merge') }}</Btn>
            </div>
        </div>
    </div>
</template>

<script lang="ts" src="./duplicates.ts"></script>
<style lang="scss" src="./duplicates.scss"></style>
