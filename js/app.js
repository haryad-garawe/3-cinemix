const CINEMIX = window.CINEMIX;

const grid = document.getElementById("catalogueGrid");

const searchInput = document.getElementById("searchInput");

const typeFilter = document.getElementById("typeFilter");

const yearFilter = document.getElementById("yearFilter");

const genreFilter = document.getElementById("genreFilter");

const sortFilter = document.getElementById("sortFilter");

const resultsCount = document.getElementById("resultsCount");

const catalogueCount = document.getElementById("catalogueCount");

const emptyState = document.getElementById("emptyState");

const modal = document.getElementById("detailModal");

const detailContent = document.getElementById("detailContent");


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}


function renderCard(title) {

    const card = document.createElement("article");

    card.className = "movie-card";

    const poster = title.poster
        ? `<img src="${escapeHTML(title.poster)}"
                alt="${escapeHTML(title.title)}"
                loading="lazy">`
        : `<span class="poster-placeholder">
                ${escapeHTML(title.title)}
           </span>`;

    card.innerHTML = `

        <div class="poster">

            ${poster}

            <span class="type-badge">
                ${title.type === "movie" ? "فیلم" : "زنجیرە"}
            </span>

        </div>

        <div class="card-information">

            <h3 class="card-title">
                ${escapeHTML(title.title)}
            </h3>

            <div class="card-meta">

                <span>${escapeHTML(title.year || "—")}</span>

                <span class="card-rating">
                    ${title.rating
                        ? "★ " + escapeHTML(title.rating)
                        : "—"}
                </span>

            </div>

        </div>

    `;

    card.addEventListener("click", () => {
        openDetails(title.id);
    });

    return card;

}


function renderCatalogue(titles) {

    grid.innerHTML = "";

    resultsCount.textContent =
        `${titles.length} ئەنجام`;

    if (titles.length === 0) {

        emptyState.classList.remove("hidden");

        return;

    }

    emptyState.classList.add("hidden");

    const fragment = document.createDocumentFragment();

    titles.forEach(title => {

        fragment.appendChild(renderCard(title));

    });

    grid.appendChild(fragment);

}


function populateFilters() {

    const years = [
        ...new Set(
            CINEMIX.catalogue.titles
                .map(title => title.year)
                .filter(Boolean)
        )
    ].sort((a, b) => b - a);

    const genres = [
        ...new Set(
            CINEMIX.catalogue.titles.flatMap(
                title => title.genres || []
            )
        )
    ].sort();

    years.forEach(year => {

        const option = document.createElement("option");

        option.value = year;

        option.textContent = year;

        yearFilter.appendChild(option);

    });

    genres.forEach(genre => {

        const option = document.createElement("option");

        option.value = genre;

        option.textContent = genre;

        genreFilter.appendChild(option);

    });

}


function updateCatalogue() {

    const results = CINEMIX.catalogue.search(

        searchInput.value,

        {
            type: typeFilter.value,
            year: yearFilter.value,
            genre: genreFilter.value
        }

    );

    const sorted = CINEMIX.catalogue.sort(
        results,
        sortFilter.value
    );

    renderCatalogue(sorted);

}


function openDetails(id) {

    const title = CINEMIX.catalogue.titles.find(
        item => item.id === id
    );

    if (!title) return;

    const sourceLinks = (title.sources || [])
        .filter(source => {
            try {
                const url = new URL(source.url);
                return ["https:", "http:"].includes(url.protocol);
            } catch {
                return false;
            }
        })
        .map(source => `

            <a
                class="source-link"
                href="${escapeHTML(source.url)}"
                target="_blank"
                rel="noopener noreferrer"
            >
                ${escapeHTML(source.name || "سەرچاوە")}
            </a>

        `)
        .join("");

    detailContent.innerHTML = `

        <span class="eyebrow">
            CINEMIX TITLE
        </span>

        <h2 class="detail-title">
            ${escapeHTML(title.title)}
        </h2>

        <div class="detail-meta">

            <div>ساڵ: ${escapeHTML(title.year || "نادیار")}</div>

            <div>جۆر: ${
                title.type === "movie" ? "فیلم" : "زنجیرە"
            }</div>

            <div>Genres: ${
                escapeHTML((title.genres || []).join(" / ") || "—")
            }</div>

        </div>

        <p class="detail-description">
            ${escapeHTML(title.description || "زانیاری بەردەست نییە.")}
        </p>

        <h3>سەرچاوە کوردییەکان</h3>

        <div class="source-list">

            ${sourceLinks || "<span>هێشتا هیچ سەرچاوەیەک پشتڕاست نەکراوەتەوە.</span>"}

        </div>

    `;

    modal.classList.remove("hidden");

    document.body.style.overflow = "hidden";

}


function closeDetails() {

    modal.classList.add("hidden");

    document.body.style.overflow = "";

}


searchInput.addEventListener("input", updateCatalogue);

typeFilter.addEventListener("change", updateCatalogue);

yearFilter.addEventListener("change", updateCatalogue);

genreFilter.addEventListener("change", updateCatalogue);

sortFilter.addEventListener("change", updateCatalogue);


document.getElementById("resetFilters")
    .addEventListener("click", () => {

        searchInput.value = "";

        typeFilter.value = "all";

        yearFilter.value = "all";

        genreFilter.value = "all";

        sortFilter.value = "newest";

        updateCatalogue();

    });


document.getElementById("closeModal")
    .addEventListener("click", closeDetails);


document.getElementById("modalBackdrop")
    .addEventListener("click", closeDetails);


document.getElementById("exploreButton")
    .addEventListener("click", () => {

        document.getElementById("catalogue")
            .scrollIntoView({ behavior: "smooth" });

    });


document.querySelectorAll(".nav-link").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".nav-link")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        const view = button.dataset.view;

        if (view === "movies") {
            typeFilter.value = "movie";
        } else if (view === "series") {
            typeFilter.value = "series";
        } else {
            typeFilter.value = "all";
        }

        updateCatalogue();

        document.getElementById("catalogue")
            .scrollIntoView({ behavior: "smooth" });

    });

});


async function startCINEMIX() {

    try {

        await CINEMIX.catalogue.load();

        populateFilters();

        catalogueCount.textContent =
            `${CINEMIX.catalogue.titles.length} تۆمار`;

        updateCatalogue();

    } catch (error) {

        grid.innerHTML = `
            <div class="loading">
                کێشەیەک لە بارکردنی کتێبخانە ڕوویدا.
                تکایە دواتر هەوڵ بدەوە.
            </div>
        `;

        catalogueCount.textContent = "بارکردن سەرکەوتوو نەبوو";

    }

}


startCINEMIX();
