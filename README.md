## Build and preview

Tested with Node.js v26.13.1. The project requires Node.js `>=22.23.4`.

From the repository root run:

```sh
npm ci
npm run build
npm run preview
```

Astro writes the static site to `dist/`. Open the local URL printed by the preview command. For development run `npm run dev`.

## Rebuild checks for Parts 1 and 2

- Shared layout: [src/layouts/SiteLayout.astro](./src/layouts/SiteLayout.astro) has header, navigation, footer, stylesheet, and theme script. [src/components/Footer.astro](./src/components/Footer.astro) has the footer. I tried changing the footer text, rebuilt, and then confirmed the change appeared on the homepage, About, Contact, projects index, and project detail output. To reproduce, edit shared text in either file, rebuild, and check `/`, `/about/`, `/contact/`, `/projects/`, and `/projects/study-session-tracker/`.
- Generated projects: [src/data/projects.json](./src/data/projects.json) is the source for both [src/pages/projects.astro](./src/pages/projects.astro) and [src/pages/projects/[slug].astro](./src/pages/projects/%5Bslug%5D.astro). I temporarily added a project record to this JSON file alone, rebuilt, and confirmed its title appeared on `/projects/` and its `/projects/rebuild-check-entry/` detail page was generated; I then removed the test record and rebuilt. To reproduce, add a record with a unique `slug`, title, summary, description, image, image alt text, technologies, repository, and GitHub URL; rebuild; then check `/projects/` and `/projects/<slug>/`. The ordinary links work without JavaScript.

## Portfolio Walkthrough

1. My site is for tech recruiters to be able assess my projects and skills. One of the main tasks that a visitor comes do is view a project. From the homepage, a visitor would be able to use the View Project button to reach the project detail page. There they would be able to see a live snapshot of the github repo showing metrics of that project and when it was last updated. The placement of this Web Component helps recruiters view live information from the Github page without having to leave the website from the project page itself. The shared layout is in SiteLayout.astro, the page content is in projects.json, and the component logic and styles are in custom.js and styles.css. At build time, Astro generates static HTML for the homepage, projects index, and each project detail page. In the browser, the componenet fetches and validates the GitHub data and updates information without loading.

2. On the local project page, the snapshot loaded the primary repository language, update date, stars, and open issues/pull requests. When I blocked the API request in the browser the widget showed an error, a Retry button and had a fallback to the Github repository link. After I unblocked the request and retried, pressing Retry loaded the data without reloading the page. When I disabled JavaScript the project description, navigation, Github link, and static fallback were still acessible. The project detail template has the fallback markup and the loading, error, and retry behavior is in custom.js.

3. Progressive enhancement starts with useful content and adds interactive features when JavaScript is available. Graceful degradation starts with a fully enhanced experience and provides a fallback when some features are unavailable. The project detail pages use progressive enhancement: Astro generates the project description, technologies, navigation, GitHub link, and a message explaining that live metrics need JavaScript. When JavaScript runs, custom.js fetches repository data and adds the interactive snapshot. If the request fails, an error and retry control appear while the repository link remains available. I verified the static fallback by blocking the site scripts in the local preview.

5. I shared this response-validation excerpt from [public/custom.js](./public/custom.js):

```js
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
```

The AI noted that the status check and explicit field validation make expected data and failure causes easier to understand. It recommended putting response checks into a reusable `isValidRepository` function. It identified improved readability and maintaibility as benefits.

![AI code review response, first screenshot](./image-1.png)

![AI code review response, second screenshot](./image-2.png)

I would revise the suggestion since The checks are currently used for one endpoint and are still understandable together adding a helper function may add unnecessary code for now. Before making that change, I would test valid data, missing or incorrect fields, an invalid date, negative counts, and a failed HTTP response. Valid data should render the metric, invalid data and HTTP errors should show the error and Retry button. I would also verify that retrying after restoring the connection displays valid metrics.

## Extra credit — Project Explorer SPA

The [Project Explorer page source](./src/pages/project-explorer.astro) generates the `/project-explorer/` route. Visitors can filter projects by technology and open a project detail view without a full page reload. The same project records from [src/data/projects.json](./src/data/projects.json) populate the explorer, and ordinary project links remain available if JavaScript is disabled.

The submit handler in [public/project-explorer.js](./public/project-explorer.js) prevents the form's default navigation and sends a POST request with a Content-Type: application/json header and a JSON body shaped like {"inputs":{"technology":"Python"}} to the course validation endpoint. It checks the HTTP response, uses the returned inputs.technology to filter the project list, and updates the result view. history.pushState() stores filters and selected project slugs in the URL. popstate restores the appropriate view for Back and Forward, and reloading a shared query URL reconstructs the same view. Without `preventDefault()`, submitting the form would perform normal browser navigation instead of updating the SPA view in place.

Local route: `/project-explorer/`. After deployment, replace this with the direct deployed URL, for example `https://your-site.example/project-explorer/`.