import WebSocket from "ws";
import { DeskThing } from "@deskthing/server";

// Your local AudioManager WS
let audioWS: WebSocket | null = null;

export function connectAudioManager() {
  return new Promise<void>((resolve) => {
    audioWS = new WebSocket("ws://localhost:8766"); // your local player WS

    audioWS.on("open", () => {
      console.log("Connected to AudioManager!");
      resolve();
    });

    audioWS.on("message", (msg) => {
      const data = JSON.parse(msg.toString());

      // Forward now-playing info to DeskThing
      DeskThing.sendEvent("music:nowPlaying", {
        type: "now_playing",
        track: data.track,
        playback: { state: data.isPlaying ? "playing" : "paused" }
      });
    });

    audioWS.on("close", () => {
      console.log("AudioManager WS closed, reconnecting in 2s...");
      setTimeout(connectAudioManager, 2000);
    });

    audioWS.on("error", (err) => console.error("AudioManager WS error:", err));
  });
}

// Send a command to AudioManager
function sendCommand(command: any) {
  if (audioWS && audioWS.readyState === WebSocket.OPEN) {
    audioWS.send(JSON.stringify(command));
  }
}

// ---------------------
// Commands from DeskThing
// ---------------------
DeskThing.on("music:command", (payload: any) => {
  if (!payload.command) return;

  switch (payload.command) {
    case "play":
      sendCommand({ action: "play" });
      break;
    case "pause":
      sendCommand({ action: "pause" });
      break;
    case "toggle":
      sendCommand({ action: "toggle" });
      break;
    case "next":
      sendCommand({ action: "next" });
      break;
    case "prev":
    case "previous":
      sendCommand({ action: "previous" });
      break;
    case "seek":
      if (payload.value !== undefined) {
        sendCommand({ action: "seek", value: payload.value });
      }
      break;
    case "playTrack":
      // Play a specific track from a playlist
      if (payload.track) {
        sendCommand({ action: "playTrack", track: payload.track });
      }
      break;
    default:
      console.log("Unknown command from DeskThing:", payload.command);
  }
});

// Disconnect bridge
export function disconnectAudioManager() {
  if (audioWS) {
    audioWS.close();
    audioWS = null;
  }
}
