/** One stop on a command's way through the player. */
export interface Step {
  title: string;
  place: "Your computer" | "Server";
  isMine: boolean; // Peter's part of the project
  text: string;
  data: string; // What the command looks like at this point
}

const SONGS = ["night drive", "paper lanterns"]; // Made up for this demo
const PLAYBACK_COMMANDS = ["PAUSE", "RESUME", "STOP"];
export const WAKE_WORD = "dracula"; // Each user picks their own

/**
 * Answers a command the way the player's server does (CommandInterpreter.java and SongNameExpression.java).
 * @param command - The spoken command as text
 * @returns The server's reply
 */
export function interpret(command: string): string {
  if (PLAYBACK_COMMANDS.includes(command.toUpperCase())) return "OK";
  const title = command.toLowerCase().startsWith("play ") ? command.slice("play ".length).trim() : "";
  return SONGS.includes(title) ? `PLAY:src/server/resources/${title}.mp3` : "ERROR: Unknown Song";
}

/** Explains the last step, which depends on the server's reply. */
function describeResult(command: string, reply: string): string {
  if (reply.startsWith("PLAY:")) return "The server sends the size of the MP3 and then its bytes. The client plays it.";
  if (reply === "OK") return `The client carries out "${command}" on the song that is already playing.`;
  return "There is nothing to play. The client goes back to listening for the wake word.";
}

/**
 * Follows a spoken sentence through the whole player.
 * @param command - What was said after the wake word
 * @returns Every step, in order
 */
export function followCommand(command: string): Step[] {
  const reply = interpret(command);
  const isPlayback = PLAYBACK_COMMANDS.includes(command.toUpperCase());
  return [
    {
      title: "Listen", place: "Your computer", isMine: true, data: `"${WAKE_WORD} ${command}"`,
      text: "The microphone listener runs on its own thread. Vosk turns the speech into text without using the internet.",
    },
    {
      title: "Spot the wake word", place: "Your computer", isMine: true, data: `"${WAKE_WORD}" found`,
      text: "Each word is compared with the wake word this user chose. Without a match, the text is ignored.",
    },
    {
      title: "Collect the command", place: "Your computer", isMine: true, data: `"${command}"`,
      text: "Everything after the wake word is kept. Three seconds of silence means the command is finished.",
    },
    {
      title: "Send it", place: "Your computer", isMine: false, data: command,
      text: "Only text goes over the socket to the server, never audio.",
    },
    {
      title: "Interpret it", place: "Server", isMine: false,
      data: isPlayback ? `command: ${command.toUpperCase()}` : `song title: "${command.replace(/^play /, "")}"`,
      text: isPlayback
        ? "The interpreter knows this command, so there is no song to look up."
        : "It isn't one of the interpreter's own commands, so it is handed on as a song request. The word \"play\" is removed.",
    },
    {
      title: "Look up the song", place: "Server", isMine: false, data: isPlayback ? "skipped" : reply,
      text: isPlayback
        ? "This step is only for song requests."
        : "The server keeps one shared song library, and the title has to match a song in it exactly.",
    },
    {
      title: "Act on the reply", place: "Your computer", isMine: false,
      data: reply, text: describeResult(command, reply),
    },
  ];
}
