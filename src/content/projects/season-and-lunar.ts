import { frac, id, math, minus, num, op, row, step } from "../math";
import type { Project } from "../project";

// Symbols shared by the equations
const [N, D, h, t, T, p] = [id("N"), id("D"), id("h"), id("t"), id("T"), id("p")];
const [latitude, tilt, hourAngle] = [id("φ"), id("δ"), id("H")];

const inBrackets = (...parts: string[]) => row(op("("), ...parts, op(")"));
const thinSpace = `<mspace width="0.17em"></mspace>`;
/** A function such as cos, with thin spaces so neighbors don't run together. */
const cos = (...parts: string[]) => row(thinSpace, id("cos"), thinSpace, ...parts);
const sin = (...parts: string[]) => row(thinSpace, id("sin"), thinSpace, ...parts);
const noise = (hours: number) => row(thinSpace, "<mtext>noise</mtext>", thinSpace, inBrackets(frac(t, num(hours))));
const words = (text: string) => `<mtext>${text.replaceAll(" ", "&nbsp;")}</mtext>`; // Plain spaces at the ends would be dropped

/** How far through the year a day is, as an angle. */
const yearAngle = (sign: string, days: number) => inBrackets(frac(num("360°"), D), inBrackets(N, op(sign), num(days)));

// From docs/math.md in the project's repo
const MODEL = `<div class="model">
<div>
<h3>1. Where the sun is</h3>
<p>The date sets how far north or south the sun sits, and the hour sets how far it has turned since noon. Together with Boston's latitude, they give its height in the sky.</p>
<dl>
${step("Season", math(tilt, op("="), minus, num("23.44°"), cos(yearAngle("+", 10))))}
${step("Time of day", math(hourAngle, op("="), num("15°"), inBrackets(h, op("−"), num(12))))}
${step("Height of the sun", math(sin(words("height")), op("="), sin(latitude), sin(tilt), op("+"), cos(latitude), cos(tilt), cos(hourAngle)))}
</dl>
<p class="meta">N is the day of the year, D is the number of days in that year, h is the hour and φ is the latitude, 42.36° for Boston.</p>
</div>
<div>
<h3>2. Where the moon is</h3>
<p>Counting days from a known new moon gives the phase: 0 is a new moon and 0.5 is a full one. The phase also sets how far the moon trails the sun, so it can use the sun's formulas.</p>
<dl>
${step("Phase", math(p, op("="), words("fraction of "), frac(words("days since Jan 6, 2000"), num("29.53"))))}
${step("Share of the moon that is lit", math(frac(row(num(1), op("−"), cos(inBrackets(num("360°"), p))), num(2))))}
${step("Hours behind the sun", math(num(24), p))}
</dl>
<p class="meta">A full moon is 12 hours behind the sun, so it rises around sunset.</p>
</div>
<div class="is-wide">
<h3>3. What the weather does</h3>
<p>The temperature T is the sum of the first three parts below, kept between 0 and 99°F. The noise is Perlin noise, which is random but changes smoothly over time. Everything depends only on the date and time, so a date always gets the same weather.</p>
<dl>
${step("Day and night", math(num(4), cos(inBrackets(num("15°"), inBrackets(h, op("−"), num(15))))))}
${step("Season", math(num(50), op("−"), num(42), cos(yearAngle("−", 20))))}
${step("Warm and cold spells", math(num(4), noise(72)))}
${step("A storm comes when", math(noise(40), op("&gt;"), num("0.25")))}
${step("Rain or snow", math(words("snow if "), T, op("≤"), num("32°F"), words(", or else rain")))}
${step("Share of the ground under snow", math(frac(row(num(36), op("−"), words("3-day average of "), T), num(8))))}
</dl>
<p class="meta">t is the time in hours. Snow cover is kept between 0 and 1. It uses a three-day average so the ground doesn't turn white and green again between each night and day.</p>
</div>
</div>`;

const project: Project = {
  slug: "season-and-lunar",
  order: 4,
  title: "Season and Lunar Simulation",
  summary:
    "A 3D campsite where the sun, moon, weather and seasons follow a real calendar. Rest by the fire to skip to any date.",
  team: "Team of three",
  context: "Final project for Computer Graphics",
  art: "season-and-lunar.webp",
  problem: [
    "Season and Lunar Simulation is a 3D scene about the passage of time, and it runs in a web browser. You start at a forest campsite at today's date and time, and a full day passes in under two and a half minutes. The sun follows its path over Boston, the moon's phase matches the real moon, and the trees change color and drop their leaves with the seasons.",
    "The temperature follows the season and the time of day, and decides whether a storm brings rain or snow. A full year would take over 14 hours to watch, so resting at the campfire skips to any date and time, forward or backward. Around the fire you can also roast marshmallows, play the radio, and walk through towels that move like real cloth.",
  ],
  partsTitle: "My role and contributions", // Peter was also the project manager
  parts: [
    "<strong>Project manager.</strong> Set up the project board and split the work into issues for the three of us.",
    "<strong>Sun.</strong> Tied its path to the date, the time and Boston's latitude, so days are longer in summer than in winter.",
    "<strong>Moon.</strong> Built its phases from the real lunar cycle, its path across the sky and the blue light it casts at night.",
    "<strong>Sky.</strong> Colored it by the sun's height, from black to purple to blue, with a glow around the sun at sunrise and sunset.",
    "<strong>Calendar.</strong> Added leap years to our in-game calendar, and made it start at the visitor's real date and time.",
    "<strong>Resting at the campfire.</strong> Built the menu that skips to any date and time, forward or backward.",
    "<strong>Pause menu and timelapse.</strong> Built a menu that stops the whole scene, and a timelapse that runs 50 times faster.",
    "<strong>User manual.</strong> Wrote the guide to the controls, the campsite and how the scene works.",
  ],
  model: {
    title: "The math behind the sky and weather",
    content: MODEL,
  },
  decisions: [
    {
      title: "One clock for everything",
      text: "The sun, moon and temperature all read the same calendar. Jumping to another date only has to change the clock, and the scene follows.",
    },
    {
      title: "A sun that follows the seasons",
      text: "The sun's height comes from the day of the year, the time and Boston's latitude. On June 21 it climbs to 71° and the day lasts about 15 hours. On December 21 it only reaches 24°.",
    },
    {
      title: "The real moon phase",
      text: "The phase is counted from a known new moon on January 6, 2000, using the average cycle of 29.53 days. It can be off by about half a day at most, and it needs no internet connection.",
    },
    {
      title: "The moon reuses the sun's path",
      text: "The real moon has its own tilted orbit, and following it takes much more complicated math. That was beyond the scope of a three-week project, and most users likely wouldn't notice the difference. So the moon follows the sun's path, delayed by its phase. A full moon still rises around sunset, like the real one, but its exact place in the sky is simplified.",
    },
  ],
  stack: ["Three.js", "JavaScript", "GLSL shaders"],
  repo: "https://github.com/phajj/Hajj-Higgins-Salamanca-CSC3210-FinalProject",
  // From the project's user manual
  images: [
    {
      file: "season-campsite.webp",
      alt: "A winter campsite with a campfire, log seats and tents, in front of a sky that fades from red at the horizon to blue.",
      caption: "The campsite at sunrise in December.",
      width: 1280,
      height: 708,
    },
    {
      file: "season-rain.webp",
      alt: "Rain falling on the campsite, with the fire burning and red fall leaves on the trees behind it.",
      caption: "Rain in October, once the leaves have turned.",
      width: 1280,
      height: 708,
    },
    {
      file: "season-snow.webp",
      alt: "Snow falling on the campsite at night, with the campfire and lanterns lighting the ground.",
      caption: "Snow on a December night.",
      width: 1280,
      height: 708,
    },
    {
      file: "season-dusk.webp",
      alt: "A crescent moon in a purple sky over the campfire just after sunset.",
      caption: "A crescent moon just after sunset.",
      width: 1280,
      height: 708,
    },
    {
      file: "season-marshmallow.webp",
      alt: "A marshmallow on a stick held over the campfire, with a box that says it is golden brown.",
      caption: "Roasting a marshmallow, from raw to burnt.",
      width: 1280,
      height: 708,
    },
    {
      file: "season-clothesline.webp",
      alt: "Red, green and yellow towels hanging on a clothesline between the tents.",
      caption: "The towels sway in the wind and move aside when you walk through them.",
      width: 1280,
      height: 708,
    },
  ],
};

export default project;
