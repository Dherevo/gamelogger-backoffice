<template>
    <div id="games-index-page" class="list-page" @click="closeMenus">
        <Message severity="success" class="m-bottom-20" v-if="message">{{ message }}</Message>
        <AppTable :table="table">
            <template #header>
                <div class="list-toolbar">
                    <h1 class="h6 m-bottom-0">{{ $t('game.index.title') }}</h1>

                    <div class="toolbar-search">
                        <FormInput v-model="table.filters.search"
                                   type="search"
                                   :placeholder="$t('generic.search')"
                                   @stop="table.refresh()"/>
                    </div>

                    <div class="toolbar-actions">

                        <!-- Filters -->
                        <button class="gl-btn gl-btn--secondary" :class="{ active: filtersOpen }" @click.stop="toggleFilters">
                            <SvgIcon name="ionic/filter"/>
                            {{ $t('game.index.filters') }}
                            <span v-if="activeFilterCount" class="count-badge">{{ activeFilterCount }}</span>
                        </button>

                        <!-- Visible columns -->
                        <div class="menu-wrap" @click.stop>
                            <button class="gl-btn gl-btn--secondary" :class="{ active: columnsOpen }" @click="toggleColumns">
                                <SvgIcon name="tabler/eye-cog"/>
                                {{ $t('game.index.columns') }}
                            </button>
                            <div v-if="columnsOpen" class="menu-panel columns-panel">
                                <div class="menu-title">{{ $t('game.index.columnsHint') }}</div>
                                <label v-for="col in table.columns" :key="col.name" class="column-check">
                                    <input type="checkbox" :checked="col.visible !== false" @change="setColumnVisible(col, $event.target.checked)" />
                                    <span>{{ col.header }}</span>
                                </label>
                            </div>
                        </div>

                        <!-- Tools: IGDB names, duplicates, merge -->
                        <div class="menu-wrap" @click.stop>
                            <button class="gl-btn gl-btn--secondary" :class="{ active: toolsOpen }" @click="toggleTools">
                                {{ $t('game.index.tools') }}
                                <span class="caret">▾</span>
                            </button>
                            <div v-if="toolsOpen" class="menu-panel tools-panel">
                                <button class="menu-item" :disabled="fetchingNames" @click="runTool(fetchIgdbNames)">
                                    <strong>{{ fetchingNames ? $t('game.index.fetchingNames') : $t('game.index.names') }}</strong>
                                    <small>{{ $t('game.index.namesHint') }}</small>
                                </button>
                                <button class="menu-item" :disabled="linkingIgdb" @click="runTool(linkIgdbAll)">
                                    <strong>{{ linkingIgdb ? $t('game.index.linkingIgdb', { n: linkedSoFar }) : $t('game.index.linkIgdb') }}</strong>
                                    <small>{{ $t('game.index.linkIgdbHint') }}</small>
                                </button>
                                <button class="menu-item" :disabled="loadingTime" @click="runTool(loadTimeToBeat)">
                                    <strong>{{ loadingTime ? $t('game.index.loadingTime', { n: timeSoFar }) : $t('game.index.time') }}</strong>
                                    <small>{{ $t('game.index.timeHint') }}</small>
                                </button>
                                <button class="menu-item" @click="runTool(openDuplicates)">
                                    <strong>{{ $t('game.duplicates.open') }}</strong>
                                    <small>{{ $t('game.index.duplicatesHint') }}</small>
                                </button>
                                <button class="menu-item" :disabled="merging" @click="runTool(mergeDuplicates)">
                                    <strong>{{ merging ? $t('game.index.merging') : $t('game.index.merge') }}</strong>
                                    <small>{{ $t('game.index.mergeHint') }}</small>
                                </button>
                            </div>
                        </div>

                        <!-- Main action -->
                        <Btn ripple link="/games/create" class="primary">
                            <SvgIcon name="prime/plus"/> {{ $t('game.index.create') }}
                        </Btn>
                    </div>
                </div>

                <!-- Filters panel, grouped -->
                <div v-if="filtersOpen" class="filters-panel" @click.stop>
                    <div class="filter-group">
                        <div class="filter-group-title">{{ $t('game.index.groupData') }}</div>
                        <div class="filter-group-fields">
                            <SuggestInput :label="$t('game.labels.publisher')" v-model="table.filters.publisher" :fetch="suggestPublishers" @update:modelValue="applyFiltersSoon"/>
                            <SuggestInput :label="$t('game.labels.developer')" v-model="table.filters.developer" :fetch="suggestDevelopers" @update:modelValue="applyFiltersSoon"/>
                            <FormInput type="number" :label="$t('game.filters.yearFrom')" v-model="table.filters.year_from" @stop="applyFilters"/>
                            <FormInput type="number" :label="$t('game.filters.yearTo')" v-model="table.filters.year_to" @stop="applyFilters"/>
                        </div>
                    </div>

                    <div class="filter-group">
                        <div class="filter-group-title">{{ $t('game.index.groupState') }}</div>
                        <div class="filter-group-fields">
                            <FormInput type="select" :label="$t('game.labels.hidden')" :options="yesNo()" :required="false" v-model="table.filters.hidden" @update:modelValue="applyFilters"/>
                            <FormInput type="select" :label="$t('game.labels.story')" :options="yesNo()" :required="false" v-model="table.filters.story" @update:modelValue="applyFilters"/>
                            <FormInput type="select" :label="$t('game.labels.achievements')" :options="yesNo()" :required="false" v-model="table.filters.achievements" @update:modelValue="applyFilters"/>
                            <FormInput type="select" :label="$t('game.filters.source')" :options="sourceOptions()" :required="false" v-model="table.filters.source" @update:modelValue="applyFilters"/>
                        </div>
                    </div>

                    <div class="filter-group">
                        <div class="filter-group-title">{{ $t('game.index.groupCatalog') }}</div>
                        <div class="filter-group-fields">
                            <FormInput type="select" :label="$t('game.filters.platform')" :options="platformOptions" :required="false" v-model="table.filters.platform_id" @update:modelValue="applyFilters"/>
                            <FormInput type="select" :label="$t('game.filters.missing')" :options="missingOptions()" :required="false" v-model="table.filters.missing" @update:modelValue="applyFilters"/>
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
                    <button v-for="src in item.sync_sources" :key="src" class="row-btn" :class="{ busy: syncing[item.id + src] }"
                            :title="syncLabel(src)" :disabled="syncing[item.id + src]" @click.stop="syncFrom(item, src)">
                        <SvgIcon :name="syncIcon(src)"/>
                    </button>
                    <router-link :to="`/games/update/${item.id}`" class="row-btn" :title="$t('generic.edit')">
                        <SvgIcon name="gl/pencil"/>
                    </router-link>
                    <button class="row-btn row-btn--danger" :title="$t('generic.delete')" @click.stop="deleteGame(item)">
                        <SvgIcon name="gl/trash"/>
                    </button>
                </div>
            </template>
        </AppTable>
    </div>
</template>

<script lang="ts" src="./index.ts"></script>
<style lang="scss" src="./index.scss"></style>
