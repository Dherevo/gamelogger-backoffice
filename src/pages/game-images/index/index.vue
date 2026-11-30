<template>
    <div id="game-images-index-page">
        <AppTable :table="table">
            <template #header>
                <div class="header flex-center gap-20" style="justify-content: space-between;">
                    <h1 class="h6 m-bottom-0">{{ $t('gameImage.title') }}</h1>
                    <div class="flex-center gap-10">
                        <FormInput v-model="table.filters.search"
                                   type="search"
                                   :placeholder="$t('generic.search')"
                                   @stop="table.refresh()"/>
                    </div>
                </div>
            </template>
        </AppTable>
    </div>
</template>

<script lang="ts" src="./index.ts"></script>
<style lang="scss" src="./index.scss"></style>
