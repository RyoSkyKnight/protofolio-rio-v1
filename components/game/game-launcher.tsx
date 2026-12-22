"use client"

import dynamic from "next/dynamic"
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"

// Loaded on demand so the game adds nothing to the first page load.
const StarShooterOverlay = dynamic(() => import("./star-shooter"), { ssr: false })

const GameContext = createContext<{ open: () => void }>({ open: () => {} })

export const useGame = () => useContext(GameContext)

export function GameProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false)
  const open = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])
  const value = useMemo(() => ({ open }), [open])

  return (
    <GameContext.Provider value={value}>
      {children}
      {isOpen && <StarShooterOverlay onClose={close} />}
    </GameContext.Provider>
  )
}
