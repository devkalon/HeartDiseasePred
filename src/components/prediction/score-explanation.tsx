export interface Explanation {
  baseline: number;
  contributions: Record<string, number>;
}

export function ScoreExplanation({ explanation, score }: {
  explanation?: Explanation | null;
  score: number;
}) {
  const rows = Object.entries(explanation?.contributions ?? {})
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const total = rows.reduce((sum, [, value]) => sum + value, explanation?.baseline ?? 0);
  if (!explanation || rows.length !== 13 || !(Math.abs(total - score) < 0.00001)) {
    return <p role="status">Model contributions are unavailable for this assessment.</p>;
  }
  return (
    <section className="rounded-xl border bg-card p-5 space-y-4">
      <h3 className="font-semibold">How the model calculated this score</h3>
      <p className="text-sm text-muted-foreground">
        The model scored a synthetic input with each feature set to its training mean at {(explanation.baseline * 100).toFixed(2)}%.
        {' '}The assessment scored {(score * 100).toFixed(2)}%. Each Shapley value shows a change in
        percentage points from that reference. These values explain the model output and do not establish medical causes.
      </p>
      <dl className="divide-y">
        {rows.map(([name, value]) => (
          <div key={name} className="flex justify-between gap-3 py-2 text-sm">
            <dt>{name}</dt>
            <dd className="font-mono tabular-nums">{value > 0 ? '+' : ''}{(value * 100).toFixed(2)} pp</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
