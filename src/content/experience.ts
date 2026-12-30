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
    text: `<p>I tutor students in subjects ranging in Computer Science, Data Science, Cybersecurity, IT and Math, in one-on-one and group settings. I also help out in the classroom as a teaching assistant during lectures and labs.</p>
<p>Some of the work goes past the coursework itself, such as helping STEM students plan out their future, improve study habits, and plan course schedules. </p>`,
    photo: {
      file: "experience/itec-peer-mentor.webp",
      width: 1000,
      height: 885,
      alt: "iTec event",
    },
  },
  {
    title: "DevOps Engineer Intern",
    place: "oneITz, Concord, MA",
    start: "2026-06",
    end: "2026-08",
    text: `<p>I worked on developing an internal web app in React and TypeScript that connects to several outside services and worked on deploying it with Docker, Azure Container Apps and GitHub Actions CI/CD pipelines.</p>
<p>On the IT side, I worked on device management policies in Microsoft Intune and remotely supported the clients through the IT Service Desk.</p>`,
  },
  {
    title: "Computer Club President",
    place: "Merrimack College",
    start: "2026-05",
    text: `<p>I run the Computer Club on campus, from planning & hosting events, to coordinating the budget & recruiting executive board members. I also host hands-on technical workshops, including on Git/GitHub and Spatial Computing.</p>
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
    isPlaceholder: true, // Delete this line once the text is final
    place: "Spatial Computing and Emergent Technologies labs, Merrimack College",
    start: "2025-11",
    text: `<p>I keep the labs' computers and VR/AR headsets updated and working, and track the hardware and software licenses. When people come in to use the equipment, I show them how.</p>
<p>I also built the <a href="/projects/spatial-computing-lab/">Spatial Computing Lab's website</a>.</p>`,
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
    isPlaceholder: true, // Delete this line once the text is final
    place: "Campus Missions and Ministry, Merrimack College",
    start: "2025-08",
    text: `<p>I help a class of more than 30 first-year students settle into college. I lead discussions and activities with the whole class, and check in with students one-on-one through the semester.</p>`,
  },
  {
    title: "IT Help Desk Technician",
    isPlaceholder: true, // Delete this line once the text is final
    place: "Office of Information Technology, Merrimack College",
    start: "2024-10",
    end: "2025-10",
    text: `<p>I was the first person that students, faculty and staff reached when something broke, from passwords and software licenses to hardware and A/V equipment.</p>
<p>I also imaged new computers and set them up in classrooms and offices across campus.</p>`,
    photo: {
      file: "experience/it-help-desk.webp",
      width: 1000,
      height: 1057,
      alt: "IT HelpDesk",
    },
  },
  {
    title: "Freelance PC Builder",
    place: "Self-employed",
    start: "2024-05",
    text: `<p>I've built four custom gaming and developer PCs for customers. For each one, I plan the parts list based on the customer's use case and budget.</p>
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
    isPlaceholder: true, // Delete this line once the text is final
    place: "Best Buy, Salem, NH",
    start: "2023-08",
    end: "2024-11",
    text: `<p>I helped customers choose computer hardware upgrades that fit what they needed and what they could spend, so they could buy with confidence.</p>`,
    photo: {
      file: "experience/best-buy.webp",
      width: 736,
      height: 491,
      alt: "Best Buy TV",
    },
  },
  {
    title: "A/V Technician Volunteer",
    isPlaceholder: true, // Delete this line once the text is final
    place: "Grace Baptist Church",
    start: "2022-03",
    text: `<p>I direct the visuals for services and church-wide events, and install and look after the computers, cables and A/V equipment behind them. I also train and schedule the other volunteers in the video booth.</p>`,
  },
];
