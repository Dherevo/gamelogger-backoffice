<template>
    <div id="platforms-index-page" class="list-page">
        <Message severity="success" class="m-bottom-20" v-if="message">{{ message }}</Message>
        <AppTable :table="table">
            <template #header>
                <div class="header flex-center gap-20" style="justify-content: space-between;">
                    <h1 class="h6 m-bottom-0">{{ $t('platform.index.title') }}</h1>
                    <Btn ripple link="/platforms/create" class="primary">
                        <SvgIcon name="prime/plus"/> {{ $t('platform.index.create') }}
                    </Btn>
                </div>
            </template>
            <template #col-actions="{ item }">
                <div class="row-actions">
                    <button class="row-btn" :title="$t('generic.edit')" @click.stop="editPlatform(item)">
                        <SvgIcon name="gl/pencil"/>
                    </button>
                    <button class="row-btn row-btn--danger" :title="$t('generic.delete')" @click.stop="deletePlatform(item)">
                        <SvgIcon name="gl/trash"/>
                    </button>
                </div>
            </template>
        </AppTable>
    </div>
</template>

<script lang="ts" src="./index.ts"></script>
<style lang="scss" src="./index.scss"></style>
