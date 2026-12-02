import { createContext, useContext } from "react";

type OccasionType = {
  isXmasMonth: boolean;
  xmasCountLoaded: boolean;
  setXmasCountLoaded: React.Dispatch<React.SetStateAction<boolean>>;
}

export const OccasionContext = createContext<OccasionType | null>(null);

export const useOccasionContext = () => {
  const context = useContext(OccasionContext);

  if (!context) {
    throw new Error("useOccasionContext must be used within a OccasionProvider")
  }
  return context;
}