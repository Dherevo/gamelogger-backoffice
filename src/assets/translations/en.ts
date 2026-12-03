import { Utils } from 'lib';
import { locale_en } from './base/en';

const en = Utils.merge(locale_en, {

    login: {
        notAdmin: "This account does not have administrator permissions.",
    },

    profile: {
        title: "My profile",
        save: "Save",
        passwordHint: "Leave blank to keep the current password.",
        notifications: {
            success: "Profile updated successfully",
            error: "Error updating profile",
        },
    },

    backoffice: {
        pagination: "Showing {first}-{last} of {totalRecords} results",
        logoutConfirm: "Are you sure you want to log out?",
        sidebar: {
            users: {
                label: "Users",
                items: {
                    list: "Users",
                },
            },
            catalog: {
                label: "Catalog",
                items: {
                    games: "Games",
                    platforms: "Platforms",
                },
            },
        },
    },

    users: {
        index: {
            title: "Users",
            create: "New user",
        },
        labels: {
            nickname: "Nickname",
            admin: "Administrator",
            steamId: "Steam ID",
            steamLinked: "Has Steam",
            locale: "Language",
            visibility: "Profile visibility",
            games: "Games",
            completed: "Completed",
            lastSync: "Last sync",
            createdAt: "Signed up",
        },
        placeholders: {
            name: "Name",
            nickname: "Nickname",
            email: "Email",
            password: "Password",
            steamId: "SteamID64 (17 digits, e.g. 76561198…)",
        },
        form: {
            passwordHint: "Leave empty to keep the current password.",
            steamHint: "Changing it imports the library of the new account. Leaving it empty unlinks it (games already imported stay).",
            openSteam: "Open the profile on Steam",
            localeNone: "No language",
            groupAccount: "Account",
            groupProfile: "Profile",
            groupActivity: "Activity",
            visibilityHint: "Public: everyone. Friends: only their friends. Private: nobody.",
        },
        errors: {
            name: "Name is required",
            nickname: "Nickname is required",
            password: "Password is required",
            emailInUse: "This email is already registered",
            nicknameInUse: "This nickname is already taken",
            steam_invalid_id: "The Steam ID must be 17 digits starting with 7656119",
            steam_already_linked: "This Steam account is already linked to another user",
            steam_not_found: "No Steam profile found for this ID",
            steam_error: "Could not verify the Steam account",
        },
        visibility: {
            public: "Public",
            friends: "Friends",
            private: "Private",
        },
        filters: {
            localeNone: "No language",
            hasGames: "Has games",
            createdFrom: "Signed up from",
            createdTo: "Signed up to",
            deactivated: "Deactivated",
        },
        create: {
            title: "New user",
            save: "Save",
            notifications: {
                success: "User created successfully",
                error: "Error creating the user",
            },
        },
        update: {
            title: "Edit user",
            save: "Save",
            notifications: {
                success: "User updated successfully",
                error: "Error updating the user",
            },
        },
        modals: {
            delete: {
                title: "Delete user",
                text: "Are you sure you want to delete this user? This action is irreversible.",
                button: "Delete",
                error: "Error deleting the user",
            },
        },
    },

    gameImage: {
        title: "User images",
        empty: "No user has uploaded images for this game.",
        types: { cover: "Vertical poster", icon: "Horizontal image", logo: "Logo" },
        labels: { image: "Image", type: "Type", game: "Game", user: "User", usedBy: "In use", date: "Date" },
        delete: { title: "Delete the image", text: "Delete this image? Users who picked it go back to the original one.", button: "Delete", error: "Could not delete the image" },
    },

    game: {
        tabs: {
            data: "Game data",
            platforms: "Platforms",
            images: "Images",
            languages: "Languages",
            achievements: "Achievements",
            imagesGame: "Game",
            imagesPlayers: "Players",
        },
        igdb: {
            title: "Import from IGDB",
            placeholder: "Search a game on IGDB (e.g. Golden Sun)",
            search: "Search",
            none: "IGDB found no game.",
            import: "Import",
            open: "Open",
            imported: "Game imported with its platforms.",
            existing: "This game was already in the catalog.",
            errors: { search: "Could not search IGDB.", import: "Could not import the game." },
        },
        duplicates: {
            open: "Duplicates",
            title: "Duplicate games",
            back: "Back to games",
            hint: "Games with the same name apart from punctuation, case or spaces. Pick the one that stays; the others move into it (platforms, libraries, collections...) and are deleted.",
            loading: "Loading...",
            none: "No possible duplicates.",
            rename: "New name (empty = «{{name}}»)",
            notDuplicates: "Not duplicates",
            merge: "Merge",
            confirm: "«{{keep}}» stays and {{n}} game(s) merge into it:",
            done: "Merged.",
            samePlatform: "They share a platform: they cannot be merged as they are.",
            error: "Could not merge.",
            images: "Images",
            stays: "Stays",
            manualTitle: "Merge by hand",
            manualHint: "Search two games from different platforms (e.g. Fallout on Steam and Fallout Classic on GOG) and merge them. Pick which one stays and whose images you keep.",
            search: "Search a game...",
            change: "Change",
            noResults: "No results.",
            sameInManual: "Two games of the same platform cannot be merged.",
            pickTwo: "Pick two different games.",
        },
        index: {
            title: "Games",
            create: "New game",
            syncSteam: "Sync with Steam",
            syncPsn: "Fill in data from PlayStation",
            syncRa: "Sync with RetroAchievements",
            syncDone: "«{{name}}» updated.",
            syncError: "The game could not be synced.",
            filters: "Filters",
            columns: "Columns",
            columnsHint: "Tick the columns you want to see",
            tools: "Tools",
            groupData: "Data",
            groupState: "State",
            groupCatalog: "Catalog",
            namesHint: "Fills the Spanish and English names from IGDB",
            duplicatesHint: "Review games with the same name by hand",
            mergeHint: "Merges IGDB games that are already on Steam",
            merge: "Merge IGDB duplicates",
            merging: "Merging…",
            names: "IGDB names",
            fetchingNames: "Fetching...",
            namesNone: "IGDB has no new names.",
            namesConfirm: "{{n}} names (Spanish/English) will be filled from IGDB, without touching any existing translation:",
            namesDone: "{{n}} names stored.",
            namesError: "Could not fetch the names.",
            mergeNone: "There are no duplicates.",
            mergeConfirm: "{{n}} games will be merged into their Steam game:",
            mergeDone: "{{n}} games merged.",
            mergeError: "The merge failed.",
        },
        labels: {
            name: "Name",
            year: "Year",
            publisher: "Publisher",
            developer: "Developer",
            hidden: "Hidden",
            icon: "Icon",
            logo: "Logo",
            cover: "Vertical image",
            achievements: "Achievements",
            story: "Story completed",
            platforms: "Platforms",
            genres: "Genres",
        },
        filters: {
            yearFrom: "Year from",
            yearTo: "Year to",
            source: "Source",
            allFamily: "all",
            sources: { steam: "Steam", psn: "PlayStation", retroachievements: "RetroAchievements", igdb: "IGDB", manual: "Added by hand" },
            manual: "Added by hand",
            platform: "Platform",
            missing: "Missing",
            missingOptions: {
                icon: "Icon",
                logo: "Logo",
                publisher: "Publisher",
                developer: "Developer",
                year: "Year",
                genres: "Genres",
            },
        },
        placeholders: {
            name: "Game name",
            year: "Release year",
            publisher: "Publisher",
            developer: "Developer",
            genres: "Add genres",
        },
        suggest: {
            create: "Create '{{name}}'",
        },
        errors: {
            name: "Name is required",
            hasLibraryEntries: "Cannot delete a game that exists in player libraries.",
        },
        create: {
            title: "New game",
            save: "Save",
            notifications: {
                success: "Game created successfully",
                error: "Error creating the game",
            },
        },
        update: {
            title: "Edit game",
            save: "Save",
            notifications: {
                success: "Game updated successfully",
                error: "Error updating the game",
            },
        },
        modals: {
            delete: {
                title: "Delete game",
                text: "Are you sure you want to delete this game?",
                button: "Delete",
                error: "Error deleting the game",
            },
        },
        languages: {
            title: "Languages",
            save: "Save languages",
            empty: "This game has no languages yet",
            text: "Text",
            audio: "Voices",
            mod: "Mod",
            modUrl: "Mod link",
            select: "Pick a language",
            add: "Add",
            notifications: {
                success: "Languages saved successfully",
                error: "Error saving the languages",
            },
            errors: {
                url: "The mod link must be an http(s) URL",
            },
        },
        translations: {
            defaultIsEnglish: "The name above is the default (English): only the translations are here.",
            title: "Name translations",
            name: "Name",
            save: "Save translations",
            notifications: {
                success: "Translations saved successfully",
                error: "Error saving the translations",
            },
        },
        images: {
            sync: {
                button: "Sync now",
                notifications: { success: "Game synced with Steam" },
                errors: { noSteam: "This game has no Steam entry to sync from.", generic: "Could not sync with Steam." },
            },
            title: "Images",
            notifications: {
                success: "Image saved successfully",
                error: "Error processing the image",
            },
        },
        platforms: {
            title: "Platforms",
            add: "Add",
            empty: "This game has no platforms attached yet.",
            selectPlatform: "Select a platform",
            keyPlaceholder: "Key (Steam appid, PSN id...)",
            keyLocked: "The key can't be edited once attached. To correct it, remove the platform and add it again.",
            errors: {
                keyTaken: "This key is already in use by another game.",
                add: "Error adding the platform",
                update: "Error updating the key",
                remove: "Error removing the platform",
                hasLibraryEntries: "Cannot remove a platform that has player library entries.",
            },
            notifications: {
                keySaved: "Key saved successfully",
            },
            modals: {
                remove: {
                    title: "Remove platform",
                    text: "Are you sure you want to remove the platform \"{{name}}\" from this game?",
                    button: "Remove",
                },
            },
        },
        achievements: {
            defaultIsEnglish: "The text above is the default (English): only the translations are here.",
            noPlatforms: "This game has no platform yet: add one in the Platforms tab.",
            title: "Achievements",
            empty: "This game has no synced achievements yet. Games nobody has played have none until they are synced: use \"Sync from Steam\".",
            sync: {
                button: "Sync from Steam",
                notifications: {
                    success: "Achievements synced: {{added}} new ({{total}} in total)",
                },
                errors: {
                    noSteam: "This game has no Steam entry to read achievements from.",
                    generic: "Could not sync the achievements from Steam",
                },
            },
            ra: {
                button: "RetroAchievements achievements",
                searching: "Searching RetroAchievements...",
                noConsole: "None of this game's platforms has a console on RetroAchievements (Game Boy, GBA, SNES...).",
                already: "{{n}} imported",
                noMatch: "No game matches by title.",
                manualPlaceholder: "Game ID or address on retroachievements.org (e.g. retroachievements.org/game/1234)",
                manualImport: "Import by ID",
                count: "{{n}} achievements",
                import: "Import",
                imported: "Achievements imported: {{added}} new ({{total}} in total)",
                errors: {
                    notConfigured: "RetroAchievements is not set up on the server.",
                    alreadyUsed: "That RetroAchievements game is already linked to another game.",
                    invalidId: "That is not a valid RetroAchievements ID or address.",
                    none: "That game has no achievements on RetroAchievements.",
                    generic: "Could not reach RetroAchievements.",
                },
            },
            titlePlaceholder: "Achievement title",
            description: "Description",
            translations: "Translations",
            page: "{{page}} of {{total}} ({{count}} total)",
            story: {
                current: "Story-completed achievement",
                hint: "Pick the achievement that means \"story completed\": players who unlock it get the game marked as completed, even without the 100%.",
                mark: "Mark as story",
                isStory: "This is the story one",
                remove: "Remove",
                modals: {
                    mark: {
                        title: "Mark as the story-completed achievement",
                        text: "\"{{title}}\" will be marked as the achievement that completes this game's story (only one is allowed: a previous one will be unmarked). Players who already have it unlocked get the game as completed now; the rest when they sync.",
                        button: "Mark",
                    },
                },
                notifications: {
                    marked: "Achievement marked. Players marked as completed now: {{count}}",
                    unmarked: "Achievement unmarked. Games already completed stay completed.",
                    error: "Could not change the story achievement",
                },
            },
            notifications: {
                success: "Achievement saved successfully",
                error: "Error saving the achievement",
            },
        },
    },

    platform: {
        index: {
            title: "Platforms",
            create: "New platform",
        },
        family: {
            none: "None (listed alone)",
            new: "+ New family...",
            newLabel: "New family name",
        },
        hints: {
            slug: "Part of this platform's address. It comes out as:",
            family: "Platforms with the same family are grouped in the library menu.",
        },
        labels: {
            slug: "Library address (slug)",
            family: "Menu family",
            name: "Name",
        },
        placeholders: {
            slug: "e.g. ps4, steam (empty = made from the name)",
            family: "e.g. PlayStation, PC, Nintendo (empty = listed alone)",
            name: "Platform name",
        },
        errors: {
            slug_invalid: "Only letters, numbers and dashes, with at least a letter.",
            slug_exists: "Another platform already has this slug.",
            slug_family: "This slug is a family name: its address would be mixed up.",
            name: "Name is required",
            exists: "A platform with this name already exists.",
            inUse: "Cannot delete a platform with games or linked accounts.",
        },
        create: {
            title: "New platform",
            save: "Save",
            notifications: {
                success: "Platform created successfully",
                error: "Error creating the platform",
            },
        },
        update: {
            title: "Edit platform",
            save: "Save",
            notifications: {
                success: "Platform updated successfully",
                error: "Error updating the platform",
            },
        },
        modals: {
            delete: {
                title: "Delete platform",
                text: "Are you sure you want to delete this platform?",
                button: "Delete",
                error: "Error deleting the platform",
            },
        },
    },

});

export default en;
