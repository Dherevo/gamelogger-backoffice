<template>
    <div id="badges-index-page" class="list-page">
        <Message severity="success" class="m-bottom-20" v-if="message">{{ message }}</Message>
        <Message severity="error" class="m-bottom-20" v-if="loadError">{{ loadError }}</Message>
        <AppTable :table="table">
            <template #header>
                <div class="header flex-center gap-20" style="justify-content: space-between;">
                    <h1 class="h6 m-bottom-0">{{ $t('badges.index.title') }}</h1>
                    <Btn ripple link="/badges/create" class="primary">
                        <SvgIcon name="prime/plus"/> {{ $t('badges.index.create') }}
                    </Btn>
                </div>
            </template>
            <template #col-levelsPreview="{ item }">
                <span class="badge-thumbs">
                    <span v-for="l in item.levels" :key="l.key" class="badge-thumb">
                        <img v-if="l.image" :src="l.image" alt="" />
                        <template v-else>{{ l.icon }}</template>
                    </span>
                </span>
            </template>
            <template #col-actions="{ item }">
                <div class="row-actions">
                    <button class="row-btn" :title="$t('generic.edit')" @click.stop="editBadge(item)">
                        <SvgIcon name="gl/pencil"/>
                    </button>
                    <button class="row-btn row-btn--danger" :title="$t('generic.delete')" @click.stop="deleteBadge(item)">
                        <SvgIcon name="gl/trash"/>
                    </button>
                </div>
            </template>
        </AppTable>
    </div>
</template>

<script lang="ts" src="./index.ts"></script>
<style lang="scss" src="./index.scss"></style>
