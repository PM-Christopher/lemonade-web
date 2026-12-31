import React, { useState } from "react";
import dayjs from "dayjs";
import { useDispatch } from "react-redux";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { SubmitButton } from "@/components/global/SubmitButton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@lemonade/ui";
import type { BenchmarkComparison, BenchmarkSummary } from "@/features/performance/api";
import { useBenchmarkQuery, useBenchmarksQuery } from "@/features/performance/queries";
import { useRunBenchmarkMutation } from "@/features/performance/mutations";
import { RatingBadge } from "@/components/performance/RatingBadge";
import { formatMs } from "@/components/performance/format";

const NONE = "none";
const STATUS_STYLES: Record<BenchmarkSummary["status"], string> = {
  pending: "bg-gray-100 text-gray-700",
  running: "bg-blue-100 text-blue-800",
  done: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
};
const VERDICT_STYLES: Record<BenchmarkComparison["endpoints"][number]["verdict"], string> = {
  improved: "bg-green-100 text-green-800",
  regressed: "bg-red-100 text-red-800",
  failed: "bg-red-100 text-red-800",
  "no-meaningful-change": "bg-gray-100 text-gray-700",
  "not-comparable": "bg-yellow-100 text-yellow-800",
};

// Pairs a before and an after run of the same endpoints, and shows what changed.
export function BenchmarksPanel({ canRun }: { canRun: boolean }) {
  const { data: list, isLoading } = useBenchmarksQuery();
  const [openId, setOpenId] = useState<string | null>(null);
  const [compareTo, setCompareTo] = useState<string>(NONE);
  const benchmarks = list?.benchmarks ?? [];
  const { data: detail } = useBenchmarkQuery(openId, compareTo === NONE ? undefined : compareTo);

  return (
    <div className="flex flex-col gap-5">
      {canRun && <RunForm onStarted={(id) => setOpenId(id)} />}

      <div className="border-grey-20 overflow-hidden rounded-xl border bg-white">
        <p className="font-semiBold text-body-s p-4">Past benchmarks</p>
        {benchmarks.length === 0 ? (
          <p className="text-text-grey text-body-s p-8 text-center">
            {isLoading ? "Loading..." : "No benchmarks yet."}
          </p>
        ) : (
          <ul>
            {benchmarks.map((b) => (
              <li key={b.id} className="border-grey-20 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(openId === b.id ? null : b.id);
                    setCompareTo(NONE);
                  }}
                  aria-expanded={openId === b.id}
                  className="hover:bg-light-grey flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 p-4 text-left"
                >
                  <span>
                    <span className="text-body-s font-medium">{b.label}</span>
                    <span className="text-text-grey text-meta ml-2">
                      {b.context} · {dayjs(b.created_at).format("DD MMM, hh:mm A")}
                    </span>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[b.status]}`}
                  >
                    {b.status}
                  </span>
                </button>
                {openId === b.id && (
                  <div className="bg-light-grey p-4">
                    {b.error && <p className="text-body-s mb-3 text-red-700">{b.error}</p>}
                    {b.status === "done" && (
                      <div className="mb-3 w-72">
                        <p className="text-text-grey text-meta mb-1">Compare with an earlier run</p>
                        <Select value={compareTo} onValueChange={setCompareTo}>
                          <SelectTrigger
                            aria-label="Compare with"
                            className="h-10 w-full rounded-xl bg-white"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={NONE}>No comparison</SelectItem>
                            {benchmarks
                              .filter((o) => o.id !== b.id && o.status === "done")
                              .map((o) => (
                                <SelectItem key={o.id} value={o.id}>
                                  {o.label}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    {detail && detail.id === b.id && <BenchmarkResult detail={detail} />}
                    {b.status !== "done" && b.status !== "failed" && (
                      <p className="text-text-grey text-body-s">
                        Running. This page updates by itself.
                      </p>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function BenchmarkResult({
  detail,
}: {
  detail: NonNullable<ReturnType<typeof useBenchmarkQuery>["data"]>;
}) {
  const comparison = detail.comparison;
  const targets = detail.results?.targets ?? [];

  if (comparison) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-body-s font-medium">
          {comparison.before.label} → {comparison.after.label}
        </p>
        {comparison.report.map((line) => (
          <p key={line} className="text-body-s">
            {line}
          </p>
        ))}
        {comparison.warnings.map((w) => (
          <p key={w} className="text-body-s rounded-lg bg-yellow-50 p-2 text-yellow-900">
            {w}
          </p>
        ))}
        <div className="overflow-x-auto rounded-lg bg-white">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-mid-grey text-text-grey text-meta text-left">
                {["ENDPOINT", "BEFORE", "AFTER", "CHANGE", "QUERIES", "VERDICT"].map((h) => (
                  <th key={h} className="p-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.endpoints.map((e) => (
                <tr key={e.endpoint} className="border-grey-20 border-t">
                  <td className="p-3 break-all">{e.endpoint}</td>
                  <td className="p-3 whitespace-nowrap">
                    {e.response_ms_median ? formatMs(e.response_ms_median.before) : "N/A"}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {e.response_ms_median ? formatMs(e.response_ms_median.after) : "N/A"}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {e.response_ms_median?.improvement_pct != null
                      ? `${e.response_ms_median.improvement_pct}% faster`
                      : "N/A"}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {e.query_count ? `${e.query_count.before} → ${e.query_count.after}` : "N/A"}
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${VERDICT_STYLES[e.verdict]}`}
                    >
                      {e.verdict.replace(/-/g, " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg bg-white">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-mid-grey text-text-grey text-meta text-left">
            {["ENDPOINT", "MEDIAN", "SLOWEST 5%", "DATABASE", "QUERIES", "RATING"].map((h) => (
              <th key={h} className="p-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {targets.map((t) => (
            <tr key={`${t.method} ${t.uri}`} className="border-grey-20 border-t">
              <td className="p-3 break-all">
                {t.method} {t.uri}
                {t.error && <span className="block text-red-700">{t.error}</span>}
              </td>
              <td className="p-3 whitespace-nowrap">
                {t.response_ms ? formatMs(t.response_ms.median) : "N/A"}
              </td>
              <td className="p-3 whitespace-nowrap">
                {t.response_ms ? formatMs(t.response_ms.p95) : "N/A"}
              </td>
              <td className="p-3 whitespace-nowrap">
                {t.db_ms != null ? formatMs(t.db_ms) : "N/A"}
              </td>
              <td className="p-3">{t.query_count ?? "N/A"}</td>
              <td className="p-3">{t.rating ? <RatingBadge rating={t.rating} /> : "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RunForm({ onStarted }: { onStarted: (id: string) => void }) {
  const dispatch = useDispatch();
  const run = useRunBenchmarkMutation();
  const [label, setLabel] = useState("");
  const [context, setContext] = useState<"admin" | "user">("admin");
  const [userId, setUserId] = useState("");
  const [targets, setTargets] = useState("");
  const [runs, setRuns] = useState("5");

  const list = targets
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const isValid =
    label.trim() !== "" && list.length > 0 && (context === "admin" || userId.trim() !== "");
  const notify = (message: string, type: "success" | "error") =>
    dispatch(updateToastifyReducer({ show: true, message, type }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    run.mutate(
      {
        label: label.trim(),
        context,
        user_id: context === "user" ? userId.trim() : undefined,
        targets: list,
        runs: Number(runs) || undefined,
      },
      {
        onSuccess: (result) => {
          notify("Benchmark queued", "success");
          onStarted(result.id);
          setLabel("");
        },
        onError: () =>
          notify("Could not start the benchmark. Check the endpoints and try again.", "error"),
      },
    );
  };

  return (
    <form
      onSubmit={submit}
      className="shadow-card-shadow flex flex-col gap-3 rounded-xl bg-white p-4"
    >
      <p className="font-semiBold text-body-s">Run a benchmark</p>
      <p className="text-text-grey text-meta">
        Calls each GET endpoint inside the server a few times and records the median. Run it before
        and after a change, then compare the two.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-body-s flex flex-col gap-1">
          Label
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="before-eager-loading"
            maxLength={120}
            className="border-grey-20 h-10 rounded-xl border px-3"
          />
        </label>
        <label className="text-body-s flex flex-col gap-1">
          Runs per endpoint
          <input
            type="number"
            min={1}
            max={25}
            value={runs}
            onChange={(e) => setRuns(e.target.value)}
            className="border-grey-20 h-10 rounded-xl border px-3"
          />
        </label>
        <div className="text-body-s flex flex-col gap-1">
          Call them as
          <Select value={context} onValueChange={(v) => setContext(v as "admin" | "user")}>
            <SelectTrigger aria-label="Call them as" className="h-10 w-full rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">An admin (your account)</SelectItem>
              <SelectItem value="user">A user</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {context === "user" && (
          <label className="text-body-s flex flex-col gap-1">
            User id
            <input
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="The user to act as"
              className="border-grey-20 h-10 rounded-xl border px-3"
            />
          </label>
        )}
      </div>
      <label className="text-body-s flex flex-col gap-1">
        Endpoints, one per line
        <textarea
          value={targets}
          onChange={(e) => setTargets(e.target.value)}
          rows={4}
          placeholder={"/v1/admin/transaction/events\n/v1/admin/users?page=1&per_page=25"}
          className="border-grey-20 rounded-xl border p-3 font-mono text-xs"
        />
      </label>
      <div>
        <SubmitButton
          loading={run.isPending}
          isValid={isValid}
          title="Run benchmark"
          classes="flex h-10 items-center justify-center rounded-xl px-4"
        />
      </div>
    </form>
  );
}
