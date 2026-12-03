import { Utils } from 'lib';
import { locale_ca } from './base/ca';

const ca = Utils.merge(locale_ca, {

    login: {
        notAdmin: "Aquest compte no té permisos d'administrador.",
    },

    profile: {
        title: "El meu perfil",
        save: "Desa",
        passwordHint: "Deixa-ho buit per mantenir la contrasenya actual.",
        notifications: {
            success: "Perfil actualitzat correctament",
            error: "Error en actualitzar el perfil",
        },
    },

    backoffice: {
        pagination: "Mostrant {first}-{last} de {totalRecords} resultats",
        logoutConfirm: "Segur que vols tancar la sessió?",
        sidebar: {
            users: {
                label: "Usuaris",
                items: {
                    list: "Usuaris",
                },
            },
            catalog: {
                label: "Catàleg",
                items: {
                    games: "Jocs",
                    platforms: "Plataformes",
                },
            },
        },
    },

    users: {
        index: {
            title: "Usuaris",
            create: "Nou usuari",
        },
        labels: {
            nickname: "Sobrenom",
            admin: "Administrador",
            steamId: "Steam ID",
            steamLinked: "Té Steam",
            locale: "Idioma",
            visibility: "Visibilitat del perfil",
            games: "Jocs",
            completed: "Completats",
            lastSync: "Darrera sincronització",
            createdAt: "Alta",
        },
        placeholders: {
            name: "Nom",
            nickname: "Sobrenom",
            email: "Correu electrònic",
            password: "Contrasenya",
            steamId: "SteamID64 (17 xifres, p. ex. 76561198…)",
        },
        form: {
            passwordHint: "Deixa-ho buit per mantenir la contrasenya actual.",
            steamHint: "Si el canvies, s'importa la biblioteca del nou compte. Si ho deixes buit, es desvincula (els jocs ja importats es mantenen).",
            openSteam: "Obre el perfil a Steam",
            localeNone: "Sense idioma",
            groupAccount: "Compte",
            groupProfile: "Perfil",
            groupActivity: "Activitat",
            visibilityHint: "Públic: tothom. Amics: només els seus amics. Privat: ningú.",
        },
        errors: {
            name: "El nom és obligatori",
            nickname: "El sobrenom és obligatori",
            password: "La contrasenya és obligatòria",
            emailInUse: "Aquest correu ja està registrat",
            nicknameInUse: "Aquest sobrenom ja està en ús",
            steam_invalid_id: "L'ID de Steam ha de tenir 17 xifres i començar per 7656119",
            steam_already_linked: "Aquest compte de Steam ja està vinculat a un altre usuari",
            steam_not_found: "No s'ha trobat cap perfil de Steam amb aquest ID",
            steam_error: "No s'ha pogut verificar el compte de Steam",
        },
        visibility: {
            public: "Públic",
            friends: "Amics",
            private: "Privat",
        },
        filters: {
            localeNone: "Sense idioma",
            hasGames: "Té jocs",
            createdFrom: "Alta des de",
            createdTo: "Alta fins a",
            deactivated: "Desactivat",
        },
        create: {
            title: "Nou usuari",
            save: "Desa",
            notifications: {
                success: "Usuari creat correctament",
                error: "Error en crear l'usuari",
            },
        },
        update: {
            title: "Edita usuari",
            save: "Desa",
            notifications: {
                success: "Usuari actualitzat correctament",
                error: "Error en actualitzar l'usuari",
            },
        },
        modals: {
            delete: {
                title: "Elimina usuari",
                text: "Segur que vols eliminar aquest usuari? Aquesta acció és irreversible.",
                button: "Elimina",
                error: "Error en eliminar l'usuari",
            },
        },
    },

    gameImage: {
        title: "Imatges d'usuaris",
        empty: "Cap usuari ha pujat imatges per a aquest joc.",
        types: { cover: "Pòster vertical", icon: "Imatge horitzontal", logo: "Logo" },
        labels: { image: "Imatge", type: "Tipus", game: "Joc", user: "Usuari", usedBy: "En ús", date: "Data" },
        delete: { title: "Elimina la imatge", text: "Segur que vols eliminar aquesta imatge? Els usuaris que l'havien triat tornaran a veure la imatge original.", button: "Elimina", error: "Error en eliminar la imatge" },
    },

    game: {
        tabs: {
            data: "Dades del joc",
            platforms: "Plataformes",
            images: "Imatges",
            languages: "Idiomes",
            achievements: "Assoliments",
            imagesGame: "Del joc",
            imagesPlayers: "Dels jugadors",
        },
        igdb: {
            title: "Importa des d'IGDB",
            placeholder: "Cerca un joc a IGDB (p. ex. Golden Sun)",
            search: "Cerca",
            none: "IGDB no ha trobat cap joc.",
            import: "Importa",
            open: "Obre",
            imported: "Joc importat amb les seves plataformes.",
            existing: "Aquest joc ja era al catàleg.",
            errors: { search: "No s'ha pogut cercar a IGDB.", import: "No s'ha pogut importar el joc." },
        },
        duplicates: {
            open: "Duplicats",
            title: "Jocs duplicats",
            back: "Torna als jocs",
            hint: "Jocs amb el mateix nom llevat de signes, majúscules o espais. Marca el que es queda; els altres hi passen (plataformes, biblioteques, col·leccions...) i s'esborren.",
            loading: "Carregant...",
            none: "No hi ha cap possible duplicat.",
            rename: "Nou nom (buit = «{{name}}»)",
            notDuplicates: "No són duplicats",
            merge: "Fusionar",
            confirm: "Es queda «{{keep}}» i s'hi fusionen {{n}} joc(s):",
            done: "Fusionat.",
            samePlatform: "Tenen la mateixa plataforma: no es poden fusionar així.",
            error: "No s'ha pogut fusionar.",
            images: "Fotos",
            stays: "Es queda",
            manualTitle: "Fusiona a mà",
            manualHint: "Busca dos jocs de plataformes diferents (p. ex. Fallout a Steam i Fallout Classic a GOG) i fusiona'ls. Tria quin es queda i de quin vols les fotos.",
            search: "Busca un joc...",
            change: "Canvia",
            noResults: "Cap resultat.",
            sameInManual: "Dos jocs de la mateixa plataforma no es poden fusionar.",
            pickTwo: "Tria dos jocs diferents.",
        },
        index: {
            title: "Jocs",
            create: "Nou joc",
            syncSteam: "Sincronitza amb Steam",
            syncPsn: "Omple dades de PlayStation",
            syncRa: "Sincronitza amb RetroAchievements",
            syncDone: "«{{name}}» actualitzat.",
            syncError: "No s'ha pogut sincronitzar el joc.",
            filters: "Filtres",
            columns: "Columnes",
            columnsHint: "Marca les columnes que vols veure",
            tools: "Eines",
            groupData: "Dades",
            groupState: "Estat",
            groupCatalog: "Catàleg",
            namesHint: "Omple els noms en castellà i anglès des d'IGDB",
            duplicatesHint: "Revisa a mà els jocs amb el mateix nom",
            mergeHint: "Fusiona els jocs d'IGDB que ja són a Steam",
            merge: "Fusiona duplicats d'IGDB",
            merging: "Fusionant…",
            names: "Noms d'IGDB",
            fetchingNames: "Buscant...",
            namesNone: "No hi ha cap nom nou a IGDB.",
            namesConfirm: "S'ompliran {{n}} noms (castellà/anglès) des d'IGDB, sense tocar cap traducció que ja existeixi:",
            namesDone: "{{n}} noms desats.",
            namesError: "No s'han pogut obtenir els noms.",
            mergeNone: "No hi ha cap duplicat.",
            mergeConfirm: "Es fusionaran {{n}} jocs amb el seu joc de Steam:",
            mergeDone: "S'han fusionat {{n}} jocs.",
            mergeError: "No s'ha pogut fusionar.",
        },
        labels: {
            name: "Nom",
            year: "Any",
            publisher: "Editor",
            developer: "Desenvolupador",
            hidden: "Ocult",
            icon: "Icona",
            logo: "Logotip",
            cover: "Imatge vertical",
            achievements: "Assoliments",
            story: "Història completada",
            platforms: "Plataformes",
            genres: "Gèneres",
        },
        filters: {
            yearFrom: "Any des de",
            yearTo: "Any fins a",
            source: "Origen",
            allFamily: "totes",
            sources: { steam: "Steam", psn: "PlayStation", retroachievements: "RetroAchievements", igdb: "IGDB", manual: "Afegit a mà" },
            manual: "Afegit a mà",
            platform: "Plataforma",
            missing: "Li falta",
            missingOptions: {
                icon: "Icona",
                logo: "Logotip",
                publisher: "Editor",
                developer: "Desenvolupador",
                year: "Any",
                genres: "Gèneres",
            },
        },
        placeholders: {
            name: "Nom del joc",
            year: "Any de llançament",
            publisher: "Editor",
            developer: "Desenvolupador",
            genres: "Afegeix gèneres",
        },
        suggest: {
            create: "Crea «{{name}}»",
        },
        errors: {
            name: "El nom és obligatori",
            hasLibraryEntries: "No es pot eliminar un joc que existeix a biblioteques de jugadors.",
        },
        create: {
            title: "Nou joc",
            save: "Desa",
            notifications: {
                success: "Joc creat correctament",
                error: "Error en crear el joc",
            },
        },
        update: {
            title: "Edita joc",
            save: "Desa",
            notifications: {
                success: "Joc actualitzat correctament",
                error: "Error en actualitzar el joc",
            },
        },
        modals: {
            delete: {
                title: "Elimina joc",
                text: "Segur que vols eliminar aquest joc?",
                button: "Elimina",
                error: "Error en eliminar el joc",
            },
        },
        languages: {
            title: "Idiomes",
            save: "Desa idiomes",
            empty: "Aquest joc encara no té idiomes",
            text: "Text",
            audio: "Veus",
            mod: "Mod",
            modUrl: "Enllaç del mod",
            select: "Tria un idioma",
            add: "Afegeix",
            notifications: {
                success: "Idiomes desats correctament",
                error: "Error en desar els idiomes",
            },
            errors: {
                url: "L'enllaç del mod ha de ser una URL http(s)",
            },
        },
        translations: {
            defaultIsEnglish: "El nom de dalt és el per defecte (anglès): aquí només hi ha les traduccions.",
            title: "Traduccions del nom",
            name: "Nom",
            save: "Desa traduccions",
            notifications: {
                success: "Traduccions desades correctament",
                error: "Error en desar les traduccions",
            },
        },
        images: {
            sync: {
                button: "Sincronitza ara",
                notifications: { success: "Joc sincronitzat amb Steam" },
                errors: { noSteam: "Aquest joc no té cap entrada de Steam per sincronitzar.", generic: "No s'ha pogut sincronitzar amb Steam." },
            },
            title: "Imatges",
            notifications: {
                success: "Imatge desada correctament",
                error: "Error en processar la imatge",
            },
        },
        platforms: {
            title: "Plataformes",
            add: "Afegeix",
            empty: "Aquest joc encara no té cap plataforma associada.",
            selectPlatform: "Selecciona una plataforma",
            keyPlaceholder: "Clau (Steam appid, ID de PSN...)",
            keyLocked: "La clau no es pot editar un cop afegida. Per corregir-la, treu la plataforma i torna-la a afegir.",
            errors: {
                keyTaken: "Aquesta clau ja està en ús per un altre joc.",
                add: "Error en afegir la plataforma",
                update: "Error en actualitzar la clau",
                remove: "Error en treure la plataforma",
                hasLibraryEntries: "No es pot treure una plataforma amb entrades a biblioteques de jugadors.",
            },
            notifications: {
                keySaved: "Clau desada correctament",
            },
            modals: {
                remove: {
                    title: "Treu plataforma",
                    text: "Segur que vols treure la plataforma \"{{name}}\" d'aquest joc?",
                    button: "Treu",
                },
            },
        },
        achievements: {
            defaultIsEnglish: "El text de dalt és el per defecte (anglès): aquí només hi ha les traduccions.",
            noPlatforms: "Aquest joc encara no té cap plataforma: afegeix-ne una a la pestanya Plataformes.",
            title: "Assoliments",
            empty: "Aquest joc encara no té assoliments sincronitzats. Els jocs que ningú ha jugat no els tenen fins que es sincronitzen: usa «Sincronitza amb Steam».",
            sync: {
                button: "Sincronitza amb Steam",
                notifications: {
                    success: "Assoliments sincronitzats: {{added}} de nous ({{total}} en total)",
                },
                errors: {
                    noSteam: "Aquest joc no té cap entrada de Steam de la qual llegir assoliments.",
                    generic: "No s'han pogut sincronitzar els assoliments amb Steam",
                },
            },
            ra: {
                button: "Logros de RetroAchievements",
                searching: "Buscant a RetroAchievements...",
                noConsole: "Cap plataforma d'aquest joc té consola a RetroAchievements (Game Boy, GBA, SNES...).",
                already: "{{n}} importats",
                noMatch: "Cap joc coincideix per títol.",
                manualPlaceholder: "ID o adreça del joc a retroachievements.org (p. ex. retroachievements.org/game/1234)",
                manualImport: "Importa per ID",
                count: "{{n}} logros",
                import: "Importa",
                imported: "Logros importats: {{added}} de nous ({{total}} en total)",
                errors: {
                    notConfigured: "RetroAchievements no està configurat al servidor.",
                    alreadyUsed: "Aquest joc de RetroAchievements ja està enllaçat a un altre joc.",
                    invalidId: "No és un ID ni una adreça vàlida de RetroAchievements.",
                    none: "Aquest joc no té logros a RetroAchievements.",
                    generic: "No s'ha pogut parlar amb RetroAchievements.",
                },
            },
            titlePlaceholder: "Títol de l'assoliment",
            description: "Descripció",
            translations: "Traduccions",
            page: "{{page}} de {{total}} ({{count}} en total)",
            story: {
                current: "Assoliment de història completada",
                hint: "Marca l'assoliment que significa «història completada»: qui el desbloquegi tindrà el joc com a completat, encara que no tingui el 100%.",
                mark: "Marcar com a història",
                isStory: "És el de la història",
                remove: "Treure",
                modals: {
                    mark: {
                        title: "Marcar com a assoliment de història completada",
                        text: "Es marcarà «{{title}}» com l'assoliment que completa la història d'aquest joc (només n'hi pot haver un: si ja n'hi havia un altre, es desmarcarà). Els jugadors que ja el tinguin desbloquejat tindran el joc com a completat ara; la resta, quan sincronitzin.",
                        button: "Marcar",
                    },
                },
                notifications: {
                    marked: "Assoliment marcat. Jugadors marcats com a completats ara: {{count}}",
                    unmarked: "Assoliment desmarcat. Els jocs ja completats es mantenen.",
                    error: "No s'ha pogut canviar l'assoliment de història",
                },
            },
            notifications: {
                success: "Assoliment desat correctament",
                error: "Error en desar l'assoliment",
            },
        },
    },

    platform: {
        index: {
            title: "Plataformes",
            create: "Nova plataforma",
        },
        family: {
            none: "Cap (va sola al menú)",
            new: "+ Nova família...",
            newLabel: "Nom de la nova família",
        },
        hints: {
            slug: "Part de l'adreça d'aquesta plataforma. Surt així:",
            family: "Les plataformes amb la mateixa família s'agrupen al menú de la biblioteca.",
        },
        labels: {
            slug: "Adreça a la biblioteca (slug)",
            family: "Família al menú",
            name: "Nom",
        },
        placeholders: {
            slug: "p. ex. ps4, steam (buit = el del nom)",
            family: "p. ex. PlayStation, PC, Nintendo (buit = va sola)",
            name: "Nom de la plataforma",
        },
        errors: {
            slug_invalid: "Només lletres, números i guions, i almenys una lletra.",
            slug_exists: "Ja hi ha una plataforma amb aquest slug.",
            slug_family: "Aquest slug és el nom d'una família: la seva adreça es confondria.",
            name: "El nom és obligatori",
            exists: "Ja existeix una plataforma amb aquest nom.",
            inUse: "No es pot eliminar una plataforma amb jocs o comptes associats.",
        },
        create: {
            title: "Nova plataforma",
            save: "Desa",
            notifications: {
                success: "Plataforma creada correctament",
                error: "Error en crear la plataforma",
            },
        },
        update: {
            title: "Edita plataforma",
            save: "Desa",
            notifications: {
                success: "Plataforma actualitzada correctament",
                error: "Error en actualitzar la plataforma",
            },
        },
        modals: {
            delete: {
                title: "Elimina plataforma",
                text: "Segur que vols eliminar aquesta plataforma?",
                button: "Elimina",
                error: "Error en eliminar la plataforma",
            },
        },
    },

});

export default ca;
