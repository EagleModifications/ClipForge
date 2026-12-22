import type { Clip, AppSettings } from "./types";

export const initialClips: Clip[] = [
  { id: 1, title: "Clean getaway", game: "Grand Theft Auto V", duration: "00:42", date: "Today · 12:34", size: "84 MB", color: "purple" },
  { id: 2, title: "Last second save", game: "FiveM", duration: "01:03", date: "Today · 11:18", size: "126 MB", color: "blue" },
  { id: 3, title: "Perfect timing", game: "Counter-Strike 2", duration: "00:28", date: "Yesterday · 21:46", size: "57 MB", color: "orange" }
];

export const defaultSettings: AppSettings = {
  savePath: "D:\\Clips",
  replayLength: 60,
  quality: "1080p",
  frameRate: 60,
  hotkey: "F8",
  microphone: true,
  gameAudio: true,
  startWithWindows: false
};
