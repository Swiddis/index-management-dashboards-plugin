/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { isPplAggregation, previewBody, stripPplAggregations, validatePplCall } from "./ppl";

describe("validatePplCall", () => {
  it.each(["sum(bytes / 1024)", "avg(abs(x))", "dc(lower(host))", "distinct_count(a)", "max(a > b)", "sum(if(status >= 500, 1, 0))"])(
    "accepts %s",
    (call) => expect(validatePplCall(call)).toBeNull()
  );

  it.each([
    ["", "required"],
    ["median(x)", "supported aggregation"],
    ["percentile(x, 95)", "supported aggregation"],
    ["sum(a) | head 1", "|"],
    ["sum(a); sum(b)", ";"],
    ["sum(a)\nsum(b)", "line break"],
    ["sum(a) as b", "Nothing may follow"],
    ["round(avg(x), 2)", "supported aggregation"],
    ["sum(a) / count()", "Nothing may follow"],
    ["sum(`a`)", "`"],
  ])("rejects %s", (call, msg) => expect(validatePplCall(call)).toContain(msg));
});

describe("pplAggregations", () => {
  const aggs = { s: { sum: { field: "a" } }, p: { ppl: "sum(b / 2)" } };

  it("detects ppl aggregations", () => {
    expect(isPplAggregation(aggs.p)).toBe(true);
    expect(isPplAggregation(aggs.s)).toBe(false);
  });

  it("strips ppl aggregations and leaves the input untouched", () => {
    expect(stripPplAggregations(aggs)).toEqual({ s: { sum: { field: "a" } } });
    expect(Object.keys(aggs)).toEqual(["s", "p"]);
  });
});

describe("previewBody", () => {
  const t = (aggregations: any) => ({ transform: { groups: [{ terms: {} }], aggregations } });

  it("returns the transform unchanged without ppl aggregations", () => {
    const body = t({ s: { sum: { field: "a" } } });
    expect(previewBody(body)).toBe(body);
  });

  it("drops ppl aggregations from the preview request", () => {
    expect(previewBody(t({ s: { sum: { field: "a" } }, p: { ppl: "sum(b)" } }))).toEqual(t({ s: { sum: { field: "a" } } }));
  });

  it("returns null when only ppl aggregations are left, so there is nothing to preview", () => {
    expect(previewBody(t({ p: { ppl: "sum(b)" } }))).toBeNull();
  });
});
