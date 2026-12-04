/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { render, fireEvent } from "@testing-library/react";
import PplMetricPanel from "./PplMetricPanel";
import { TRANSFORM_AGG_TYPE } from "../../../../../../../models/interfaces";

const setup = (aggSelection: any = {}) => {
  const handleAggSelectionChange = jest.fn();
  const closePopover = jest.fn();
  const utils = render(
    <PplMetricPanel name="bytes" aggSelection={aggSelection} handleAggSelectionChange={handleAggSelectionChange} closePopover={closePopover} />
  );
  return { ...utils, handleAggSelectionChange, closePopover, aggSelection };
};

describe("<PplMetricPanel /> spec", () => {
  it("prefills the expression from the field and submits a ppl aggregation", () => {
    const { getByTestId, handleAggSelectionChange, aggSelection } = setup();
    expect((getByTestId("pplMetricExpression") as HTMLInputElement).value).toBe("sum(bytes)");
    fireEvent.change(getByTestId("pplMetricExpression"), { target: { value: "sum(bytes / 1024)" } });
    fireEvent.change(getByTestId("pplMetricName"), { target: { value: "kb" } });
    fireEvent.click(getByTestId("pplMetricOk"));
    expect(handleAggSelectionChange).toHaveBeenCalledWith({
      type: TRANSFORM_AGG_TYPE.ppl,
      name: "kb",
      item: { ppl: "sum(bytes / 1024)" },
    });
    expect(aggSelection.kb).toEqual({ ppl: "sum(bytes / 1024)" });
  });

  it("shows the error and does not submit an unsupported expression", () => {
    const { getByTestId, getByText, handleAggSelectionChange } = setup();
    fireEvent.change(getByTestId("pplMetricExpression"), { target: { value: "percentile(bytes, 95)" } });
    fireEvent.click(getByTestId("pplMetricOk"));
    expect(handleAggSelectionChange).not.toHaveBeenCalled();
    expect(getByText(/Start with one supported aggregation/)).toBeTruthy();
  });

  it("calls closePopover on cancel", () => {
    const { getByTestId, closePopover } = setup();
    fireEvent.click(getByTestId("pplMetricCancel"));
    expect(closePopover).toHaveBeenCalled();
  });
});
