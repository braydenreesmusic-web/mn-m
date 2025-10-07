import { DeskThing } from "@deskthing/server";
import { AUDIO_REQUESTS, SongEvent } from "@deskthing/types";
import { AudioManager } from "./audioManager"; // your bridge to local player

export const initializeListeners = async () => {
  // No need to initialize MediaStore anymore
  // DeskThing commands will be routed directly to AudioManager
  console.log("DeskThing listeners initialized");
};

// ---------------------
// Handle GET events (request current state)
// ---------------------
DeskThing.on(SongEvent.GET, (data) => {
  switch (data.request) {
    case AUDIO_REQUESTS.SONG:
      AudioManager.shared.sendCurrentTrack() // sends now-playing info
      break;
    case AUDIO_REQUESTS.REFRESH:
      AudioManager.shared.refreshPlaylist()
      break;
  }
});

// ---------------------
// Handle SET events (control playback)
// ---------------------
DeskThing.on(SongEvent.SET, (data) => {
  const am = AudioManager.shared;
  switch (data.request) {
    case AUDIO_REQUESTS.FAST_FORWARD:
      am.fastForward(data.payload);
      break;
    case AUDIO_REQUESTS.LIKE:
      am.toggleLike();
      break;
    case AUDIO_REQUESTS.NEXT:
      am.skipToNext();
      break;
    case AUDIO_REQUESTS.PAUSE:
      am.pause();
      break;
    case AUDIO_REQUESTS.PLAY:
      am.play();
      break;
    case AUDIO_REQUESTS.PREVIOUS:
      am.skipToPrevious();
      break;
    case AUDIO_REQUESTS.REPEAT:
      am.toggleRepeat();
      break;
    case AUDIO_REQUESTS.REWIND:
      am.rewind(data.payload);
      break;
    case AUDIO_REQUESTS.SEEK:
      am.seek(data.payload);
      break;
    case AUDIO_REQUESTS.SHUFFLE:
      am.toggleShuffle(data.payload);
      break;
    case AUDIO_REQUESTS.STOP:
      am.stop();
      break;
    case AUDIO_REQUESTS.VOLUME:
      am.setVolume(data.payload);
      break;
    default:
      console.log("Unknown AUDIO_REQUEST:", data.request);
  }
});
