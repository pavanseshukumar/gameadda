/** The gist on a page of script: a slug line ("THE STORY") and the text. */
export function GistCard({ text, className = "" }) {
  return (
    <div className={`script-page rounded-[1.1rem] py-4 pl-10 pr-4 sm:rounded-[1.4rem] sm:py-7 sm:pl-14 sm:pr-8 ${className}`}>
      <p className="script-text text-xs font-bold uppercase tracking-[0.18em] text-accent-2 sm:text-sm">The story</p>
      <p className="script-text mt-2 text-base leading-relaxed sm:mt-3 sm:text-xl sm:leading-relaxed">{text}</p>
    </div>
  );
}
