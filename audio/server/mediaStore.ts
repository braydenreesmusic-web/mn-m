import { DeskThing } from "@deskthing/server";
import { SongAbilities, SongData } from "@deskthing/types";
import { AudioManager } from "./audioManager"; // Your bridge to local player
import { saveImage } from "./imageUtils";

export class MediaStore {
  private static instance: MediaStore;
  private isSubscribed = false;

  private constructor() {}

  public initializeListeners = async () => {
    if (!this.isSubscribed) {
      // Nothing to subscribe for local player
      this.isSubscribed = true;
    }
  }

  // ----------------------------
  // Now playing info
  // ----------------------------
  private async parseAndSendData() {
    const track = AudioManager.shared.currentTrack;
    if (!track) return;

    let thumbnail: string | null = null;
    if (track.artworkURL) {
      thumbnail = await saveImage(track.artworkURL.toString(), track.id);
    }

    const musicPayload: SongData = {
      version: 2,
      album: track.album || null,
      artist: track.artist || null,
      playlist: null,
      playlist_id: null,
      track_name: track.title,
      shuffle_state: AudioManager.shared.isShuffling || null,
      repeat_state: AudioManager.shared.isRepeating ? "all" : "off",
      is_playing: AudioManager.shared.isPlaying,
      abilities: this.getAbilities(track),
      track_duration: track.duration || null,
      track_progress: AudioManager.shared.currentTime,
      volume: AudioManager.shared.volume,
      thumbnail: thumbnail,
      device: "local",
      id: track.id,
      device_id: "local",
      source: "local"
    };

    DeskThing.sendSong(musicPayload);
  }

  private getAbilities(track: any): SongAbilities[] {
    const abilities: SongAbilities[] = [];
    abilities.push(SongAbilities.FAST_FORWARD);
    abilities.push(SongAbilities.LIKE);
    abilities.push(SongAbilities.NEXT);
    abilities.push(SongAbilities.CHANGE_VOLUME);
    return abilities;
  }

  public static getInstance(): MediaStore {
    if (!MediaStore.instance) {
      MediaStore.instance = new MediaStore();
    }
    return MediaStore.instance;
  }

  // ----------------------------
  // GET events
  // ----------------------------
  public handleGetSong() { this.parseAndSendData(); }
  public handleRefresh() { this.parseAndSendData(); }

  // ----------------------------
  // SET events → map to AudioManager
  // ----------------------------
  public handleFastForward(data: { amount?: number }) { AudioManager.shared.fastForward(data.amount); }
  public handleLike() { AudioManager.shared.toggleLike(); }
  public handleNext() { AudioManager.shared.skipToNext(); }
  public handlePause() { AudioManager.shared.pause(); }
  public handlePlay() { AudioManager.shared.play(); }
  public handlePrevious() { AudioManager.shared.skipToPrevious(); }
  public handleRepeat() { AudioManager.shared.toggleRepeat(); }
  public handleRewind(data: { amount?: number }) { AudioManager.shared.rewind(data.amount); }
  public handleSeek(data: { positionMs: number }) { AudioManager.shared.seek(data.positionMs); }
  public handleShuffle(data: { shuffle: boolean }) { AudioManager.shared.toggleShuffle(data.shuffle); }
  public handleStop() { AudioManager.shared.stop(); }
  public handleVolume(data: { volume: number }) { AudioManager.shared.setVolume(data.volume); }
}
