<div align="center">
  <h1> 30 Days Of JavaScript: Portfolio</h1>
  <a class="header-badge" target="_blank" href="https://www.linkedin.com/in/asabeneh/">
  <img src="https://img.shields.io/badge/style--5eba00.svg?label=LinkedIn&logo=linkedin&style=social">
  </a>
  <a class="header-badge" target="_blank" href="https://twitter.com/Asabeneh">
  <img alt="Twitter Follow" src="https://img.shields.io/twitter/follow/asabeneh?style=social">
  </a>

<sub>Author:
<a href="https://www.linkedin.com/in/asabeneh/" target="_blank">Asabeneh Yetayeh</a><br>
<small> January, 2020</small>
</sub>

</div>

[<< Day 26](../26_Day_World_countries_data_visualization_2/26_day_world_countries_data_visualization_2.md) | [Day 28 >>](../28_Day_Mini_project_leaderboard/28_day_mini_project_leaderboard.md)

![Thirty Days Of JavaScript](../images/banners/day_1_27.png)

- [Day 27](#day-27)
  - [Exercises](#exercises)
    - [Exercise: Level 1](#exercise-level-1)

# Day 27

## Exercises

### Exercise: Level 1

1. Create the following using HTML, CSS, and JavaScript

![Slider](./../images/projects/dom_mini_project_slider_day_7.1.gif)

## Added Activity: Local Portfolio Navigation Applied Lab

> **Note:** This is an added applied lab activity (`R54-T005`), not an original numbered exercise.

- **Files:** [Applied Lab README](./applied-labs/r54-t005/README.md) · [example.js](./applied-labs/r54-t005/example.js) · [index.html](./applied-labs/r54-t005/index.html) · [check.mjs](./applied-labs/r54-t005/check.mjs)
- **Summary:** Keyboard-accessible portfolio navigation and deterministic tag filter using local fixtures (`FIXTURE_PROJECTS`), injected `now` clock, `storage` adapter, and `emitEvent` recorder, verified across two isolated browser runs.
- **Inputs:**
  1. Keyboard navigation: `Tab` to `About`, `ArrowRight` to `Projects`, `Enter` to activate.
  2. Tag filter: `Tab` to `dom` tag button, press `Enter`.
  3. Clear filter: `Tab` to `Clear filter` button, press `Enter`.
- **Expected result:**
  1. `aria-current="page"` moves to `Projects` with a visible focus outline.
  2. Selecting `dom` shows only matching fixture projects (`proj-1`, `proj-3`), sets `aria-pressed="true"`, and updates injected storage and events.
  3. Clearing restores all 4 fixture projects, resets `aria-pressed="false"`, keeps focus visible, and two isolated runs agree identically with zero console/page errors.
- **Install prerequisites (clean environment / first run):** `cd 27_Day_Mini_project_portfolio/applied-labs/r54-t005 && npm ci && npx playwright install chromium`
- **Automated check (run from repository root after installing prerequisites):** `node 27_Day_Mini_project_portfolio/applied-labs/r54-t005/check.mjs`

🎉 CONGRATULATIONS ! 🎉

[<< Day 26](../26_Day_World_countries_data_visualization_2/26_day_world_countries_data_visualization_2.md) | [Day 28 >>](../28_Day_Mini_project_leaderboard/28_day_mini_project_leaderboard.md)