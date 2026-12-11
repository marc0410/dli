"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, useGSAP);

type AnimatedReadingSurfaceProps = {
  id: string;
  children: React.ReactNode;
};

export function AnimatedReadingSurface({ id, children }: AnimatedReadingSurfaceProps) {
  const surface = useRef<HTMLElement>(null);

  useGSAP(() => {
    const root = surface.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seenHeadings = new WeakSet<Element>();
    const seenReveals = new WeakSet<Element>();
    const animateNewContent = () => {
      const heading = root.querySelector("h1");
      if (heading && !seenHeadings.has(heading)) {
        seenHeadings.add(heading);
        SplitText.create(heading, {
          type: "words",
          aria: "auto",
          autoSplit: true,
          onSplit: (split) => gsap.from(split.words, {
            autoAlpha: 0,
            y: 12,
            stagger: 0.035,
            duration: 0.42,
            ease: "power2.out"
          })
        });
      }

      const revealTargets = root.querySelectorAll(
        ".reveal-word, .fragment-card, .easy-reading, .excerpt-language, .correspondence-stage, .correspondence-translation, .stage-whisper, .cover-art, .paper-sheet, .fiction-cover, .fiction-deck, .letter-head, .paragraph.drop .en, .paragraph.drop .fr"
      );
      const fresh = Array.from(revealTargets).filter((element) => {
        if (element.closest("h1") || seenReveals.has(element)) return false;
        seenReveals.add(element);
        return true;
      });
      if (fresh.length) {
        gsap.from(fresh, {
          autoAlpha: 0,
          y: 10,
          stagger: 0.035,
          duration: 0.48,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility"
        });
      }
    };

    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(animateNewContent);
    });
    observer.observe(root, { childList: true, subtree: true });
    animateNewContent();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, { scope: surface });

  return <main ref={surface} id={id} tabIndex={-1} className="min-h-[68vh] outline-none">{children}</main>;
}
