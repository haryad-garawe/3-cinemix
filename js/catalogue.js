window.CINEMIX = window.CINEMIX || {};

window.CINEMIX.catalogue = {

    titles: [],

    async load() {

        try {

            const response = await fetch("./data/catalogue.json");

            if (!response.ok) {
                throw new Error("Catalogue file could not be loaded.");
            }

            const data = await response.json();

            this.titles = this.deduplicate(data.titles || []);

            return this.titles;

        } catch (error) {

            console.error("CINEMIX catalogue error:", error);

            throw error;

        }

    },


    normalize(value) {

        return String(value || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");

    },


    deduplicate(titles) {

        const result = new Map();

        for (const title of titles) {

            const identity =
                title.type + ":" +
                this.normalize(title.originalTitle || title.title) +
                ":" +
                (title.year || "unknown");

            if (!result.has(identity)) {

                result.set(identity, {
                    ...title,
                    sources: [...(title.sources || [])]
                });

                continue;

            }

            const existing = result.get(identity);

            const sources = [
                ...(existing.sources || []),
                ...(title.sources || [])
            ];

            const uniqueSources = new Map();

            for (const source of sources) {

                if (source.url) {
                    uniqueSources.set(source.url, source);
                }

            }

            existing.sources = Array.from(uniqueSources.values());

        }

        return Array.from(result.values());

    },


    search(query, filters = {}) {

        const normalizedQuery = this.normalize(query);

        return this.titles.filter(title => {

            const searchableText = this.normalize([
                title.title,
                title.originalTitle,
                ...(title.genres || [])
            ].join(" "));

            const matchesQuery =
                !normalizedQuery ||
                searchableText.includes(normalizedQuery);

            const matchesType =
                !filters.type ||
                filters.type === "all" ||
                title.type === filters.type;

            const matchesYear =
                !filters.year ||
                filters.year === "all" ||
                String(title.year) === String(filters.year);

            const matchesGenre =
                !filters.genre ||
                filters.genre === "all" ||
                (title.genres || []).includes(filters.genre);

            return (
                matchesQuery &&
                matchesType &&
                matchesYear &&
                matchesGenre
            );

        });

    },


    sort(titles, method) {

        const output = [...titles];

        switch (method) {

            case "oldest":
                return output.sort(
                    (a, b) => (a.year || 0) - (b.year || 0)
                );

            case "az":
                return output.sort(
                    (a, b) => a.title.localeCompare(b.title)
                );

            case "za":
                return output.sort(
                    (a, b) => b.title.localeCompare(a.title)
                );

            default:
                return output.sort(
                    (a, b) => (b.year || 0) - (a.year || 0)
                );

        }

    }

};
