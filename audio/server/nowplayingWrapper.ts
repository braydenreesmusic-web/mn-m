import { Track } from "./trackModel"; // your Track class
import { AudioManager } from "./audioManager"; // your Swift bridge

/**
 * Local NowPlaying wrapper for DeskThing
 * Calls AudioManager directly and forwards events to callback
 */
export class NowPlaying {
  private callback: (event: any) => void;

  constructor(callback: (event: any) => void) {
    this.callback = callback;

    // Subscribe to AudioManager changes
    AudioManager.shared.onTrackChanged = (track: Track | null) => {
      if (track) {
        this.callback(this.buildNowPlayingMessage(track));
      }
    };

    AudioManager.shared.onPlaybackStateChanged = (isPlaying: boolean) => {
      const track = AudioManager.shared.currentTrack;
      if (track) {
        this.callback(this.buildNowPlayingMessage(track));
      }
    };
  }

  // Stub methods that DeskThing expects
  public async subscribe() {
    // Already handled by constructor subscriptions
    return;
  }

  public unsubscribe() {
    // Clear callbacks if needed
    AudioManager.shared.onTrackChanged = null;
    AudioManager.shared.onPlaybackStateChanged = null;
  }

  // Commands mapped to AudioManager
  public play() { AudioManager.shared.play(); }
  public pause() { AudioManager.shared.pause(); }
  public nextTrack() { AudioManager.shared.skipToNext(); }
  public previousTrack() { AudioManager.shared.skipToPrevious(); }
  public seekTo(ms: number) { AudioManager.shared.seek(ms); }
  public setVolume(volume: number) { AudioManager.shared.setVolume(volume); }
  public setShuffle(shuffle: boolean) { AudioManager.shared.toggleShuffle(shuffle); }

  // Build a message in the format DeskThing expects
  private buildNowPlayingMessage(track: Track) {
    return {
      id: track.id,
      trackName: track.title,
      artist: track.artist,
      album: track.album,
      trackDuration: track.duration,
      trackProgress: AudioManager.shared.currentTime,
      isPlaying: AudioManager.shared.isPlaying,
      shuffleState: AudioManager.shared.isShuffling,
      repeatState: AudioManager.shared.isRepeating ? "all" : "off",
      thumbnail: track.artworkURL?.toString() || null,
      device: "local",
      deviceId: "local",
      playlist: null,
      playlistId: null
    };
  }
}
