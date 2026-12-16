"use client";

import ArticleInput from "@/components/ArticleInput";
import ModeSelector from "@/components/ModeSelector";
import ResultPanel from "@/components/ResultPanel";
import { useChecker } from "@/components/checker-context";

export default function Page() {
  const { result, setResult } = useChecker();

  return (
    <main className="flex flex-1 flex-col bg-rangka lg:min-h-0 lg:overflow-hidden">
      <ModeSelector />
      <div
        id="panel-pengecekan"
        className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[minmax(380px,40%)_1fr] lg:grid-rows-[minmax(0,1fr)]"
      >
        <section className="flex min-h-0 min-w-0 flex-col border-b border-garis bg-lembar lg:border-b-0 lg:border-r">
          <ArticleInput onResult={setResult} />
        </section>
        <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-lembar">
          <ResultPanel result={result} />
        </section>
      </div>
    </main>
  );
}
