<div align="center">
  <h1> 30 Days Of JavaScript: Final Projects</h1>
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
</div>

<div>

</div>

<div>
<small>Support the <strong>author</strong> to create more educational materials</small> <br />  
<a href = "https://www.paypal.me/asabeneh"><img src='./../images/paypal_lg.png' alt='Paypal Logo' style="width:10%"/></a>
</div>

[<< Day 29](../29_Day_Mini_project_animating_characters/29_day_mini_project_animating_characters.md)

![Thirty Days Of JavaScript](../images/banners/day_1_30.png)

- [Day 30](#day-30)
  - [Exercises](#exercises)
    - [Exercise: Level 1](#exercise-level-1)
    - [Exercise: Level 2](#exercise-level-2)
    - [Exercise: Level 3](#exercise-level-3)
  - [Added Activity: Capstone Task Board Applied Lab](#added-activity-capstone-task-board-applied-lab)
  - [Testimony](#testimony)
  - [Support](#support)

# Day 30

## Exercises

### Exercise: Level 1

1. Create the following animation using (HTML, CSS, JS)

![Countries data](./../images/projects/dom_mini_project_countries_object_day_10.1.gif)

2. Validate the following form using regex.

   ![form validation](./../images/projects/dom_mini_project_form_validation_day_10.2.1.png)

   ![form validation](./../images/projects/dom_mini_project_form_validation_day_10.2.png)

### Exercise: Level 2

### Exercise: Level 3

## Added Activity: Capstone Task Board Applied Lab

> **Note:** This is an added applied lab activity (`R54-T001`), not an original numbered exercise.

- **Files:** [Applied Lab README](./applied-labs/r54-t001/README.md) · [example.js](./applied-labs/r54-t001/example.js) · [index.html](./applied-labs/r54-t001/index.html) · [check.mjs](./applied-labs/r54-t001/check.mjs)
- **Summary:** Small local task board demonstrating add, complete, and filter actions backed by versioned `localStorage` (`version: 1`) and safe recovery from corrupt storage.
- **Inputs:**
  1. Add two tasks (`"Buy milk"`, `"Write tests"`), mark `"Buy milk"` complete, reload the page, and select the **Completed** filter.
  2. Seed `localStorage` with malformed JSON (`"{corrupt-json"`), an unsupported schema version (`version: 99`), or invalid task entries, then reload.
- **Expected result:**
  1. After reload and filtering by **Completed**, only `"Buy milk"` appears (`"Write tests"` remains active under **Active** and both appear under **All**).
  2. Corrupt or incompatible storage resets cleanly to an empty v1 board with a visible recovery status notice, zero console/page errors, and full ability to add and persist new tasks afterward.
- **Install prerequisites (clean environment / first run):** `cd 30_Day_Mini_project_final/applied-labs/r54-t001 && npm ci && npx playwright install chromium`
- **Automated check (run from repository root after installing prerequisites):** `node 30_Day_Mini_project_final/applied-labs/r54-t001/check.mjs`

🌕 Your journey to greatness completed successfully. You reached high level of greatness. Now, you are much greater than ever before. I knew what it takes to reach to this level and you made to this point. You are a real hero. Now, it is time to celebrate your success with a friend or with a family. I am looking forward to seeing you in an other challenge.

## Testimony

Now it is time to support the author by expressing your thoughts about the Author and 30DaysOfJavaScript challenge. You can leave your testimonial on this [link](https://www.asabeneh.com/testimonials)

## Support

You can support the author to produce more educational materials

[![paypal](../images/paypal_lg.png)](https://www.paypal.me/asabeneh)

![Congratulations](./../images/projects/congratulations.gif)

[<< Day 29](../29_Day_Mini_project_animating_characters/29_day_mini_project_animating_characters.md)  
