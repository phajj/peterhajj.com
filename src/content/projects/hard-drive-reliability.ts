import { brackets, chiSquared, frac, hat, id, math, minus, num, op, row, sub, sum } from "../math";
import type { Project } from "../project";

// Symbols shared by the equations
const [r, E, F] = [id("r"), id("E"), id("F")];
const [a, b, t] = [id("a"), id("b"), id("t")];
const [i, j] = [id("i"), id("j")];
const zero = num(0);
const previous = row(j, op("−"), num(1)); // The age interval before j
const poisson = (mean: string) => row("<mtext>&nbsp;~&nbsp;</mtext>", "<mtext>Poisson</mtext>", op("("), mean, op(")"));

/** The derivation is the same for both models: set the slope of the log-likelihood to zero. */
const estimate = (rate: string, years: string, failures: string) =>
  math(
    frac(row(id("d"), id("ℓ")), row(id("d"), rate)), op("="), minus, years, op("+"), frac(failures, rate), op("="), zero,
    op("⇒"), rate === r ? hat(r) : sub(hat(r), j), op("="), frac(failures, years),
  );

/** One labeled equation. */
const step = (label: string, equation: string) => `<div><dt>${label}</dt><dd>${equation}</dd></div>`;

const [rj, Ej, Fj] = [sub(r, j), sub(E, j), sub(F, j)];

// From MODELS.md in the project's repo, where these are called M1 and M1b
const MODEL = `<div class="model">
<div>
<h3>1. Start simple: one constant rate</h3>
<p>Our first model said every drive has the same chance of failing in any year, no matter how old it is.</p>
<dl>
${step("Failures", math(F, poisson(row(r, E))))}
${step("Best estimate of the rate", estimate(r, E, F))}
</dl>
<p class="meta">F is the number of failures, E is the total drive-years (one drive running for one year) and r is the failure rate.</p>
</div>
<div>
<h3>2. Why we changed it</h3>
<p>Drives don't fail at one steady rate. 7200 RPM drives failed at 1.54% in their first year, 0.87% at two to three years old and 2.43% at six to seven. The real totals kept falling outside the constant model's 95% range.</p>
<table>
<caption>Quarters outside the 95% range, out of 54</caption>
<thead><tr><th scope="col">Spin speed</th><th scope="col">Constant</th><th scope="col">By age</th></tr></thead>
<tbody>
<tr><th scope="row">5700 RPM</th><td>19</td><td>7</td></tr>
<tr><th scope="row">7200 RPM</th><td>20</td><td>6</td></tr>
<tr><th scope="row">5900 RPM</th><td>18</td><td>25</td></tr>
<tr><th scope="row">5900 RPM without one bad drive model</th><td>Not run</td><td>0</td></tr>
</tbody>
</table>
</div>
<div class="is-wide">
<h3>3. The final model: a rate for each age</h3>
<p>We split a drive's life into intervals: one for each of its first eight years, and one for everything after. Each interval gets its own constant rate, so the math stays as simple as the first model's. With a single interval, it is exactly the first model.</p>
<dl>
${step("Rate at age x", math(id("r"), op("("), id("x"), op(")"), op("="), rj, "<mtext>&nbsp; for &nbsp;</mtext>", sub(b, previous), op("&lt;"), id("x"), op("≤"), sub(b, j)))}
${step("Drive-years in interval j", math(Ej, op("="), sum(row(i, op("="), num(1)), id("n")), id("max"), op("("), zero, op(","), id("min"), op("("), sub(t, i), op(","), sub(b, j), op(")"), op("−"), id("max"), op("("), sub(a, i), op(","), sub(b, previous), op(")"), op(")")))}
${step("Failures in interval j", math(Fj, poisson(row(rj, Ej))))}
${step("Best estimate of each rate", estimate(rj, Ej, Fj))}
${step("95% confidence interval", math(brackets(frac(chiSquared("0.025", row(num(2), Fj)), row(num(2), Ej)), op(","), frac(chiSquared("0.975", row(num(2), Fj, op("+"), num(2))), row(num(2), Ej)))))}
<div><dt>What the symbols mean</dt><dd>Drive i was first seen at age a and last seen at age t. The interval edges b are 0, 1, 2 and so on up to 8 years, then no limit.</dd></div>
</dl>
</div>
</div>`;

const project: Project = {
  slug: "hard-drive-reliability",
  order: 2,
  title: "Hard Drive Reliability Analysis",
  summary:
    "A statistical study of hard drive failure rates. We compared spin speeds and manufacturers using 13 years of data center records, then modeled how failure rates change with age.",
  team: "Team of two",
  context: "Directed study in Modeling and Simulation",
  art: "hard-drive-reliability.webp",
  problemImage: {
    file: "hard-drive-poster.webp",
    alt: "Our research poster. We used daily reports that Backblaze, a cloud storage company, published from 2013 to 2026 to compare failure rates by spin speed and by manufacturer. It covers the data, the failure rate model, two charts of failures over time and the key findings.",
    caption: "",
    width: 1800,
    height: 1500,
  },
  model: {
    title: "The model: from one failure rate to one for each age",
    content: MODEL,
  },
  decisions: [
    {
      title: "Query the data where it lives",
      text: "The full dataset has a row for every drive on every day. For the manufacturer comparison we didn't download it. DuckDB runs SQL on Backblaze's hosted copy and reduces it to one row per drive, which takes a few minutes. Everything after that runs on small files.",
    },
    {
      title: "Equal samples that anyone can repeat",
      text: "Backblaze doesn't own the same number of drives from each maker, so we took 2,000 from each to compare them fairly. The pick is random, but it sorts drives by a hash of their serial number and a fixed seed. Running it again gives the same drives.",
    },
    {
      title: "Checking the effect of one bad drive model",
      text: "One Seagate model, the ST31500541AS, failed about 10% a year. We kept it in the main results, then fitted the 5900 RPM rates again without it. The model went from missing 25 of 54 quarters to missing none, so that one drive model explained the poor fit.",
    },
    {
      title: "Testing on drives the model never saw",
      text: "We fitted the rates to drives first seen from 2013 to 2016, then applied them to drives first seen from 2017 on. The newer drives failed about 20 to 80% more than predicted, so rates from one era of drives don't carry over to later ones.",
    },
  ],
  result: [
    "<strong>Faster drives didn't fail more often.</strong> 5900 RPM drives failed most, at 2.74% a year, ahead of 7200 RPM at 1.48% and 5700 RPM at 0.46%.",
    "<strong>Spin speed alone doesn't explain failures.</strong> Within Western Digital, 7200 RPM drives failed about three times as often as 5700 RPM ones. Within Seagate, they failed less often than 5900 RPM ones.",
    "<strong>Seagate drives failed about twice as often as the others.</strong> They failed at 1.93% a year, against 1.07% for Western Digital and 0.96% for Toshiba. Those two were too close to rank.",
    "<strong>One drive model can skew a whole group.</strong> About 94% of our 5900 RPM drives are a single Seagate model, so that group's rate mostly describes that model.",
    "<strong>The manufacturers aren't a perfect match.</strong> Their drives come from different years and sizes, so part of the gap between them may come from age and not the brand.",
    "<strong>Age matters.</strong> 7200 RPM drives failed more when new, less at two to three years old, and most at six to seven. 5700 RPM drives stayed low at every age.",
  ],
  stack: ["Python", "DuckDB (SQL)", "pandas", "SciPy", "NumPy", "Node.js", "Express", "JavaScript", "LaTeX"],
  repo: "https://github.com/phajj/Hard-Drive-Reliability-Analysis",
  decisionsImage: {
    file: "hard-drive-model-check.webp",
    alt: "The results site's model check page. In a chart of drives installed since 2017, the real failures for all three spin speeds end up above the lines the model predicted.",
    caption: "The model check on drives installed since 2017. The dots end up above the lines, so the model predicted too few failures.",
    width: 1520,
    height: 1987,
  },
  links: [
    {
      label: "Read the paper (PDF)",
      url: "https://github.com/phajj/Hard-Drive-Reliability-Analysis/blob/main/paper/paper.pdf",
    },
  ],
};

export default project;
