import Fab from "./Fab";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  InfinityIcon, House, ArrowLeftToLine,
  BookHeart, Snowflake
} from "lucide-react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthContext } from "../context/AuthContext";
import { useNotesContext } from "../context/NotesContext";
import LoginOverlay from "./auth/LoginOverlay";
import NoteViewer from "./notes/NoteViewer";
import NotebookOverlay from "./notes/NotebookOverlay";
import ServerLoading from "./ServerLoading";
import DaisyOverlay from "./DaisyOverlay";
import { useOccasionContext } from "../context/OccasionContext";
import type { SnowflakeData } from "..";

const AppLayout = () => {
  const {
    user,
    isAuthenticated,
    isAppLoaded,
    isServerLoaded,
    setIsAppLoaded,
  } = useAuthContext();
  const { isXmasMonth } = useOccasionContext();

  const { notesToRead, updateReadNote, selectedNote, setSelectedNote } = useNotesContext();
  const [showNotebook, setShowNotebook] = useState(false);

  const [touch, setTouch] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [noteIndex, setNoteIndex] = useState<number | null>(0);

  const pathname = useLocation().pathname;
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const paperFx1 = useRef<HTMLAudioElement | null>(null);
  
  const isHome = pathname.split("/").filter(Boolean).length === 1;

  const unreadNotes = notesToRead.filter((note) => !note.isRead);
  const displayedNotes = isManualOpen ? notesToRead : unreadNotes;
  const currentNote = displayedNotes[noteIndex as number];

  
  const [snowflakes] = useState<SnowflakeData[]>(() =>
    Array.from({ length: 35 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      duration: 6 + Math.random() * 10,
      delay: Math.random() * 10,
      opacity: 0.3 + Math.random() * 0.5,
      size: 8 + Math.random() * 12,
    }))
  );

  const handleCloseNote = (noteId: string) => {
    if (!user) return;
    
    playPaperSound();

    if (selectedNote) {
      setSelectedNote(null);
      return;
    }

    if (!isManualOpen) {
      updateReadNote({ noteId, id: user.id });
    }
    
    if (Number(noteIndex) < displayedNotes.length) {
      setNoteIndex((prev) => Number(prev) + 1);
    } else {
      setIsManualOpen(false);
      setNoteIndex(0);
    }
  };

  const playPaperSound = () => {
    const paper = paperFx1.current;
    if (!paper) return;

    paper.currentTime = 0;
    paper.play().catch((error) => {
      console.log("Audio playback error:", error);
    });
  };

  useEffect(() => {
    if (isServerLoaded) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTouch(true);
      setIsManualOpen(false);
      setIsNoteOpen(true);
      setNoteIndex(0);
    } else {
      setTouch(false);
    }
  }, [isServerLoaded]);

  useEffect(() => {
    const bg = new Audio("/audio/until-i-found-you.mp3");
    bg.loop = true;
    bg.volume = 0.3;
    bg.preload = "auto";

    const paper = new Audio("/audio/fx/paperFx1.mp3");
    paper.preload = "auto";
    paper.volume = 0.1;

    paper.addEventListener("error", () => {
      console.error("Paper audio failed to load:", paper.error);
    });

    audioRef.current = bg;
    paperFx1.current = paper;

    return () => {
      bg.pause();
      paper.pause();

      audioRef.current = null;
      paperFx1.current = null;
    };
  }, []);

  useEffect(() => {
    if (!currentNote) return;
    playPaperSound();
  }, [currentNote]);

  useEffect(() => {
    if (!isAppLoaded || !isServerLoaded || !isAuthenticated) return;

    audioRef.current?.play().catch((error) => {
      console.log("Audio autoplay blocked:", error);
    });
  }, [isAppLoaded, isServerLoaded, isAuthenticated]);

  return (
    <div className="
      relative min-h-screen overflow-hidden
      bg-[#FFF9EF]
      bg-[radial-gradient(circle_at_10%_10%,rgba(165,54,54,0.16),transparent_35%),radial-gradient(circle_at_90%_30%,rgba(34,100,65,0.14),transparent_35%),radial-gradient(circle_at_50%_100%,rgba(212,167,44,0.16),transparent_45%)]
    ">
      {isAppLoaded && <Fab />}

      {!isServerLoaded && <ServerLoading />}

      {isServerLoaded && !isAuthenticated && !user && <LoginOverlay />}

      <AnimatePresence mode="wait">
        {isAppLoaded && currentNote && isNoteOpen && (
          <NoteViewer
            key={currentNote._id}
            note={currentNote}
            isNoteOpen={isNoteOpen}
            onClose={handleCloseNote}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {isAppLoaded && selectedNote && isNoteOpen && (
          <NoteViewer
            key={selectedNote._id}
            isNoteOpen={isNoteOpen}
            note={selectedNote}
            onClose={handleCloseNote}
          />
        )}
      </AnimatePresence>

      {showNotebook && (
        <NotebookOverlay
          notes={notesToRead}
          onClose={() => {
            setShowNotebook(false);
          }}
          onSelectNote={(note) => {
            setSelectedNote(note)
            setIsNoteOpen(true);
            playPaperSound();
          }}
          showNotebook={showNotebook}
        />
      )}

      <motion.div
        onClick={() => {
          if (!isServerLoaded || !touch) return;
          setIsAppLoaded(true);
        }}
        animate={{
          height: isAppLoaded ? "72px" : "100vh",
          borderRadius: isAppLoaded ? "0px 0px 32px 32px" : "0px",
        }}
        transition={{
          duration: 0.8,
          ease: [0.76, 0, 0.24, 1],
        }}
        className={`fixed left-0 top-0 z-50 w-full overflow-hidden
          bg-[#D4A72C] text-white
          shadow-[0_4px_12px_rgba(0,0,0,0.25)]
          ${!isAppLoaded ? "cursor-pointer" : ""}`}
      >
        <AnimatePresence mode="wait">
          {!isAppLoaded ? (
            <motion.div
              key="splash"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-screen flex-col items-center justify-center"
            >
              <DaisyOverlay />
              <motion.div
                animate={{ rotate: 360 }}
                transition={
                  isServerLoaded
                    ? { duration: 0.5, ease: "easeOut" }
                    : {
                        duration: 2,
                        ease: "linear",
                        repeat: Infinity,
                      }
                }
              >
                <InfinityIcon
                  size={128}
                  strokeWidth={2.5}
                  color="#FFFFFF"
                />
              </motion.div>

              <AnimatePresence mode="wait">
                {!isServerLoaded ? (
                  <motion.p
                    key="loading"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="mt-6 animate-pulse text-sm text-white"
                  >
                    Loading, please wait...
                  </motion.p>
                ) : (
                  <motion.p
                    key="touch"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="mt-6 animate-pulse text-sm text-white"
                  >
                    Touch anywhere.
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            user && (
              <motion.nav
                key="navbar"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.4 }}
                className="flex h-18 items-center justify-between px-6"
              >
                {isXmasMonth && (
                  <>
                    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                      {snowflakes.map((snow) => (
                        <span
                          key={snow.id}
                          className="snowflake"
                          style={{
                            left: `${snow.left}%`,
                            animationDuration: `${snow.duration}s`,
                            animationDelay: `${snow.delay}s`,
                            opacity: snow.opacity,
                            fontSize: `${snow.size}px`,
                          }}
                        >
                          <Snowflake />
                        </span>
                      ))}
                    </div>
                    <Snowflake
                      size={70}
                      className="absolute -right-4 -top-5 rotate-12 text-white/10 -z-1"
                    />

                    <Snowflake
                      size={65}
                      className="absolute translate-x-[160%] -bottom-8 rotate-12 text-white/10 -z-1"
                    />

                    <Snowflake
                      size={75}
                      className="absolute -left-4 -top-5 rotate-12 text-white/10 -z-1"
                    />

                    <Snowflake
                      size={45}
                      className="absolute right-1/4 -bottom-2 rotate-12 text-white/10 -z-1"
                    />
                  </>
                )}
                <div className="h-6 w-6">
                  {pathname !== "/" &&
                    (isHome ? (
                      <Link to="/">
                        <House size={18} />
                      </Link>
                    ) : (
                      <button onClick={() => navigate(-1)}>
                        <ArrowLeftToLine size={18} />
                      </button>
                    ))}
                </div>

                <div className="flex flex-col items-center justify-center">
                  <span className="font-semibold">
                    {user.name}{" "}
                    <span className="text-white">♥</span>{" "}
                    {user.relationship?.name ?? "?"}
                  </span>

                  <span className="text-xs text-white">
                    ♡ 09.08.26 ♡
                  </span>
                </div>

                <button
                  className="relative rounded-xl bg-[#FFF7CC] p-2
                    text-[#8B7A45] transition hover:bg-[#F5E8A8]
                    active:scale-95"
                  onClick={() => {
                    setShowNotebook(true);
                  }}
                >
                  {notesToRead.length > 0 && (
                    <span className="absolute -right-1 -top-1 rounded-full
                      bg-[#D4A72C] px-1.5 text-[10px] font-bold text-white">
                      {notesToRead.length}
                    </span>
                  )}

                  <BookHeart size={18} />
                </button>
              </motion.nav>
            )
          )}
        </AnimatePresence>
      </motion.div>

      <main className="px-6 pt-23">
        {isAppLoaded && <Outlet />}
      </main>
    </div>
  );
};

export default AppLayout;
