const explorer = document.querySelector("#project-explorer");
const form = document.querySelector("#technology-filter-form");
const technologyInput = document.querySelector("#technology-filter");
const statusMessage = document.querySelector("#explorer-status");
const resultsHeading = document.querySelector("#explorer-results-heading");
const results = document.querySelector("#explorer-results");

if (explorer && form && technologyInput && statusMessage && resultsHeading && results) {
    let projects;

    try {
        projects = JSON.parse(explorer.dataset.projects);
        if (!Array.isArray(projects)) {
            throw new Error("Project data must be an array.");
        }
    } catch (error) {
        console.error("Could not read project explorer data:", error);
        statusMessage.textContent = "Project data could not be loaded. Use the project links below instead.";
        form.hidden = true;
        throw error;
    }

    form.hidden = false;

    function updateUrl(parameters) {
        const url = new URL(window.location.href);
        url.search = "";
        for (const [key, value] of Object.entries(parameters)) {
            if (value) {
                url.searchParams.set(key, value);
            }
        }
        window.history.pushState({}, "", url);
    }

    function createElement(tagName, text, className) {
        const element = document.createElement(tagName);
        if (text) {
            element.textContent = text;
        }
        if (className) {
            element.className = className;
        }
        return element;
    }

    function createProjectLink(project) {
        const link = createElement("a", "View project details");
        link.href = `/projects/${encodeURIComponent(project.slug)}/`;
        link.dataset.projectSlug = project.slug;
        return link;
    }

    function renderProjectCard(project) {
        const card = createElement("article", null, "project-explorer-card");
        const image = document.createElement("img");
        image.src = project.image;
        image.alt = project.imageAlt;
        image.width = 200;
        image.height = 160;

        card.append(
            image,
            createElement("h3", project.title),
            createElement("p", project.summary),
        );

        const technologies = createElement("p");
        const label = createElement("strong", "Technologies: ");
        technologies.append(label, document.createTextNode(project.technologies.join(", ")));
        card.append(technologies, createProjectLink(project));
        return card;
    }

    function renderResults(technology) {
        const matches = projects.filter((project) =>
            project.technologies.some(
                (entry) => entry.toLocaleLowerCase() === technology.toLocaleLowerCase(),
            ),
        );

        results.replaceChildren();
        resultsHeading.textContent = `Projects using ${technology}`;

        if (matches.length === 0) {
            statusMessage.textContent = `No projects use ${technology}. Try another technology.`;
            return;
        }

        statusMessage.textContent = `${matches.length} project${matches.length === 1 ? "" : "s"} found for ${technology}.`;
        for (const project of matches) {
            results.appendChild(renderProjectCard(project));
        }
    }

    function renderProject(project) {
        results.replaceChildren();
        resultsHeading.textContent = project.title;
        statusMessage.textContent = `Showing project details for ${project.title}.`;

        const detail = createElement("article", null, "project-explorer-detail");
        const image = document.createElement("img");
        image.src = project.image;
        image.alt = project.imageAlt;
        image.width = 400;
        image.height = 320;

        detail.append(
            image,
            createElement("p", project.description),
            createElement("h3", "Technologies used"),
        );

        const technologyList = document.createElement("ul");
        for (const technology of project.technologies) {
            technologyList.appendChild(createElement("li", technology));
        }

        const sourceLink = createElement("a", "View source on GitHub");
        sourceLink.href = project.github;
        sourceLink.target = "_blank";
        sourceLink.rel = "noopener noreferrer";

        const backLink = createElement("a", "Back to project results");
        const backUrl = new URL(window.location.href);
        backUrl.searchParams.delete("project");
        backLink.href = `${backUrl.pathname}${backUrl.search}`;
        backLink.dataset.projectExplorerBack = "true";

        detail.append(technologyList, sourceLink, backLink);
        results.appendChild(detail);
    }

    function renderFromUrl() {
        const url = new URL(window.location.href);
        const technology = url.searchParams.get("technology") || "";
        technologyInput.value = technology;
        const selectedProject = url.searchParams.get("project");

        if (selectedProject) {
            const project = projects.find((entry) => entry.slug === selectedProject);
            if (project) {
                renderProject(project);
                return;
            }

            results.replaceChildren();
            resultsHeading.textContent = "Project not found";
            statusMessage.textContent = "That project is not in this portfolio. Choose a technology to search.";
            return;
        }

        if (technology) {
            renderResults(technology);
            return;
        }

        results.replaceChildren(...projects.map(renderProjectCard));
        resultsHeading.textContent = "All projects";
        statusMessage.textContent = "Choose a technology to filter the project list.";
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const technology = technologyInput.value.trim();
        if (!technology) {
            statusMessage.textContent = "Enter a technology to search.";
            technologyInput.focus();
            return;
        }

        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        statusMessage.textContent = "Checking your filter...";

        try {
            const response = await fetch("https://api.oq-134b.site/validate-inputs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ inputs: { technology } }),
            });

            let payload;
            try {
                payload = await response.json();
            } catch {
                throw new Error("The validation service returned invalid JSON.");
            }

            if (!payload || typeof payload !== "object") {
                throw new Error("The validation service returned an invalid response.");
            }

            if (!response.ok) {
                throw new Error(
                    typeof payload.error === "string"
                        ? payload.error
                        : `The filter request failed with HTTP ${response.status}.`,
                );
            }

            const validatedTechnology = payload?.inputs?.technology;
            if (typeof validatedTechnology !== "string" || !validatedTechnology.trim()) {
                throw new Error("The validation service returned an invalid technology.");
            }

            const normalizedTechnology = validatedTechnology.trim();
            technologyInput.value = normalizedTechnology;
            updateUrl({ technology: normalizedTechnology });
            renderResults(normalizedTechnology);
        } catch (error) {
            console.error("Could not filter projects:", error);
            if (error instanceof TypeError) {
                statusMessage.textContent =
                    "Could not reach the filter service. Check your connection and try again.";
            } else if (error instanceof Error) {
                statusMessage.textContent = error.message;
            } else {
                statusMessage.textContent = "Could not filter projects. Try again.";
            }
        } finally {
            submitButton.disabled = false;
        }
    });

    results.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const projectLink = event.target.closest("a[data-project-slug]");
        if (projectLink) {
            event.preventDefault();
            const project = projects.find(
                (entry) => entry.slug === projectLink.dataset.projectSlug,
            );
            if (project) {
                const technology = new URL(window.location.href).searchParams.get("technology");
                updateUrl({
                    technology,
                    project: project.slug,
                });
                renderProject(project);
            }
            return;
        }

        const backLink = event.target.closest("a[data-project-explorer-back]");
        if (backLink) {
            event.preventDefault();
            const backUrl = new URL(backLink.href);
            window.history.pushState({}, "", backUrl);
            renderFromUrl();
        }
    });

    window.addEventListener("popstate", renderFromUrl);
    renderFromUrl();
}
