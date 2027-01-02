type Month = `${number}-${number}`; // Year and month, such as "2026-06"

/** A photo shown across from its role. */
export interface RolePhoto {
  file: string; // Path inside src/images/imageName.webp
  alt: string; // Describes the photo for people who can't see it
  width?: number; // Pixels. With the height, it saves space for the photo while it loads
  height?: number;
  source?: { label: string; url: string }; // Where the photo is from, linked below it
}

/** One entry in the home page's timeline. */
export interface Role {
  title: string;
  place: string;
  start: Month;
  end?: Month; // Leave out while the role is ongoing
  text: string; // HTML
  isPlaceholder?: boolean; // Marks the text as placeholder on the site
  photo?: RolePhoto;
}

/** Every role on the timeline. The build script sorts them by start date, newest first. */
export const experience: Role[] = [
  {
    title: "iTEC Peer Mentor and Tutor",
    place: "Merrimack College School of Engineering and Computational Sciences",
    start: "2026-08",
    text: `<p>I tutor students in subjects including Computer Science, Data Science, Cybersecurity, IT and Math, in one-on-one and group settings. I'm also a teaching assistant in lectures and labs.</p>`,
    photo: {
      file: "experience/itec-peer-mentor.webp",
      width: 1000,
      height: 885,
      alt: "iTEC event",
    },
  },
  {
    title: "DevOps Engineer Intern",
    place: "oneITz, Concord, MA",
    start: "2026-06",
    end: "2026-08",
    text: `<p>I helped develop an internal web app in React and TypeScript that connects to several outside services, and deployed it with Docker, Azure Container Apps and GitHub Actions CI/CD pipelines.</p>
<p>On the IT side, I worked on device management policies in Microsoft Intune and remotely supported the clients through the IT Service Desk.</p>`,
  },
  {
    title: "Computer Club President",
    place: "Merrimack College",
    start: "2026-05",
    text: `<p>I run the Computer Club on campus, from planning and hosting events to coordinating the budget and recruiting executive board members. I also host hands-on technical workshops, including on Git/GitHub and Spatial Computing.</p>
<p>We team up with other engineering clubs on Micromouse, where students build robots that solve mazes.</p>`,
    photo: {
      file: "experience/computer-club.webp",
      width: 1000,
      height: 689,
      alt: "Git workshop",
    },
  },
  {
    title: "Lab Manager",
    place: "Spatial Computing and Emergent Technologies labs, Merrimack College",
    start: "2025-11",
    text: `<p>I manage the equipment and software for two labs, give demos, and teach people how to use the technology. I primarily work in the Spatial Computing lab, which is used for VR/AR research and development. I'm also helping build out the Emergent Technologies lab with machine learning equipment, a networking and security sandbox, and a machine that connects to a quantum simulator.</p>
<p>I've deployed VR/AR applications that other students developed for the Apple Vision Pro, and I built the <a href="/projects/spatial-computing-lab/">lab's 360° media website</a>.</p>`,
    photo: {
      file: "experience/spatial-computing-lab.webp",
      width: 752,
      height: 546,
      alt: "LinkedIn post",
      source: {
        label: "From Merrimack College's video on LinkedIn",
        url: "https://www.linkedin.com/posts/merrimack-college-ready-for-those-who-are-ugcPost-7517724546506981376-0P12/",
      },
    },
  },
  {
    title: "First-Year Seminar Peer Mentor",
    place: "Campus Missions and Ministry, Merrimack College",
    start: "2025-08",
    end: "2026-12",
    text: `<p>For two fall semesters, I helped a class of over 30 first-year students settle into college. I led discussions and activities with the whole class, and checked in with students one-on-one.</p>`,
  },
  {
    title: "IT Help Desk Technician",
    place: "Office of Information Technology, Merrimack College",
    start: "2024-10",
    end: "2025-10",
    text: `<p>I worked on the front line of campus IT, helping the Merrimack community with everyday technical issues, from software licenses to hardware and A/V equipment.</p>
<p>Behind the scenes, I imaged new computers and deployed them to classrooms and offices across campus.</p>`,
    photo: {
      file: "experience/it-help-desk.webp",
      width: 1000,
      height: 1057,
      alt: "IT Help Desk",
    },
  },
  {
    title: "Freelance PC Builder",
    place: "Self-employed",
    start: "2024-05",
    text: `<p>I've built four custom gaming and developer PCs for customers. For each one, I plan the parts around the customer's use case and budget, then assemble and test it.</p>
<p>The build pictured here is one of my favorites! Everything is pink and white, right down to the RAM sticks with custom cherry blossom decals.</p>`,
    photo: {
      file: "experience/pc-build.webp",
      width: 986,
      height: 1130,
      alt: "A pink and white custom PC.",
    },
  },
  {
    title: "Computer Sales Advisor",
    place: "Best Buy, Salem, NH",
    start: "2023-08",
    end: "2024-11",
    text: `<p>I assisted customers in finding hardware that fit their needs and budget, and explained the technical details in plain language.</p>`,
    photo: {
      file: "experience/best-buy.webp",
      width: 736,
      height: 491,
      alt: "Best Buy TV",
    },
  },
  {
    title: "A/V Technician Volunteer",
    place: "Grace Baptist Church",
    start: "2022-03",
    text: `<p>I direct the visuals for services and church-wide events, and install and maintain the computers, cabling and A/V equipment that run them. I have also trained new volunteers.</p>`,
  },
];
