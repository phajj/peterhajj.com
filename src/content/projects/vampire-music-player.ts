import type { Project } from "../project";

const project: Project = {
  slug: "vampire-music-player",
  order: 3,
  isPlaceholder: true, // Delete this line once the text is final
  title: "VAMPIRE Music Player",
  summary:
    "A voice-controlled music player in Java. Say your own wake word, ask for a song, and the server sends it to you.",
  team: "Team of three",
  art: "vampire-music-player.svg",
  problem: [
    "VAMPIRE is a voice-controlled player for people who want to use a music library they own, with a wake word they choose themselves.",
    "It was our final project for Object Oriented Design.",
  ],
  parts: [
    "Wrote the microphone listener, which turns speech into text and decides when a command starts and ends.",
    "Wrote the wake word detection.",
    "Set up the Maven build, so the project builds without installing Maven.",
    "Drew most of the UML diagrams.",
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
      title: "A server that handles several people",
      text: "Each client gets its own thread on the server. The team used the Interpreter pattern to read commands and a Singleton for the shared song library, then sent the MP3 back over the same socket.",
    },
  ],
  stack: ["Java 17", "Vosk", "Swing", "Sockets", "Maven"],
  repo: "https://github.com/phajj/VAMPIRE-Music-Player",
  viewer: {
    name: "voice-path",
    title: "Follow a voice command",
    intro: "Pick something to say and step through what happens to it. This is a demo with made-up songs, and it doesn't use your microphone.",
    text: "<p>In short: the client listens, spots the wake word and collects the command as text. The server works out what the command means and finds the song. Then the client plays it.</p>",
  },
};

export default project;
