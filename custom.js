class UselessFacts extends HTMLElement {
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

        const heading = document.createElement("h3");
        heading.textContent = "Fact of the Day";

        this.factDisplay = document.createElement("p");
        this.factDisplay.textContent = "A random fact will appear here.";

        this.detailDisplay = document.createElement("p");
        this.detailDisplay.textContent = "";

        this.statusDisplay = document.createElement("p");
        this.statusDisplay.setAttribute("role", "status");
        this.statusDisplay.setAttribute("aria-live", "polite");
        this.statusDisplay.textContent = "Ready.";

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.textContent = "Next useless fact";
        nextButton.addEventListener("click", () => this.requestRandomFact(nextButton));

        this.appendChild(heading);
        this.appendChild(this.factDisplay);
        this.appendChild(this.detailDisplay);
        this.appendChild(this.statusDisplay);
        this.appendChild(nextButton);

        this.updateCompactView();
        this.requestRandomFact(nextButton);
    }

    async requestRandomFact(requestButton) {
        if (requestButton) {
            requestButton.disabled = true;
        }
        this.statusDisplay.textContent = "Loading a useless fact...";

        try {
            const response = await fetch("https://uselessfacts.jsph.pl/api/v2/facts/random");
            
            if (!response.ok) {
                throw new Error(`HTTP status ${response.status}`);
            } 
            let data;
            try {
                data = await response.json();
            } catch (error) {
                throw new Error("The response was not valid JSON.");
            }

            if (!data || typeof data.text !== "string" ||data.text.trim() === "") {
                throw new Error("The response did not contain a valid fact.");
            }

            this.factDisplay.textContent = data.text;

            if (typeof data.source === "string" && data.source.trim() !== "") {
                this.detailDisplay.textContent = `Source: ${data.source}`;
            } else {
                this.detailDisplay.textContent = "";
            }
            this.statusDisplay.textContent = "New fact loaded.";
        } catch (error) {
            this.statusDisplay.textContent = "Could not load a fact. Check connection and try again.";
        } finally {
            if (requestButton) {
                requestButton.disabled = false;
            }
        }
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === "compact" && oldValue !== newValue) {
            this.updateCompactView();
        }
    }

    updateCompactView() {
        if (!this.detailDisplay) {
            return;
        }

        const isCompact = this.hasAttribute("compact");
        this.detailDisplay.hidden = isCompact;
    }
}

customElements.define("useless-facts", UselessFacts);

const factsElement = document.querySelector("useless-facts");
const compactButton = document.querySelector("#toggle-fact-details");
const preferenceKey = "useless-facts-compact";

if (factsElement && compactButton) {
    let compactMode = false;

    try {
        const storedMode = localStorage.getItem(preferenceKey);
        if (storedMode === "compact" || storedMode === "expanded") {
            compactMode = storedMode === "compact";
        }
    } catch (error) {
        console.error("Error reading from localStorage:", error);
    }

    function applyCompactMode(isCompact) {
        factsElement.toggleAttribute("compact", isCompact);
        compactButton.textContent = isCompact
            ? "Show source details"
            : "Hide source details";
    }

    applyCompactMode(compactMode);

    compactButton.addEventListener("click", () => {
        compactMode = !factsElement.hasAttribute("compact");
        applyCompactMode(compactMode);

        try {
            localStorage.setItem(
                preferenceKey,
                compactMode ? "compact" : "expanded"
            );
        } catch (error) {
            console.error("Could not save preference to localStorage:", error);
        }
    });
}
