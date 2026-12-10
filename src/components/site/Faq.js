/** FAQ accordion in the LeBene style (square boxes, pink border when open). Works without JS. */
export default function Faq({ items = [], name = "faq" }) {
  return (
    <div className="space-y-2.5">
      {items.map((f, i) => (
        <details key={i} name={name} open={i === 0} className="group border border-[#dedede] bg-white open:border-pink">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-serif text-[17px] text-ink [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="relative h-4 w-4 shrink-0" aria-hidden="true">
              <span className="absolute top-1/2 left-0 h-[2.5px] w-4 -translate-y-1/2 bg-ink" />
              <span className="absolute top-0 left-1/2 h-4 w-[2.5px] -translate-x-1/2 bg-ink group-open:hidden" />
            </span>
          </summary>
          <p className="-mt-1 px-6 pb-6 text-[15px] text-[#3c4a5c]">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
