export type Page = "Home" | "Clips" | "Recording" | "Settings";
export type Clip = {
  id: number;
  title: string;
  game: string;
  duration: string;
  date: string;
  size: string;
  color: string;
};
export type AppSettings = {
  savePath: string;
  replayLength: number;
  quality: string;
  frameRate: number;
  hotkey: string;
  microphone: boolean;
  gameAudio: boolean;
  startWithWindows: boolean;
};
