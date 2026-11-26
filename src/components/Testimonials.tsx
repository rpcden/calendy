// Placeholder reviews. Replace with real customer words before launch.
const QUOTES = [
  {
    text: "It hung in our hallway all year and people kept stopping to look at the month.",
    name: "Placeholder Name",
    place: "Ahmedabad",
    cls: "md:col-span-7",
    size: "text-4xl md:text-6xl",
  },
  {
    text: "Printed darker and richer than I expected. Arrived in four days.",
    name: "Placeholder Name",
    place: "Rajkot",
    cls: "md:col-span-5 md:mt-24",
    size: "text-3xl md:text-4xl",
  },
  {
    text: "I ordered the personalised one for my parents' anniversary. Mummy cried, then hung it by the door.",
    name: "Placeholder Name",
    place: "Surat",
    cls: "md:col-span-6 md:col-start-4",
    size: "text-3xl md:text-5xl",
  },
];

export default function Testimonials() {
  return (
    <section className="mx-auto max-w-[1500px] px-5 py-24 md:px-10 md:py-32">
      <h2 className="display text-5xl md:text-8xl">Hung up and noticed</h2>
      <div className="mt-14 grid gap-14 md:grid-cols-12 md:gap-x-10">
        {QUOTES.map((q, i) => (
          <figure key={i} className={q.cls}>
            <blockquote className={`display-md ${q.size}`}>“{q.text}”</blockquote>
            <figcaption className="mt-5 text-bone-dim">
              <span className="text-bone">{q.name}</span>, {q.place}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
