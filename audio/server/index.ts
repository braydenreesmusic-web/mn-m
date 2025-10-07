import { DeskThing } from "@deskthing/server";
import { DESKTHING_EVENTS } from "@deskthing/types";
import { connectAudioManager, disconnectAudioManager } from "./audioManager";
import { deleteImages } from "./imageUtils";

// ---------------------
// Start the DeskThing server
// ---------------------
const start = async () => {
  // Connect to your local AudioManager
  await connectAudioManager();

  DeskThing.sendLog("Server Started!");
};

// ---------------------
// Stop the DeskThing server
// ---------------------
const stop = async () => {
  // Disconnect from AudioManager
  await disconnectAudioManager();

  // Cleanup images
  deleteImages();

  DeskThing.sendLog("Server Stopped");
};

// ---------------------
// Purge everything
// ---------------------
const purge = async () => {
  await disconnectAudioManager();
  deleteImages();
  DeskThing.sendLog("Server Purged");
};

// ---------------------
// DeskThing lifecycle hooks
// ---------------------
DeskThing.on(DESKTHING_EVENTS.START, start);
DeskThing.on(DESKTHING_EVENTS.STOP, stop);
DeskThing.on(DESKTHING_EVENTS.PURGE, purge);
