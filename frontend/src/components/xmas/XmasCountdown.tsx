
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Snowflake } from "lucide-react";
import { useOccasionContext } from "../../context/OccasionContext";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const getChristmasDate = () => {
  const now = new Date();

  return new Date(now.getFullYear(), 11, 26, 0, 0, 0);
};

const getTimeLeft = (): TimeLeft => {
  const now = new Date();
  const target = getChristmasDate();

  const difference = Math.max(0, target.getTime() - now.getTime());

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};

const XmasCountdown = () => {
  const { xmasCountLoaded, setXmasCountLoaded } = useOccasionContext();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft);

  useEffect(() => {
    const now = new Date();
    const christmasEnd = getChristmasDate();

    const isChristmasSeason =
      now.getMonth() === 11 &&
      now.getDate() <= 25;

    if (!isChristmasSeason) return;

    const showTimer = setTimeout(() => {
      setXmasCountLoaded(true);
    }, 2000);

    const countdownInterval = setInterval(() => {
      const remaining = getTimeLeft();

      setTimeLeft(remaining);

      if (new Date() >= christmasEnd) {
        setXmasCountLoaded(false);
      }
    }, 1000);

    return () => {
      clearTimeout(showTimer);
      clearInterval(countdownInterval);
    };
  }, [setXmasCountLoaded]);

  const countdownItems = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  return (
    <AnimatePresence>
      {xmasCountLoaded && (
        <motion.div
          initial={{ x: "110%", opacity: 0, height: 0 }}
          animate={{ x: 0, opacity: 1, height: "auto" }}
          exit={{ x: "110%", opacity: 0, height: 0 }}
          transition={{
            type: "spring",
            stiffness: 120,
            damping: 18,
          }}
          className="w-full overflow-hidden"
        >
          <div className="relative overflow-hidden rounded-2xl border border-[#D4B66A] bg-[#a53636] px-4 py-1 shadow-xl">

            <Snowflake
              size={75}
              className="absolute -left-4 -top-5 rotate-12 text-white/10"
            />

            <Snowflake
              size={70}
              className="absolute -right-4 -top-5 rotate-12 text-white/10"
            />

            <Snowflake
              size={65}
              className="absolute translate-x-[160%] -bottom-8 rotate-12 text-white/10"
            />

            <div className="relative z-10">

              <div className="mt-2 grid grid-cols-4 gap-2">
                {countdownItems.map((item) => (
                  <div key={item.label} className="text-center">
                    <p className="text-sm font-medium tabular-nums text-[#FFFDF5]">
                      {String(item.value).padStart(2, "0")}
                    </p>

                    <p className="text-[6px] uppercase tracking-wider text-[#E5C77C]">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-2 text-center text-[8px] italic text-[#E5C77C]">
                Until our Christmas together ♡
              </p>

            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default XmasCountdown;
