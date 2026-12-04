/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

// Mirrors the cheap checks of the IM `ppl` transform metric (PplMetric.kt). IM re-checks and plans the call at PUT.
// shortcut: client-side check is a subset (no field or type checks); the 400 from IM is the source of truth.
export const PPL_AGGREGATIONS = ["sum", "avg", "min", "max", "count", "dc", "distinct_count"];

export const validatePplCall = (call: string): string | null => {
  const text = call.trim();
  if (!text) return "A PPL expression is required.";
  if (/[\r\n]/.test(text)) return "The expression cannot contain a line break.";
  if (/[|;`]/.test(text)) return "The expression cannot contain |, ; or `.";
  if (/[^\x20-\x7e]/.test(text)) return "The expression must be ASCII.";
  const match = /^([a-z_]+)\s*\(/i.exec(text);
  if (!match || !PPL_AGGREGATIONS.includes(match[1].toLowerCase()))
    return `Start with one supported aggregation: ${PPL_AGGREGATIONS.join(", ")}.`;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")" && --depth === 0 && i !== text.length - 1) return "Nothing may follow the aggregation call.";
  }
  return depth === 0 ? null : "Unbalanced parentheses.";
};

export const isPplAggregation = (agg: any): boolean => !!agg && typeof agg.ppl === "string";

// Preview (_plugins/_transform/_preview) does not resolve `ppl` metrics, so they are left out of preview requests.
export const stripPplAggregations = (aggregations: { [name: string]: any }): { [name: string]: any } =>
  Object.fromEntries(Object.entries(aggregations || {}).filter(([, agg]) => !isPplAggregation(agg)));

// Returns the body to send to preview, or null when only ppl aggregations are defined and there is nothing to preview.
export const previewBody = (body: any): any => {
  const aggregations = body?.transform?.aggregations || {};
  if (!Object.values(aggregations).some(isPplAggregation)) return body;
  const remaining = stripPplAggregations(aggregations);
  return Object.keys(remaining).length ? { ...body, transform: { ...body.transform, aggregations: remaining } } : null;
};
