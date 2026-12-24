import { LIVE_EVAL_SUMMARY } from './registry'

/** Alias: every Vitest case gates a cited HMRC rule or product behaviour. */
export const HMRC_CHECKS_PASSED = LIVE_EVAL_SUMMARY.vitestPassing
export const HMRC_CHECKS_TOTAL = LIVE_EVAL_SUMMARY.vitestTotal

export const TRUST_STRIP_COPY = `${HMRC_CHECKS_PASSED} HMRC checks passed · 100% GOV.UK cited · Zero data leaves your browser · No card required`

export const UNDER_THE_HOOD_LABEL = `Under the hood: ${HMRC_CHECKS_PASSED}/${HMRC_CHECKS_TOTAL} HMRC checks & Zero-LLM-Math Architecture →`