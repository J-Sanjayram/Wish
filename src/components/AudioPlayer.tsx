import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ColorTheme } from '../utils/colorTheme';

interface AudioPlayerProps {
  song: {
    title: string;
    artist: string;
    previewUrl: string;
    startTime: number;
    duration: number;
    albumArt?: string;
  };
  wisherName: string;
  theme?: ColorTheme;
  isMarriage?: boolean;
  noTimeLimit?: boolean;
  loop?: boolean;
  startFromBeginning?: boolean;
  onTimeUpdate?: (currentTimeSec: number) => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({
  song,
  theme,
  isMarriage = false,
  noTimeLimit = false,
  loop = false,
  startFromBeginning = false,
  onTimeUpdate,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const artistRef = useRef<HTMLDivElement>(null);
  const stopTimerRef = useRef<number | null>(null);
  const appliedInitialSeekRef = useRef(false);
  const onTimeUpdateRef = useRef(onTimeUpdate);
  onTimeUpdateRef.current = onTimeUpdate;

  const [isPlaying, setIsPlaying] = useState(false);
  const [titleOverflows, setTitleOverflows] = useState(false);
  const [artistOverflows, setArtistOverflows] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const clearStopTimer = () => {
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
  };

  useEffect(() => {
    appliedInitialSeekRef.current = false;
  }, [song.previewUrl, song.startTime, startFromBeginning]);

  useEffect(() => {
    const checkOverflow = () => {
      if (titleRef.current) {
        setTitleOverflows(titleRef.current.scrollWidth > titleRef.current.clientWidth);
      }
      if (artistRef.current) {
        setArtistOverflows(artistRef.current.scrollWidth > artistRef.current.clientWidth);
      }
    };

    const t = window.setTimeout(checkOverflow, 100);
    window.addEventListener('resize', checkOverflow);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', checkOverflow);
    };
  }, [song.title, song.artist]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.loop = loop;
    const targetStart = startFromBeginning ? 0 : Math.max(0, song.startTime || 0);

    const applyStartSeek = () => {
      if (appliedInitialSeekRef.current || targetStart <= 0) {
        appliedInitialSeekRef.current = true;
        return;
      }
      try {
        if (audio.readyState >= 1) {
          audio.currentTime = targetStart;
          appliedInitialSeekRef.current = true;
          onTimeUpdateRef.current?.(audio.currentTime);
        }
      } catch {
        // Retry on loadedmetadata / loadeddata
      }
    };

    const startPlayback = () => {
      clearStopTimer();
      applyStartSeek();

      audio
        .play()
        .then(() => {
          // Ensure seek sticks on browsers that ignore seeks before play starts
          applyStartSeek();
          setIsPlaying(true);
          if (!noTimeLimit && song.duration > 0) {
            stopTimerRef.current = window.setTimeout(() => {
              audio.pause();
              setIsPlaying(false);
            }, song.duration * 1000);
          }
        })
        .catch(() => {
          setIsPlaying(false);
        });
    };

    const handleLoadedMetadata = () => applyStartSeek();
    const handleLoadedData = () => startPlayback();
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleTime = () => onTimeUpdateRef.current?.(audio.currentTime);
    const handleEnded = () => {
      if (loop) {
        try {
          audio.currentTime = targetStart;
          audio.play().catch(() => setIsPlaying(false));
        } catch {
          setIsPlaying(false);
        }
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('loadeddata', handleLoadedData);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('timeupdate', handleTime);
    audio.addEventListener('ended', handleEnded);

    // Attempt synchronous play inside user-gesture call stack
    startPlayback();

    return () => {
      clearStopTimer();
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('loadeddata', handleLoadedData);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('timeupdate', handleTime);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [song.previewUrl, song.startTime, song.duration, noTimeLimit, loop, startFromBeginning]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    const targetStart = startFromBeginning ? 0 : Math.max(0, song.startTime || 0);

    if (isPlaying) {
      clearStopTimer();
      audio.pause();
      setIsPlaying(false);
    } else {
      clearStopTimer();
      // If song completed (or hasn't sought yet), restart cleanly from the user's picked startTime
      if (audio.ended || !appliedInitialSeekRef.current) {
        try {
          audio.currentTime = targetStart;
          appliedInitialSeekRef.current = true;
        } catch {
          // ignore
        }
      }
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          if (!noTimeLimit && song.duration > 0) {
            stopTimerRef.current = window.setTimeout(() => {
              audio.pause();
              setIsPlaying(false);
            }, song.duration * 1000);
          }
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  };

  return (
    <motion.div
      className="rounded-full shadow-xl backdrop-blur-xl border"
      style={{
        background:
          isMarriage && theme
            ? `linear-gradient(135deg, ${theme.background}, ${theme.backgroundSecondary})`
            : 'rgba(10, 6, 20, 0.56)',
        borderColor: isMarriage && theme ? theme.border : 'rgba(255, 255, 255, 0.16)',
      }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.6 }}
    >
      <style>
        {`
          @keyframes marqueeTitle {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
          }
          @keyframes marqueeArtist {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
          }
          .animate-marquee-title {
            animation: marqueeTitle 12s linear infinite;
          }
          .animate-marquee-artist {
            animation: marqueeArtist 15s linear infinite;
          }
          .marquee-container {
            mask: linear-gradient(90deg, transparent, white 10%, white 90%, transparent);
          }
        `}
      </style>
      <audio ref={audioRef} src={song.previewUrl} preload="auto" playsInline loop={loop} />

      <div
        className={`flex items-center transition-all duration-300 ${
          isExpanded ? 'gap-2.5 pl-3 pr-1.5 py-1.5' : 'p-1.5'
        }`}
      >
        <motion.button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="rounded-full flex items-center justify-center text-white transition-all duration-300 w-9 h-9 flex-shrink-0"
          style={{
            background:
              isMarriage && theme
                ? `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`
                : 'rgba(255, 255, 255, 0.12)',
          }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
        >
          {isMarriage ? (
            <div className="text-xs font-bold">{isPlaying ? '⏸' : '▶'}</div>
          ) : (
            <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} text-[11px]`} />
          )}
        </motion.button>

        {isExpanded && (
          <div
            className="text-left max-w-[130px] sm:max-w-[165px] overflow-hidden pr-1"
            style={{
              color: isMarriage && theme ? theme.text : 'rgba(255, 249, 238, 0.95)',
            }}
          >
            <div className="font-medium text-[11px] whitespace-nowrap overflow-hidden marquee-container" ref={titleRef}>
              <div className={titleOverflows ? 'animate-marquee-title' : ''}>{song.title}</div>
            </div>
            <div
              className="text-[10px] whitespace-nowrap overflow-hidden marquee-container"
              ref={artistRef}
              style={{
                color: isMarriage && theme ? theme.textSecondary : 'rgba(255, 255, 255, 0.55)',
              }}
            >
              <div className={artistOverflows ? 'animate-marquee-artist' : ''}>{song.artist}</div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsExpanded(e => !e)}
          aria-label={isExpanded ? 'Collapse player' : 'Show song info'}
          className="w-6 h-6 rounded-full flex items-center justify-center text-white/55 hover:text-white transition-colors text-[10px] flex-shrink-0"
        >
          {isExpanded ? '×' : '♪'}
        </button>
      </div>
    </motion.div>
  );
};

export default AudioPlayer;
