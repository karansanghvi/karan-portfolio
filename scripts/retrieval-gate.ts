/**
 * The retrieval regression gate, run by npm test (and so by every Netlify
 * build). It fails when:
 *   - tuning hit@5 drops below HIT5_TARGET, or
 *   - an off-topic tuning question reaches the model (ranks a chunk above
 *     the floor) without a recorded end-to-end decline for that exact
 *     question in knowledge/eval/declines.json.
 * A build can't call Triage, so declines are recorded by
 *   npm run eval:answers -- --set offtopic --record
 * The record proves the decline was checked once, not on every build.
 */
export const HIT5_TARGET = 0.95
export const DECLINES_FILE = 'knowledge/eval/declines.json'

export type DeclineRecord = { question: string; declined: boolean; date: string; model: string | null }
export type DeclinesFile = { description?: string; records: Record<string, DeclineRecord> }
export type OffTopicResult = { id: string; question: string; reachesModel: boolean }

export function gateFailures(input: { hit5: number; onTopic: number; offTopic: OffTopicResult[]; declines: DeclinesFile }): string[] {
  const failures: string[] = []
  const share = input.onTopic === 0 ? 0 : input.hit5 / input.onTopic
  if (share < HIT5_TARGET) {
    failures.push(`tuning hit@5 ${(100 * share).toFixed(1)}% is below ${HIT5_TARGET * 100}%`)
  }
  for (const q of input.offTopic) {
    if (!q.reachesModel) continue
    const record = input.declines.records[q.id]
    if (!record || record.question !== q.question) {
      failures.push(`off-topic "${q.id}" reaches the model but has no recorded end-to-end decline (run: npm run eval:answers -- --set offtopic --record)`)
    } else if (!record.declined) {
      failures.push(`off-topic "${q.id}" was answered end to end on ${record.date}, not declined`)
    }
  }
  return failures
}
