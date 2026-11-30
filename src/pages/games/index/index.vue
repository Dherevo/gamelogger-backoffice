<template>
    <div id="games-index-page">
        <Message severity="success" class="m-bottom-20" v-if="message">{{ message }}</Message>
        <AppTable :table="table">
            <template #header>
                <div class="header flex-center gap-20" style="justify-content: space-between;">
                    <h1 class="h6 m-bottom-0">{{ $t('game.index.title') }}</h1>
                    <div class="flex-center gap-10">
                        <FormInput  v-model="table.filters.search"
                                    type="search"
                                    :placeholder="$t('generic.search')"
                                    @stop="table.refresh()"/>
                        <Btn ripple class="secondary" :disabled="fetchingNames" @click="fetchIgdbNames()">
                            {{ fetchingNames ? $t('game.index.fetchingNames') : $t('game.index.names') }}
                        </Btn>
                        <Btn ripple class="secondary" link="/game-duplicates">{{ $t('game.duplicates.open') }}</Btn>
                        <Btn ripple class="secondary" :disabled="merging" @click="mergeDuplicates()">
                            {{ merging ? $t('game.index.merging') : $t('game.index.merge') }}
                        </Btn>
                        <Btn ripple link="/games/create" class="primary">
                            <SvgIcon name="prime/plus"/> {{ $t('game.index.create') }}
                        </Btn>
                    </div>
                </div>
            </template>
        </AppTable>
    </div>
</template>

<script lang="ts" src="./index.ts"></script>
<style lang="scss" src="./index.scss"></style>
