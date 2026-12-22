"use client"

import { useEffect, useState } from "react"

interface TypingAnimationProps {
  texts: readonly string[]
  className?: string
  typingSpeed?: number
  deletingSpeed?: number
  pauseDuration?: number
}

export function TypingAnimation({
  texts,
  className = "",
  typingSpeed = 100,
  deletingSpeed = 50,
  pauseDuration = 2000,
}: TypingAnimationProps) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState("")
  const [deleting, setDeleting] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const t = setTimeout(
      () => {
        if (paused) {
          setPaused(false)
          setDeleting(true)
          return
        }
        const full = texts[index].trim()
        if (deleting) {
          if (text === "") {
            setDeleting(false)
            setIndex((i) => (i + 1) % texts.length)
          } else {
            setText(full.substring(0, text.length - 1))
          }
        } else if (text === full) {
          setPaused(true)
        } else {
          setText(full.substring(0, text.length + 1))
        }
      },
      paused ? pauseDuration : deleting ? deletingSpeed : typingSpeed,
    )
    return () => clearTimeout(t)
  }, [text, index, deleting, paused, texts, typingSpeed, deletingSpeed, pauseDuration])

  return (
    <span className={`${className} inline-flex items-baseline`} aria-label={texts[index]}>
      <span className="inline-block whitespace-nowrap" aria-hidden>
        {text}
      </span>
      <span className="animate-pulse text-purple-400 ml-1 inline-block" aria-hidden>
        |
      </span>
    </span>
  )
}
