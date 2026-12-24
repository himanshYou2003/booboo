import { useSeedDay } from "./useSeedDay";
import { useEffect, useMemo, useState } from "react";
import type { Save } from "../progress/game";
import { summaryBatches, type summarize } from "../progress/summary";

type Summary = ReturnType<typeof summarize>;

export function useScoreSummary(records: Save["records"]) {
  // Small and already-scored saves finish immediately. Never display partial
  // points or a previous player's totals while a larger save is being read.
  const day = useSeedDay();
  const job = useMemo(() => {
    const scan = summaryBatches(records, 4, day);
    return { scan, first: scan.next() };
  }, [records, day]);
  const [completed, setCompleted] = useState<{
    job: typeof job;
    totals: Summary;
  }>();
  useEffect(() => {
    if (job.first.done) return;
    let frame = requestAnimationFrame(resume);
    function resume() {
      const result = job.scan.next();
      if (result.done) setCompleted({ job, totals: result.value });
      else frame = requestAnimationFrame(resume);
    }
    return () => cancelAnimationFrame(frame);
  }, [job]);
  return job.first.done
    ? job.first.value
    : completed?.job === job
      ? completed.totals
      : undefined;
}
