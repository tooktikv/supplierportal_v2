"use client";

import { useEffect, useRef } from "react";

interface YTPlayer {
  getCurrentTime: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  destroy: () => void;
}
interface YTApi {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      host: string;
      playerVars: Record<string, number>;
      events: { onStateChange: (e: { data: number }) => void };
    },
  ) => YTPlayer;
  PlayerState: { PLAYING: number; ENDED: number };
}
type YTWindow = Window & { YT?: YTApi; onYouTubeIframeAPIReady?: () => void };

let apiReady: Promise<YTApi> | null = null;

function loadYouTubeApi(): Promise<YTApi> {
  const w = window as YTWindow;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  apiReady ??= new Promise((resolve, reject) => {
    const previous = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(w.YT!);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      apiReady = null;
      script.remove();
      reject(new Error("YouTube player failed to load"));
    };
    document.head.appendChild(script);
  });
  return apiReady;
}

/**
 * YouTube player that reports when the video has been watched to the end. While `enforce` is on, skipping ahead past
 * the furthest point already played is undone, so the supplier cannot jump to the last second.
 */
export default function YouTubeWatch({ videoId, title, enforce, onEnded }: { videoId: string; title: string; enforce: boolean; onEnded: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const onEndedRef = useRef(onEnded);
  const enforceRef = useRef(enforce);

  useEffect(() => {
    onEndedRef.current = onEnded;
    enforceRef.current = enforce;
  });

  useEffect(() => {
    let cancelled = false;
    let player: YTPlayer | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    let furthest = 0;
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !host.current) return;
        const target = document.createElement("div");
        host.current.replaceChildren(target);
        player = new YT.Player(target, {
          videoId,
          host: "https://www.youtube-nocookie.com",
          playerVars: { rel: 0, playsinline: 1 },
          events: {
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.ENDED) onEndedRef.current();
              if (e.data === YT.PlayerState.PLAYING && !timer) {
                timer = setInterval(() => {
                  if (!player) return;
                  const now = player.getCurrentTime();
                  if (enforceRef.current && now > furthest + 2) player.seekTo(furthest, true);
                  else furthest = Math.max(furthest, now);
                }, 500);
              }
            },
          },
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      player?.destroy();
    };
  }, [videoId]);

  return <div className="learning-video-embed" ref={host} role="region" aria-label={title} />;
}
