import type { ContentItem } from '@/lib/pageContent';

export function EditableSections({ items }: { items: ContentItem[] }) {
  if (!items.length) return null;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map(({ title, body }, index) => (
        <section key={index} className="editorial-card min-w-0 rounded-2xl p-5 sm:p-6">
          <h2 className="break-words font-serif text-2xl font-bold">{title}</h2>
          <p className="mt-2 whitespace-pre-line break-words leading-relaxed text-taupe">{body}</p>
        </section>
      ))}
    </div>
  );
}
