<template>
    <div id="games-duplicates-page">
        <div class="header flex-center gap-20" style="justify-content: space-between;">
            <h1 class="h6 m-bottom-0">{{ $t('game.duplicates.title') }}</h1>
            <Btn ripple class="secondary" link="/games">{{ $t('game.duplicates.back') }}</Btn>
        </div>

        <div class="dup-group dup-manual">
            <h2 class="h6">{{ $t('game.duplicates.manualTitle') }}</h2>
            <p class="hint">{{ $t('game.duplicates.manualHint') }}</p>
            <div class="dup-pickers">
                <div v-for="i in [0, 1]" :key="i" class="dup-picker">
                    <div v-if="picked[i]" class="dup-picked">
                        <span class="dup-name">{{ picked[i]?.name }}</span>
                        <span class="dup-meta">#{{ picked[i]?.id }} · {{ picked[i]?.platforms.length ? picked[i]?.platforms.join(', ') : '—' }}</span>
                        <a href="#" @click.prevent="unpick(i)">{{ $t('game.duplicates.change') }}</a>
                    </div>
                    <template v-else>
                        <input v-model="query[i]" type="text" :placeholder="$t('game.duplicates.search')" @input="typed(i)" />
                        <ul v-if="results[i].length" class="dup-results">
                            <li v-for="r in results[i]" :key="r.id" @click="pick(i, r)">
                                <span class="dup-name">{{ r.name }}</span>
                                <span class="dup-meta">#{{ r.id }}<template v-if="r.year"> · {{ r.year }}</template> · {{ r.platforms.length ? r.platforms.join(', ') : '—' }}</span>
                            </li>
                        </ul>
                    </template>
                </div>
            </div>
        </div>

        <p class="hint">{{ $t('game.duplicates.hint') }}</p>

        <p v-if="loading">{{ $t('game.duplicates.loading') }}</p>
        <p v-else-if="!shown.length">{{ $t('game.duplicates.none') }}</p>

        <div v-for="g in shown" :key="g.key" class="dup-group">
            <div class="dup-cols">
                <span>{{ $t('game.duplicates.stays') }}</span>
                <span>{{ $t('game.duplicates.images') }}</span>
            </div>
            <div v-for="x in g.games" :key="x.id" class="dup-game" :class="{ keep: targetOf(g).id === x.id }">
                <input type="radio" :name="'t-' + g.key" :checked="targetOf(g).id === x.id" @change="setTarget(g, x.id)" />
                <input type="radio" :name="'i-' + g.key" :checked="imagesOf(g) === x.id" @change="setImages(g, x.id)" />
                <span class="dup-imgs">
                    <img v-for="im in images(x)" :key="im.type" :src="im.url" :title="im.type" :class="im.type" />
                </span>
                <span class="dup-name">{{ x.name }}</span>
                <span class="dup-meta">#{{ x.id }}<template v-if="x.year"> · {{ x.year }}</template> · {{ x.platforms.length ? x.platforms.join(', ') : '—' }}</span>
            </div>
            <p v-if="g.conflict" class="dup-conflict">{{ $t('game.duplicates.sameInManual') }}</p>

            <div class="dup-actions">
                <input v-model="newName[g.key]" class="dup-rename" type="text" :placeholder="$t('game.duplicates.rename', { name: targetOf(g).name })" />
                <Btn v-if="g.key !== 'manual'" ripple class="secondary" :disabled="busy" @click="notDuplicates(g)">{{ $t('game.duplicates.notDuplicates') }}</Btn>
                <Btn ripple class="primary" :disabled="busy || g.conflict" @click="merge(g)">{{ $t('game.duplicates.merge') }}</Btn>
            </div>
        </div>
    </div>
</template>

<script lang="ts" src="./duplicates.ts"></script>
<style lang="scss" src="./duplicates.scss"></style>
