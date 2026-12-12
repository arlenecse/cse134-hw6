class ProjectSnapshot extends HTMLElement {
    constructor() {
        super();
        this.initialized = false;
    }

    static get observedAttributes() {
        return ["compact"];
    }

    connectedCallback() {
        if (this.initialized) {
            return;
        }
        this.initialized = true;

        this.fallback = this.querySelector("[data-snapshot-fallback]");
        this.fallbackMessage = this.querySelector("[data-snapshot-fallback-message]");
        this.statusDisplay = document.createElement("p");
        this.statusDisplay.setAttribute("role", "status");
        this.statusDisplay.setAttribute("aria-live", "polite");
        this.statusDisplay.textContent = "Loading repository details...";

        this.metrics = document.createElement("dl");
        this.metrics.className = "project-snapshot-metrics";
        this.metricRows = new Map();
        this.addMetric("language", "Primary language");
        this.addMetric("updated", "Last updated");
        this.addMetric("stars", "Stars");
        this.addMetric("issues", "Open issues & pull requests");

        this.retryButton = document.createElement("button");
        this.retryButton.type = "button";
        this.retryButton.textContent = "Retry";
        this.retryButton.hidden = true;
        this.retryButton.addEventListener("click", () => this.loadRepository());

        this.append(this.statusDisplay, this.metrics, this.retryButton);
        this.updateCompactView();
        document.querySelector("#toggle-snapshot-details").hidden = false;
        this.loadRepository();
    }

    addMetric(name, label) {
        const row = document.createElement("div");
        row.className = "project-snapshot-metric";

        const term = document.createElement("dt");
        term.textContent = label;

        const value = document.createElement("dd");
        value.textContent = "—";

        row.append(term, value);
        this.metrics.appendChild(row);
        this.metricRows.set(name, { row, value });
    }

    async loadRepository() {
        const repository = this.getAttribute("repository");
        if (!repository || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) {
            this.showFailure("This project does not have a valid public repository configured.");
            return;
        }

        this.retryButton.disabled = true;
        this.retryButton.hidden = true;
        this.statusDisplay.textContent = "Loading repository details...";

        const path = repository.split("/").map(encodeURIComponent).join("/");
        try {
            const response = await fetch(`https://api.github.com/repos/${path}`, {
                headers: { Accept: "application/vnd.github+json" },
            });

            if (!response.ok) {
                throw new Error(`GitHub returned HTTP ${response.status}`);
            }

            const data = await response.json();
            if (
                !data ||
                (data.language !== null && typeof data.language !== "string") ||
                typeof data.updated_at !== "string" ||
                Number.isNaN(Date.parse(data.updated_at)) ||
                !Number.isInteger(data.stargazers_count) ||
                data.stargazers_count < 0 ||
                !Number.isInteger(data.open_issues_count) ||
                data.open_issues_count < 0
            ) {
                throw new Error("GitHub returned incomplete repository details");
            }

            this.setMetric("language", data.language || "Not specified");
            this.setMetric(
                "updated",
                new Date(data.updated_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                }),
            );
            this.setMetric("stars", data.stargazers_count.toLocaleString());
            this.setMetric("issues", data.open_issues_count.toLocaleString());
            this.statusDisplay.textContent = "Repository details loaded.";
            this.fallback.hidden = true;
            this.retryButton.disabled = false;
        } catch (error) {
            console.error("Could not load project repository details:", error);
            this.showFailure("Could not load repository details. Check your connection and try again.");
        }
    }

    showFailure(message) {
        this.statusDisplay.textContent = message;
        this.retryButton.disabled = false;
        this.retryButton.hidden = false;
        this.fallback.hidden = false;
        if (this.fallbackMessage) {
            this.fallbackMessage.textContent =
                "Live metrics are unavailable. You can still visit this project's ";
        }
    }

    setMetric(name, value) {
        this.metricRows.get(name).value.textContent = value;
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === "compact" && oldValue !== newValue) {
            this.updateCompactView();
        }
    }

    updateCompactView() {
        if (!this.metricRows) {
            return;
        }

        const isCompact = this.hasAttribute("compact");
        this.metricRows.get("stars").row.hidden = isCompact;
        this.metricRows.get("issues").row.hidden = isCompact;
    }
}

customElements.define("project-snapshot", ProjectSnapshot);

const snapshotElement = document.querySelector("project-snapshot");
const compactButton = document.querySelector("#toggle-snapshot-details");

if (snapshotElement && compactButton) {
    const preferenceKey = snapshotElement.getAttribute("storage-key");
    let compactMode = false;

    try {
        const storedMode = preferenceKey && localStorage.getItem(preferenceKey);
        if (storedMode === "compact" || storedMode === "expanded") {
            compactMode = storedMode === "compact";
        }
    } catch (error) {
        console.error("Could not read the project snapshot preference:", error);
    }

    function applyCompactMode(isCompact) {
        snapshotElement.toggleAttribute("compact", isCompact);
        compactButton.textContent = isCompact
            ? "Show more metrics"
            : "Show fewer metrics";
    }

    applyCompactMode(compactMode);

    compactButton.addEventListener("click", () => {
        compactMode = !snapshotElement.hasAttribute("compact");
        applyCompactMode(compactMode);

        try {
            if (preferenceKey) {
                localStorage.setItem(preferenceKey, compactMode ? "compact" : "expanded");
            }
        } catch (error) {
            console.error("Could not save the project snapshot preference:", error);
        }
    });
}
