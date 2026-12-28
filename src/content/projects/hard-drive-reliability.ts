import { FAILURE_RATES, SPIN_SPEEDS } from "../../viewers/spinning-drive/failure-rates";
import type { Project } from "../project";

// The same numbers as the viewer, for people who can't use it
const rateRows = FAILURE_RATES.map(({ age, rates }) => {
  const cells = SPIN_SPEEDS.map((speed) => `<td>${rates[speed].rate.toFixed(2)}%</td>`).join("");
  return `<tr><th scope="row">${age}</th>${cells}</tr>`;
}).join("\n");
const rateHeadings = SPIN_SPEEDS.map((speed) => `<th scope="col">${speed} RPM</th>`).join("");

const project: Project = {
  slug: "hard-drive-reliability",
  order: 2,
  isPlaceholder: true, // Delete this line once the text is final
  title: "Hard Drive Reliability Analysis",
  summary:
    "Do faster hard drives fail sooner? We used daily reports on more than 500,000 drives to find out, and our guess was wrong.",
  team: "Team of two",
  art: "hard-drive-reliability.webp",
  problem: [
    "Backblaze, a cloud storage company, publishes a daily health report for every drive in its data centers. We used the reports from 2013 to 2026 to ask two questions: do faster-spinning drives fail more often, and does the manufacturer matter?",
    "This was a directed study in Modeling and Simulation.",
  ],
  parts: [
    "Built the sampling scripts that reduce the full dataset to a set of drives we could compare.",
    "Compared Seagate, Western Digital and Toshiba.",
    "Modeled how the failure rate changes with a drive's age, with tests that check the math on made-up drives with known answers.",
    "Built the website that presents the results.",
  ],
  decisions: [
    {
      title: "Query the data where it lives",
      text: "For the manufacturer comparison, DuckDB queries Backblaze's hosted copy with SQL and reduces years of daily reports to one row per drive. The rest of the work runs on small files.",
    },
    {
      title: "Equal samples that anyone can repeat",
      text: "Backblaze doesn't own the same number of drives from each maker, so we took 2,000 from each. The pick is random but uses a fixed seed, so running it again gives the same drives.",
    },
    {
      title: "A failure rate for each year of age",
      text: "Our first model gave every drive one constant failure rate, and it didn't match the real totals. Failure rates change as drives get older, so we gave each year of age its own rate. That fit much better.",
    },
    {
      title: "Testing on drives the model never saw",
      text: "We fitted the rates to drives installed from 2013 to 2016, then applied them to drives installed from 2017 on. The model predicted 20 to 80% too few failures, so results from one era of drives don't carry over to later ones.",
    },
  ],
  result: [
    "<strong>We found no consistent effect from spin speed.</strong> 5900 RPM drives failed most often, at 2.74% a year, ahead of 7200 RPM at 1.48% and 5700 RPM at 0.46%. Spin speed is so closely tied to the manufacturer and model that we couldn't separate its effect.",
    "Seagate drives failed about twice as often as Western Digital and Toshiba drives (1.93% a year, against 1.07% and 0.96%), but the three makers' drives come from different years.",
  ],
  stack: ["Python", "DuckDB (SQL)", "pandas", "SciPy", "Express", "JavaScript", "LaTeX"],
  repo: "https://github.com/phajj/Hard-Drive-Reliability-Analysis",
  viewer: {
    name: "spinning-drive",
    title: "How often do drives fail at each age?",
    intro: "Move the slider to change the drive's age and compare the three spin speeds.",
    text: `<p>These are the rates from our main sample: 5,000 drives for each spin speed, all first seen by 2016. They show a pattern, not a cause.</p>
<details>
<summary>See every rate as a table</summary>
<table>
<caption>Share of drives that fail in a year, by age and spin speed</caption>
<thead><tr><th scope="col">Age</th>${rateHeadings}</tr></thead>
<tbody>
${rateRows}
</tbody>
</table>
</details>`,
  },
  links: [
    {
      label: "Read the paper (PDF)",
      url: "https://github.com/phajj/Hard-Drive-Reliability-Analysis/blob/main/paper/paper.pdf",
    },
  ],
};

export default project;
