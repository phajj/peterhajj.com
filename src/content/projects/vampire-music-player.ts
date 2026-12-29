import type { Project } from "../project";

const project: Project = {
  slug: "vampire-music-player",
  order: 4,
  title: "VAMPIRE Music Player",
  summary:
    "A voice-controlled music player in Java. Say your custom wake word, ask for a song, and the server sends and plays it you.",
  team: "Team of three",
  context: "Object Oriented Design Final Project",
  art: "vampire-music-player.webp",
  bannerArt: "vampire-logo.svg",
  problem: [
    "VAMPIRE (AKA Voice Activated Music Player Interface (Really Epic)) is for those who want to play music they own by voice, without a cloud service or a subscription.",
    "You run the server on your own network and fill it with your own MP3s. Each person makes an account and picks a wake word. After saying it, they can play a song by name, pause, resume or stop.",
  ],
  problemImage: {
    file: "vampire-lego-batman.gif",
    still: "vampire-lego-batman-still.webp",
    alt: "LEGO Batman says Hey 'Puter. I'm home!",
    caption:"",
    width: 498,
    height: 206,
  },
  partsTitle: "My role and contributions", // Peter was also the project manager
  parts: [
    "<strong>Project manager.</strong> Planned the project, split the work into issues and assigned them across the three of us.",
    "<strong>Project structure.</strong> Laid out the client, the server and the code they share, so we could each start on our own part.",
    "<strong>Microphone listener.</strong> Wrote the background thread that listens to the microphone and turns speech into text with Vosk.",
    "<strong>Wake word.</strong> Wrote the detector that checks what was said for the user's wake word and starts recording a command.",
    "<strong>End of a command.</strong> Made the listener stop after three seconds of silence, and keep any words said right after the wake word.",
    "<strong>Build.</strong> Set up Maven with its wrapper, so the project builds without installing Maven.",
    "<strong>UML diagrams.</strong> Drew most of them, including the use cases, the login and the wake word detection.",
    "<strong>Documentation.</strong> Wrote the user manual and the setup instructions.",
  ],
  decisions: [
    {
      title: "Speech recognition that stays on your computer",
      text: "The client uses Vosk, which recognizes speech offline. A wake word means the microphone is always listening, so it matters that the audio never leaves the computer. Only the text of a command goes to the server.",
    },
    {
      title: "One listener with two modes",
      text: "The listener runs on its own background thread. Normally it only checks what it hears for the wake word. Once it hears it, it starts collecting a command.",
    },
    {
      title: "Knowing when you're done talking",
      text: "Three seconds of silence ends a command. The timer resets while the recognizer is still picking up speech, so a slow sentence isn't cut off. Words said right after the wake word count too, so you don't have to pause.",
    },
    {
      title: "Observers between the audio and the screen",
      text: "The wake word detector doesn't know what happens after a match. It notifies the microphone listener, which starts recording. When a command is finished, the listener notifies the main screen the same way. The audio code never depends on the window that shows it.",
    },
    {
      title: "One interpreter hands off to another",
      text: "Logins and voice commands all reach the server as lines of text, so the team used the Interpreter pattern to read them. The first interpreter handles the commands it knows, such as pause. It passes anything else to a second one, which treats it as a song request.",
    },
    {
      title: "A server that handles several people",
      text: "Each client gets its own thread, and they all share one song library through a Singleton. The server sends the MP3 back over the same socket that the command came in on. Passwords are stored as salted hashes, never as plain text.",
    },
  ],
  images: [
    {
      file: "vampire-keyword-detection.svg",
      alt: "UML sequence diagram. The microphone listener sends audio to Vosk, gets a transcript back and passes it to the keyword detector. When the keyword is found, the listener clears its buffer, starts recording and keeps any words that followed the keyword.",
      caption: "What happens when someone says the wake word. All of the UML diagrams on this page were generated using PlantUML (PUML).",
      width: 717,
      height: 578,
    },
    {
      file: "vampire-interpreter.webp",
      alt: "UML class diagram. CommandInterpreter and SongNameExpression both implement the CommandExpression interface, and CommandInterpreter passes unknown commands to SongNameExpression.",
      caption: "Our class diagram of the two interpreters.",
      width: 1098,
      height: 516,
    },
  ],
  future: [
    "We ended our presentation with a few ideas: more voice commands, features beyond music, and moving the server to a home server or a Raspberry Pi.",
  ],
  stack: ["Java", "Vosk", "Swing", "Sockets", "Maven"],
  repo: "https://github.com/phajj/VAMPIRE-Music-Player",
  viewer: {
    name: "voice-path",
    title: "Follow a voice command",
    intro: "Pick something to say and step through what happens to it. This is a demo with an example song library, and it doesn't use your microphone.",
    text: "<p>In short: the client listens, spots the wake word and collects the command as text. The server works out what the command means and finds the song. Then the client plays it.</p>",
  },
};

export default project;
