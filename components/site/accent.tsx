/** Renders text, setting any *starred* words in the burnished bronze accent. */
export function Accent({ children }: { children: string }) {
  const parts = children.split(/(\*[^*]+\*)/g).filter(Boolean)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("*") && part.endsWith("*") ? (
          <em key={i} className="accent">
            {part.slice(1, -1)}
          </em>
        ) : (
          part
        )
      )}
    </>
  )
}
