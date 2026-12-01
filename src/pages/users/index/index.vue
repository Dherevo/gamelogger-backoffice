<template>
    <div id="users-index-page" class="list-page" @click="filtersOpen = false">
        <Message severity="success" class="m-bottom-20" v-if="message">{{ message }}</Message>
        <AppTable :table="table">
            <template #header>
                <div class="list-toolbar">
                    <h1 class="h6 m-bottom-0">{{ $t('users.index.title') }}</h1>

                    <div class="toolbar-search">
                        <FormInput v-model="table.filters.search"
                                   type="search"
                                   :placeholder="$t('generic.search')"
                                   @stop="table.refresh()"/>
                    </div>

                    <div class="toolbar-actions">
                        <button class="gl-btn gl-btn--secondary" :class="{ active: filtersOpen }" @click.stop="filtersOpen = !filtersOpen">
                            <SvgIcon name="ionic/filter"/>
                            {{ $t('game.index.filters') }}
                            <span v-if="activeFilterCount" class="count-badge">{{ activeFilterCount }}</span>
                        </button>

                        <Btn ripple link="/users/create" class="primary">
                            <SvgIcon name="prime/plus"/> {{ $t('users.index.create') }}
                        </Btn>
                    </div>
                </div>

                <!-- Filters panel, grouped -->
                <div v-if="filtersOpen" class="filters-panel" @click.stop>
                    <div class="filter-group">
                        <div class="filter-group-title">{{ $t('users.filters.groupAccount') }}</div>
                        <div class="filter-group-fields">
                            <FormInput type="select" :label="$t('users.labels.admin')" :options="yesNo()" :required="false" v-model="table.filters.admin" @update:modelValue="applyFilters"/>
                            <FormInput type="select" :label="$t('users.labels.steamLinked')" :options="yesNo()" :required="false" v-model="table.filters.steam" @update:modelValue="applyFilters"/>
                            <FormInput type="select" :label="$t('users.filters.deactivated')" :options="yesNo()" :required="false" v-model="table.filters.deleted" @update:modelValue="applyFilters"/>
                        </div>
                    </div>

                    <div class="filter-group">
                        <div class="filter-group-title">{{ $t('users.filters.groupProfile') }}</div>
                        <div class="filter-group-fields">
                            <FormInput type="select" :label="$t('users.labels.visibility')" :options="visibilityOptions()" :required="false" v-model="table.filters.visibility" @update:modelValue="applyFilters"/>
                            <FormInput type="select" :label="$t('users.labels.locale')" :options="localeOptions()" :required="false" v-model="table.filters.locale" @update:modelValue="applyFilters"/>
                        </div>
                    </div>

                    <div class="filter-group">
                        <div class="filter-group-title">{{ $t('users.filters.groupActivity') }}</div>
                        <div class="filter-group-fields">
                            <FormInput type="select" :label="$t('users.filters.hasGames')" :options="yesNo()" :required="false" v-model="table.filters.games" @update:modelValue="applyFilters"/>
                            <span></span>
                            <FormInput type="date" :label="$t('users.filters.createdFrom')" v-model="table.filters.created_from" @update:modelValue="applyFilters"/>
                            <FormInput type="date" :label="$t('users.filters.createdTo')" v-model="table.filters.created_to" @update:modelValue="applyFilters"/>
                        </div>
                    </div>

                    <div class="filters-footer">
                        <button class="gl-btn gl-btn--ghost gl-btn--sm" :disabled="!activeFilterCount" @click="clearFilters">
                            {{ $t('table.clearFilters') }}
                        </button>
                    </div>
                </div>
            </template>
            <template #col-actions="{ item }">
                <div class="row-actions">
                    <button class="row-btn" :title="$t('generic.edit')" @click.stop="editUser(item)">
                        <SvgIcon name="gl/pencil"/>
                    </button>
                    <button class="row-btn row-btn--danger" :title="$t('generic.delete')" @click.stop="deleteUser(item)">
                        <SvgIcon name="gl/trash"/>
                    </button>
                </div>
            </template>
        </AppTable>
    </div>
</template>

<script lang="ts" src="./index.ts"></script>
<style lang="scss" src="./index.scss"></style>
