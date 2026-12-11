<template>
    <div id="games-index-page" class="list-page" @click="closeMenus">
        <Message severity="success" class="m-bottom-20" v-if="message">{{ message }}</Message>
        <!-- Import the games of a public Steam profile -->
        <div v-if="importOpen" class="pending-card import-card" @click.stop>
            <div class="pending-head"><strong>{{ $t('game.index.import') }}</strong></div>
            <p class="pending-hint">{{ $t('game.index.importHelp') }}</p>
            <div class="import-form">
                <FormInput v-model="importProfile" :label="$t('game.index.importProfile')" :required="false"/>
                <FormInput type="number" v-model="importLimit" :label="$t('game.index.importLimit')" :required="false"/>
                <label class="column-check"><input type="checkbox" v-model="importPlayed" /><span>{{ $t('game.index.importPlayed') }}</span></label>
                <button type="button" class="gl-btn gl-btn--secondary gl-btn--sm" :disabled="importing || !importProfile.trim()" @click="runImport(true)">{{ $t('game.index.importCount') }}</button>
                <button type="button" class="gl-btn gl-btn--primary gl-btn--sm" :disabled="importing || !importResult || !importResult.new" @click="runImport(false)">{{ $t('game.index.importGo') }}</button>
            </div>
            <div class="import-auto">
                <button type="button" class="gl-btn gl-btn--primary gl-btn--sm" :disabled="importing || !importProfiles.length" @click="startAuto">{{ $t('game.index.autoStart') }}</button>
                <button v-if="auto && auto.running" type="button" class="gl-btn gl-btn--ghost gl-btn--sm" @click="stopAuto">{{ $t('game.index.autoStop') }}</button>
                <span class="pending-count" v-if="auto">
                    {{ auto.running ? $t('game.index.autoRunning', { queued: auto.queued, waiting: auto.waiting, batch: auto.batch }) : $t('game.index.autoIdle', { waiting: auto.waiting }) }}
                </span>
                <button type="button" class="gl-btn gl-btn--ghost gl-btn--sm" @click="refreshAuto">{{ $t('game.index.autoRefresh') }}</button>
            </div>
            <p v-if="importResult" class="pending-count">
                {{ $t('game.index.importResult', { total: importResult.total, known: importResult.known, rejected: importResult.rejected_before, queuedBefore: importResult.already_queued, n: importResult.new }) }}
                <span v-if="importResult.sample.length"> · {{ importResult.sample.join(', ') }}…</span>
            </p>
        </div>

        <!-- Pending work: what still has to be filled in; every game left here is tried again by the system -->
        <div class="pending-card" @click.stop>
            <div class="pending-head">
                <strong>{{ $t('game.index.pendingTitle') }}</strong>
                <span v-if="pending" class="pending-total" :class="{ done: !pending.any }">{{ pending.any }}</span>
            </div>
            <p class="pending-hint">{{ $t('game.index.pendingHint') }}</p>
            <div class="pending-chips">
                <button v-for="k in pendingKeys" :key="k" type="button" class="pending-chip"
                        :class="{ active: table.filters.missing === k, zero: pending && !pending[k] }" @click="setMissing(k)">
                    {{ $t(`game.filters.missingOptions.${k}`) }}
                    <b>{{ pending ? pending[k] : '…' }}</b>
                </button>
            </div>

            <div v-if="table.filters.missing" class="pending-actions">
                <span class="pending-count">
                    <template v-if="allSelected">{{ $t('game.index.pendingAllSelected', { n: allIds.length }) }}</template>
                    <template v-else-if="selectionCount">{{ $t('game.index.pendingSelected', { n: selectionCount }) }}</template>
                    <template v-else>{{ $t('game.index.pendingMatches', { n: total }) }}</template>
                </span>
                <button v-if="!allSelected" type="button" class="gl-btn gl-btn--secondary gl-btn--sm" :disabled="selectingAll || !total" @click="selectAllMatching">
                    {{ $t('game.index.pendingSelectAll', { n: total }) }}
                </button>
                <button v-else type="button" class="gl-btn gl-btn--ghost gl-btn--sm" @click="clearSelection">{{ $t('game.index.pendingClear') }}</button>
                <button type="button" class="gl-btn gl-btn--secondary gl-btn--sm" :disabled="!selectionCount || syncingBulk" @click="syncSelected('steam')">{{ $t('game.index.bulkSyncSteam') }}</button>
                <button type="button" class="gl-btn gl-btn--secondary gl-btn--sm" :disabled="!selectionCount || syncingBulk" @click="syncSelected('igdb')">{{ $t('game.index.bulkSyncIgdb') }}</button>
                <button type="button" class="gl-btn gl-btn--primary gl-btn--sm" :disabled="!selectionCount || syncingBulk" @click="syncSelected('auto')">{{ $t('game.index.bulkSync') }}</button>
                <button type="button" class="gl-btn gl-btn--secondary gl-btn--sm" :disabled="!selectionCount || steamSearching" :title="$t('game.index.steamFindHint')" @click="findSteam">
                    {{ steamSearching ? $t('game.index.steamSearching', { p: steamProgress }) : $t('game.index.steamFind') }}
                </button>
            </div>

            <!-- Steam matches proposed for games that have none: nothing is saved until it is confirmed -->
            <div v-if="steamProposals.length" class="steam-proposals">
                <div class="steam-proposals-head">
                    <strong>{{ $t('game.index.steamProposalsTitle', { n: steamProposals.length }) }}</strong>
                    <button type="button" class="gl-btn gl-btn--primary gl-btn--sm" :disabled="!exactCount" @click="linkAllExact">
                        {{ $t('game.index.steamLinkAll', { n: exactCount }) }}
                    </button>
                    <button type="button" class="gl-btn gl-btn--ghost gl-btn--sm" @click="steamProposals = []">{{ $t('game.index.steamDiscardAll') }}</button>
                </div>
                <div v-for="p in steamProposals" :key="p.game_id" class="steam-proposal">
                    <router-link :to="`/games/update/${p.game_id}`" class="steam-proposal-name" target="_blank">{{ p.name }}</router-link>
                    <div class="steam-candidates">
                        <div v-for="c in p.candidates" :key="c.appid" class="steam-candidate" :class="{ exact: c.exact }">
                            <a :href="`https://store.steampowered.com/app/${c.appid}`" target="_blank" rel="noopener">{{ c.name }}</a>
                            <span v-if="c.exact" class="tag">{{ $t('game.index.steamExact') }}</span>
                            <button v-if="!c.taken_by" type="button" class="gl-btn gl-btn--secondary gl-btn--sm" :disabled="steamLinking[p.game_id]" @click="linkSteam(p, c.appid)">
                                {{ $t('game.index.steamLink') }}
                            </button>
                            <span v-else class="tag taken">{{ $t('game.index.steamTaken', { id: c.taken_by }) }}</span>
                        </div>
                    </div>
                    <button type="button" class="gl-btn gl-btn--ghost gl-btn--sm" @click="discardProposal(p)">{{ $t('game.index.steamDiscard') }}</button>
                </div>
            </div>
        </div>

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
                                <button class="menu-item" @click="runTool(openImport)">
                                    <strong>{{ $t('game.index.import') }}</strong>
                                    <small>{{ $t('game.index.importHint') }}</small>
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
