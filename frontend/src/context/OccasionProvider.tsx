import { useState } from "react"
import type { Props } from ".."
import { OccasionContext } from "./OccasionContext"

const OccasionProvider = ({ children }: Props) => {
  const [ xmasCountLoaded, setXmasCountLoaded ] = useState(false);
  const isXmasMonth = new Date().getMonth() === 11;

  return (
    <OccasionContext.Provider value={{ isXmasMonth, xmasCountLoaded, setXmasCountLoaded }}>
      {children}      
    </OccasionContext.Provider>
  )
}

export default OccasionProvider
