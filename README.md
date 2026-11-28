Question 1 — Visitor Task and Design Decisions
Expected Experience Level: Junior front-end developer (0–1 year) — explain how your code works and show how you verified it.

Who is your site for, and what is one task a visitor comes to do?
Starting at your deployed homepage, which links and controls would the visitor use?
Why did you place the Web Component where you did? How does it help with that task?
Which files define the shared layout, page content, and component?
What does the generator produce at build time? What happens in the browser when the visitor uses the component?

Question 2 — Testing and Failure Recovery
Expected Experience Level: Junior front-end developer (0–1 year) — explain how your code works and show how you verified it.

Use your Part 3 checks to answer this question. Part 3 grades how the component works on your site. Part 4 grades how you explain that behavior and support it with evidence. On your deployed site, what did the visitor see when the request succeeded, when you blocked it, and when you unblocked it and retried? What could the visitor still read or navigate to with JavaScript disabled? Point to the code or markup that handles those cases. 

Question 3 — Technical Explanation
Choose one option.

A. Static Rendering
Expected Experience Level: Junior front-end developer (0–1 year) — explain how your code works and show how you verified it.

Choose one of your collection detail pages. When is its HTML generated, and what can a visitor read before JavaScript runs? Adapted from Front-end Developer Interview QuestionsLinks to an external site.

B. Fetch and Error Handling
Expected Experience Level: Junior front-end developer (0–1 year) — explain how your code works and show how you verified it.

“Why didn't fetch() go to catch on 404?” Show where your component checks for an HTTP error and explain what the visitor would see. GreatFrontEnd — published REST API interview promptsLinks to an external site.

C. Progressive Enhancement
Expected Experience Level: Junior front-end developer (0–1 year) — explain how your code works and show how you verified it.

How do progressive enhancement and graceful degradation differ? Where does your site illustrate either approach? Adapted from Front-end Developer Interview Questions — public question bankLinks to an external site.

D. Performance
Expected Experience Level: Front-end developer (1–2 years) — propose a technical change, explain the tradeoffs, and describe how you’d test it.

“How would you optimize the loading time for this page?” Pick a page on your site. What would you measure first? What change might the result lead you to make, and how would you check whether it helped? EVA — Front-End Developer Recruitment TestLinks to an external site.

Question 5 — Evaluate an AI Code Review
Expected Experience Level: Junior front-end developer (0–1 year) — explain how your code works and show how you verified it.

“What actions have you personally taken on recent projects to increase maintainability of your code?”

Choose a short excerpt from your shared layout, collection template, or Web Component. Use an excerpt you’re comfortable sharing with the AI assistant and including in your submission. Give the assistant the excerpt and use this prompt:

Review this code from my portfolio for maintainability. Suppose another developer needs to change or extend it next month. Identify one thing that already makes it easy to maintain and suggest one specific improvement. Explain the benefit, one tradeoff, and how I could verify that the behavior still works. Base your review on the code I shared, and tell me if you need more context.

Take a readable screenshot of the AI’s response and include it in your README. Use more than one screenshot if needed to show the full response. Check that the screenshots contain only material you’re comfortable including in your submission. Then answer:

What did the AI recommend? Point to the code in your repository that supports or contradicts its reasoning.
Would you adopt, revise, or reject the suggestion? Why? What would you test before making the change?
A written evaluation is enough. Your score reflects how well you check the recommendation against your code and explain your decision.