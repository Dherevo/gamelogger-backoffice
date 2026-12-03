import { Utils } from 'lib';
import { locale_es } from './base/es';

const es = Utils.merge(locale_es, {

    login: {
        notAdmin: "Esta cuenta no tiene permisos de administrador.",
    },

    profile: {
        title: "Mi perfil",
        save: "Guardar",
        passwordHint: "Déjalo en blanco para mantener la contraseña actual.",
        notifications: {
            success: "Perfil actualizado correctamente",
            error: "Error al actualizar el perfil",
        },
    },

    backoffice: {
        pagination: "Mostrando {first}-{last} de {totalRecords} resultados",
        logoutConfirm: "¿Seguro que quieres cerrar la sesión?",
        sidebar: {
            users: {
                label: "Usuarios",
                items: {
                    list: "Usuarios",
                },
            },
            catalog: {
                label: "Catálogo",
                items: {
                    games: "Juegos",
                    platforms: "Plataformas",
                },
            },
        },
    },

    users: {
        index: {
            title: "Usuarios",
            create: "Nuevo usuario",
        },
        labels: {
            nickname: "Apodo",
            admin: "Administrador",
            steamId: "Steam ID",
            steamLinked: "Tiene Steam",
            locale: "Idioma",
            visibility: "Visibilidad del perfil",
            games: "Juegos",
            completed: "Completados",
            lastSync: "Última sincronización",
            createdAt: "Alta",
        },
        placeholders: {
            name: "Nombre",
            nickname: "Apodo",
            email: "Correo electrónico",
            password: "Contraseña",
            steamId: "SteamID64 (17 cifras, p. ej. 76561198…)",
        },
        form: {
            passwordHint: "Déjalo vacío para mantener la contraseña actual.",
            steamHint: "Si lo cambias, se importa la biblioteca de la nueva cuenta. Si lo dejas vacío, se desvincula (los juegos ya importados se mantienen).",
            openSteam: "Abrir el perfil en Steam",
            localeNone: "Sin idioma",
            groupAccount: "Cuenta",
            groupProfile: "Perfil",
            groupActivity: "Actividad",
            visibilityHint: "Público: todos. Amigos: solo sus amigos. Privado: nadie.",
        },
        errors: {
            name: "El nombre es obligatorio",
            nickname: "El apodo es obligatorio",
            password: "La contraseña es obligatoria",
            emailInUse: "Este correo ya está registrado",
            nicknameInUse: "Este apodo ya está en uso",
            steam_invalid_id: "El ID de Steam debe tener 17 cifras y empezar por 7656119",
            steam_already_linked: "Esta cuenta de Steam ya está vinculada a otro usuario",
            steam_not_found: "No se ha encontrado ningún perfil de Steam con este ID",
            steam_error: "No se ha podido verificar la cuenta de Steam",
        },
        visibility: {
            public: "Público",
            friends: "Amigos",
            private: "Privado",
        },
        filters: {
            localeNone: "Sin idioma",
            hasGames: "Tiene juegos",
            createdFrom: "Alta desde",
            createdTo: "Alta hasta",
            deactivated: "Desactivado",
        },
        create: {
            title: "Nuevo usuario",
            save: "Guardar",
            notifications: {
                success: "Usuario creado correctamente",
                error: "Error al crear el usuario",
            },
        },
        update: {
            title: "Editar usuario",
            save: "Guardar",
            notifications: {
                success: "Usuario actualizado correctamente",
                error: "Error al actualizar el usuario",
            },
        },
        modals: {
            delete: {
                title: "Eliminar usuario",
                text: "¿Seguro que quieres eliminar este usuario? Esta acción es irreversible.",
                button: "Eliminar",
                error: "Error al eliminar el usuario",
            },
        },
    },

    gameImage: {
        title: "Imágenes de usuarios",
        empty: "Ningún usuario ha subido imágenes para este juego.",
        types: { cover: "Póster vertical", icon: "Imagen horizontal", logo: "Logo" },
        labels: { image: "Imagen", type: "Tipo", game: "Juego", user: "Usuario", usedBy: "En uso", date: "Fecha" },
        delete: { title: "Eliminar la imagen", text: "¿Seguro que quieres eliminar esta imagen? Los usuarios que la habían elegido volverán a ver la imagen original.", button: "Eliminar", error: "Error al eliminar la imagen" },
    },

    game: {
        tabs: {
            data: "Datos del juego",
            platforms: "Plataformas",
            images: "Imágenes",
            languages: "Idiomas",
            achievements: "Logros",
            imagesGame: "Del juego",
            imagesPlayers: "De los jugadores",
        },
        igdb: {
            title: "Importar desde IGDB",
            placeholder: "Busca un juego en IGDB (p. ej. Golden Sun)",
            search: "Buscar",
            none: "IGDB no ha encontrado ningún juego.",
            import: "Importar",
            open: "Abrir",
            imported: "Juego importado con sus plataformas.",
            existing: "Este juego ya estaba en el catálogo.",
            errors: { search: "No se ha podido buscar en IGDB.", import: "No se ha podido importar el juego." },
        },
        duplicates: {
            open: "Duplicados",
            title: "Juegos duplicados",
            back: "Volver a los juegos",
            hint: "Juegos con el mismo nombre salvo signos, mayúsculas o espacios. Marca el que se queda; los demás pasan a él (plataformas, bibliotecas, colecciones...) y se borran.",
            loading: "Cargando...",
            none: "No hay posibles duplicados.",
            rename: "Nuevo nombre (vacío = «{{name}}»)",
            notDuplicates: "No son duplicados",
            merge: "Fusionar",
            confirm: "Se queda «{{keep}}» y se fusionan {{n}} juego(s):",
            done: "Fusionado.",
            samePlatform: "Tienen la misma plataforma: no se pueden fusionar así.",
            error: "No se ha podido fusionar.",
            images: "Fotos",
            stays: "Se queda",
            manualTitle: "Fusionar a mano",
            manualHint: "Busca dos juegos de plataformas distintas (p. ej. Fallout en Steam y Fallout Classic en GOG) y fusiónalos. Elige cuál se queda y de cuál quieres las fotos.",
            search: "Busca un juego...",
            change: "Cambiar",
            noResults: "Sin resultados.",
            sameInManual: "Dos juegos de la misma plataforma no se pueden fusionar.",
            pickTwo: "Elige dos juegos distintos.",
        },
        index: {
            title: "Juegos",
            create: "Nuevo juego",
            syncSteam: "Sincronizar con Steam",
            syncPsn: "Rellenar datos de PlayStation",
            syncRa: "Sincronizar con RetroAchievements",
            syncDone: "«{{name}}» actualizado.",
            syncError: "No se ha podido sincronizar el juego.",
            filters: "Filtros",
            columns: "Columnas",
            columnsHint: "Marca las columnas que quieres ver",
            tools: "Herramientas",
            groupData: "Datos",
            groupState: "Estado",
            groupCatalog: "Catálogo",
            namesHint: "Rellena los nombres en castellano e inglés desde IGDB",
            duplicatesHint: "Revisa a mano los juegos con el mismo nombre",
            mergeHint: "Fusiona los juegos de IGDB que ya están en Steam",
            merge: "Fusionar duplicados de IGDB",
            merging: "Fusionando…",
            names: "Nombres de IGDB",
            fetchingNames: "Buscando...",
            namesNone: "No hay ningún nombre nuevo en IGDB.",
            namesConfirm: "Se rellenarán {{n}} nombres (castellano/inglés) desde IGDB, sin tocar ninguna traducción que ya exista:",
            namesDone: "{{n}} nombres guardados.",
            namesError: "No se han podido obtener los nombres.",
            mergeNone: "No hay ningún duplicado.",
            mergeConfirm: "Se fusionarán {{n}} juegos con su juego de Steam:",
            mergeDone: "Se han fusionado {{n}} juegos.",
            mergeError: "No se ha podido fusionar.",
        },
        labels: {
            name: "Nombre",
            year: "Año",
            publisher: "Editor",
            developer: "Desarrollador",
            hidden: "Oculto",
            icon: "Icono",
            logo: "Logotipo",
            cover: "Imagen vertical",
            achievements: "Logros",
            story: "Historia completada",
            platforms: "Plataformas",
            genres: "Géneros",
        },
        filters: {
            yearFrom: "Año desde",
            yearTo: "Año hasta",
            source: "Origen",
            allFamily: "todas",
            sources: { steam: "Steam", psn: "PlayStation", retroachievements: "RetroAchievements", igdb: "IGDB", manual: "Añadido a mano" },
            manual: "Añadido a mano",
            platform: "Plataforma",
            missing: "Le falta",
            missingOptions: {
                icon: "Icono",
                logo: "Logotipo",
                publisher: "Editor",
                developer: "Desarrollador",
                year: "Año",
                genres: "Géneros",
            },
        },
        placeholders: {
            name: "Nombre del juego",
            year: "Año de lanzamiento",
            publisher: "Editor",
            developer: "Desarrollador",
            genres: "Añade géneros",
        },
        suggest: {
            create: "Crear «{{name}}»",
        },
        errors: {
            name: "El nombre es obligatorio",
            hasLibraryEntries: "No se puede eliminar un juego que existe en bibliotecas de jugadores.",
        },
        create: {
            title: "Nuevo juego",
            save: "Guardar",
            notifications: {
                success: "Juego creado correctamente",
                error: "Error al crear el juego",
            },
        },
        update: {
            title: "Editar juego",
            save: "Guardar",
            notifications: {
                success: "Juego actualizado correctamente",
                error: "Error al actualizar el juego",
            },
        },
        modals: {
            delete: {
                title: "Eliminar juego",
                text: "¿Seguro que quieres eliminar este juego?",
                button: "Eliminar",
                error: "Error al eliminar el juego",
            },
        },
        languages: {
            title: "Idiomas",
            save: "Guardar idiomas",
            empty: "Este juego aún no tiene idiomas",
            text: "Texto",
            audio: "Voces",
            mod: "Mod",
            modUrl: "Enlace del mod",
            select: "Elige un idioma",
            add: "Añadir",
            notifications: {
                success: "Idiomas guardados correctamente",
                error: "Error al guardar los idiomas",
            },
            errors: {
                url: "El enlace del mod debe ser una URL http(s)",
            },
        },
        translations: {
            defaultIsEnglish: "El nombre de arriba es el predeterminado (inglés): aquí solo están las traducciones.",
            title: "Traducciones del nombre",
            name: "Nombre",
            save: "Guardar traducciones",
            notifications: {
                success: "Traducciones guardadas correctamente",
                error: "Error al guardar las traducciones",
            },
        },
        images: {
            sync: {
                button: "Sincronizar ahora",
                notifications: { success: "Juego sincronizado con Steam" },
                errors: { noSteam: "Este juego no tiene ninguna entrada de Steam para sincronizar.", generic: "No se ha podido sincronizar con Steam." },
            },
            title: "Imágenes",
            notifications: {
                success: "Imagen guardada correctamente",
                error: "Error al procesar la imagen",
            },
        },
        platforms: {
            title: "Plataformas",
            add: "Añadir",
            empty: "Este juego todavía no tiene ninguna plataforma asociada.",
            selectPlatform: "Selecciona una plataforma",
            keyPlaceholder: "Clave (Steam appid, ID de PSN...)",
            keyLocked: "La clave no se puede editar una vez añadida. Para corregirla, quita la plataforma y vuelve a añadirla.",
            errors: {
                keyTaken: "Esta clave ya está en uso por otro juego.",
                add: "Error al añadir la plataforma",
                update: "Error al actualizar la clave",
                remove: "Error al quitar la plataforma",
                hasLibraryEntries: "No se puede quitar una plataforma con entradas en bibliotecas de jugadores.",
            },
            notifications: {
                keySaved: "Clave guardada correctamente",
            },
            modals: {
                remove: {
                    title: "Quitar plataforma",
                    text: "¿Seguro que quieres quitar la plataforma \"{{name}}\" de este juego?",
                    button: "Quitar",
                },
            },
        },
        achievements: {
            defaultIsEnglish: "El texto de arriba es el predeterminado (inglés): aquí solo están las traducciones.",
            noPlatforms: "Este juego aún no tiene ninguna plataforma: añade una en la pestaña Plataformas.",
            title: "Logros",
            empty: "Este juego todavía no tiene logros sincronizados. Los juegos que nadie ha jugado no los tienen hasta que se sincronizan: usa «Sincronizar con Steam».",
            sync: {
                button: "Sincronizar con Steam",
                notifications: {
                    success: "Logros sincronizados: {{added}} nuevos ({{total}} en total)",
                },
                errors: {
                    noSteam: "Este juego no tiene ninguna entrada de Steam de la que leer logros.",
                    generic: "No se han podido sincronizar los logros con Steam",
                },
            },
            ra: {
                button: "Logros de RetroAchievements",
                searching: "Buscando en RetroAchievements...",
                noConsole: "Ninguna plataforma de este juego tiene consola en RetroAchievements (Game Boy, GBA, SNES...).",
                already: "{{n}} importados",
                noMatch: "Ningún juego coincide por título.",
                manualPlaceholder: "ID o dirección del juego en retroachievements.org (p. ej. retroachievements.org/game/1234)",
                manualImport: "Importa por ID",
                count: "{{n}} logros",
                import: "Importar",
                imported: "Logros importados: {{added}} nuevos ({{total}} en total)",
                errors: {
                    notConfigured: "RetroAchievements no está configurado en el servidor.",
                    alreadyUsed: "Ese juego de RetroAchievements ya está enlazado a otro juego.",
                    invalidId: "No es un ID ni una dirección válida de RetroAchievements.",
                    none: "Ese juego no tiene logros en RetroAchievements.",
                    generic: "No se ha podido hablar con RetroAchievements.",
                },
            },
            titlePlaceholder: "Título del logro",
            description: "Descripción",
            translations: "Traducciones",
            page: "{{page}} de {{total}} ({{count}} en total)",
            story: {
                current: "Logro de historia completada",
                hint: "Marca el logro que significa «historia completada»: a quien lo desbloquee se le marcará el juego como completado, aunque no tenga el 100%.",
                mark: "Marcar como historia",
                isStory: "Es el de la historia",
                remove: "Quitar",
                modals: {
                    mark: {
                        title: "Marcar como logro de historia completada",
                        text: "Se marcará «{{title}}» como el logro que completa la historia de este juego (solo puede haber uno: si ya había otro, se desmarcará). Los jugadores que ya lo tengan desbloqueado tendrán el juego como completado ahora; el resto, cuando sincronicen.",
                        button: "Marcar",
                    },
                },
                notifications: {
                    marked: "Logro marcado. Jugadores marcados como completados ahora: {{count}}",
                    unmarked: "Logro desmarcado. Los juegos ya completados se mantienen.",
                    error: "No se ha podido cambiar el logro de historia",
                },
            },
            notifications: {
                success: "Logro guardado correctamente",
                error: "Error al guardar el logro",
            },
        },
    },

    platform: {
        index: {
            title: "Plataformas",
            create: "Nueva plataforma",
        },
        family: {
            none: "Ninguna (va sola en el menú)",
            new: "+ Nueva familia...",
            newLabel: "Nombre de la nueva familia",
        },
        hints: {
            slug: "Parte de la dirección de esta plataforma. Sale así:",
            family: "Las plataformas con la misma familia se agrupan en el menú de la biblioteca.",
        },
        labels: {
            slug: "Dirección en la biblioteca (slug)",
            family: "Familia en el menú",
            name: "Nombre",
        },
        placeholders: {
            slug: "p. ej. ps4, steam (vacío = el del nombre)",
            family: "p. ej. PlayStation, PC, Nintendo (vacío = va sola)",
            name: "Nombre de la plataforma",
        },
        errors: {
            slug_invalid: "Solo letras, números y guiones, y al menos una letra.",
            slug_exists: "Ya hay una plataforma con este slug.",
            slug_family: "Este slug es el nombre de una familia: su dirección se confundiría.",
            name: "El nombre es obligatorio",
            exists: "Ya existe una plataforma con este nombre.",
            inUse: "No se puede eliminar una plataforma con juegos o cuentas asociadas.",
        },
        create: {
            title: "Nueva plataforma",
            save: "Guardar",
            notifications: {
                success: "Plataforma creada correctamente",
                error: "Error al crear la plataforma",
            },
        },
        update: {
            title: "Editar plataforma",
            save: "Guardar",
            notifications: {
                success: "Plataforma actualizada correctamente",
                error: "Error al actualizar la plataforma",
            },
        },
        modals: {
            delete: {
                title: "Eliminar plataforma",
                text: "¿Seguro que quieres eliminar esta plataforma?",
                button: "Eliminar",
                error: "Error al eliminar la plataforma",
            },
        },
    },

});

export default es;
