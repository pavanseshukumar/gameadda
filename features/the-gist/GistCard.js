const KIND_LABEL = { story: "The story", scene: "A scene" };

/**
 * The gist on a page of script: a slug line ("THE STORY" / "A SCENE") and the text.
 * `other` is the movie's second gist, once the team has bought it as a clue.
 */
export function GistCard({ kind, text, other = "", className = "" }) {
  const otherKind = kind === "story" ? "scene" : "story";
  return (
    <div className={`script-page rounded-[1.1rem] py-4 pl-10 pr-4 sm:rounded-[1.4rem] sm:py-7 sm:pl-14 sm:pr-8 ${className}`}>
      <p className="script-text text-xs font-bold uppercase tracking-[0.18em] text-accent-2 sm:text-sm">{KIND_LABEL[kind]}</p>
      <p className="script-text mt-2 text-base leading-relaxed sm:mt-3 sm:text-xl sm:leading-relaxed">{text}</p>
      {other ? (
        <div className="anim-rise mt-4 border-t border-dashed border-line-strong pt-3 sm:mt-6 sm:pt-5">
          <p className="script-text text-xs font-bold uppercase tracking-[0.18em] text-accent-2 sm:text-sm">{KIND_LABEL[otherKind]}</p>
          <p className="script-text mt-2 text-[0.95rem] leading-relaxed sm:mt-3 sm:text-lg sm:leading-relaxed">{other}</p>
        </div>
      ) : null}
    </div>
  );
}
