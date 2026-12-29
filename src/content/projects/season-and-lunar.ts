import type { Project } from "../project";

const project: Project = {
  slug: "season-and-lunar",
  order: 4,
  isPlaceholder: true, // Delete this line once the text is final
  title: "Season and Lunar Simulation",
  summary:
    "A 3D campsite where the sun, moon, weather and seasons follow a real calendar. Rest by the fire to skip to any date.",
  team: "Team of three",
  context: "Final project for Computer Graphics",
  art: "season-and-lunar.webp",
  problem: [
    "We built a scene around the passage of time. You start at a forest campsite at today's date and time, and one real second is ten minutes in the scene.",
    "Days get longer toward summer, the moon goes through its phases, and the trees and weather change with the season.",
  ],
  problemImage: {
    file: "season-foliage.webp",
    still: "season-foliage-still.webp",
    alt: "The simulation's forest in each season: snow and bare trees, then green leaves, then red ones in fall.",
    caption: "",
    width: 1000,
    height: 500,
  },
  partsTitle: "My role and contributions", // Peter was also the project manager
  parts: [
    "Managed the project.",
    "Built the calendar that the scene follows, with real month lengths and leap years.",
    "Built the sun and moon cycle, including the sky's colors at sunrise and sunset.",
    "Built resting at the campfire, which lets you jump to any date and time, and the pause menu.",
  ],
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
      text: "A full moon rises around sunset, 12 hours behind the sun. So the moon is placed where the sun was earlier, delayed by its phase, using the same formulas.",
    },
  ],
  stack: ["Three.js", "JavaScript", "GLSL shaders"],
  repo: "https://github.com/phajj/Hajj-Higgins-Salamanca-CSC3210-FinalProject",
  viewer: {
    name: "live-sky",
    title: "The sky over Merrimack right now",
    intro: "This uses the simulation's sun and moon math, set to the real time. Move the sliders to see any other moment this year.",
    text: "<p>The dotted line is the sun's path for the day. It climbs high in June and stays low in December, which is why summer days are longer. The moon runs behind the sun by an amount that depends on its phase. Compared with the simulation, this version also corrects for clock time and for the moon's height in each season. It is still an estimate, so the real moon can be several degrees away.</p>",
  },
  images: [
    {
      file: "season-campsite.webp",
      alt: "A winter campsite with a campfire, log seats and tents, in front of a sky that fades from red at the horizon to blue.",
      caption: "The campsite on a December morning.",
      width: 1280,
      height: 708,
    },
    {
      file: "season-moon.webp",
      alt: "A thin crescent moon in a dark purple sky above bare trees and snow.",
      caption: "A crescent moon on a January evening.",
      width: 1280,
      height: 708,
    },
  ],
};

export default project;
