// Matches scores, ranks, counts and distances, but not years or names such as YOLOv8.
const NUMBER = /((?<![\w.])(?:Top )?(?!20\d\d(?!\d))\d+(?:\.\d+)?(?:\/\d+\.\d+|%| km| in \d+| times)?(?!\w))/;

/** Text with its numbers highlighted. */
export default function Numbers({ children }: { children: string }) {
  return children.split(NUMBER).map((part, i) => (i % 2 ? <strong key={i} className="num">{part}</strong> : part));
}
