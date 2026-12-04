/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { EuiSmallButton, EuiFlexGroup, EuiFlexItem, EuiForm, EuiCompressedFormRow, EuiPanel, EuiCompressedFieldText, EuiSpacer, EuiText } from "@elastic/eui";
import { TRANSFORM_AGG_TYPE, TransformAggItem } from "../../../../../../../models/interfaces";
import { PPL_AGGREGATIONS, validatePplCall } from "../../../../utils/ppl";

interface PplMetricPanelProps {
  name: string;
  aggSelection: any;
  handleAggSelectionChange: (aggItem: TransformAggItem) => void;
  closePopover: () => void;
}

export default function PplMetricPanel({ name, aggSelection, handleAggSelectionChange, closePopover }: PplMetricPanelProps) {
  const [expression, setExpression] = useState(`sum(${name})`);
  const [metricName, setMetricName] = useState(`ppl_${name}`);
  const [error, setError] = useState<string | null>(null);

  const onOk = () => {
    const invalid = validatePplCall(expression);
    if (invalid) return setError(invalid);
    if (!metricName.trim()) return setError("A name is required.");
    const call = expression.trim();
    const aggItem: TransformAggItem = { type: TRANSFORM_AGG_TYPE.ppl, name: metricName.trim(), item: { ppl: call } };
    aggSelection[aggItem.name] = aggItem.item;
    handleAggSelectionChange(aggItem);
  };

  return (
    <EuiPanel style={{ width: 360 }}>
      <EuiForm>
        <EuiText size="xs">
          <p>One PPL aggregation call: {PPL_AGGREGATIONS.join(", ")}. Planned by the SQL plugin when the transform is saved.</p>
        </EuiText>
        <EuiSpacer size="s" />
        <EuiCompressedFormRow label="PPL expression" isInvalid={!!error} error={error}>
          <EuiCompressedFieldText
            data-test-subj="pplMetricExpression"
            value={expression}
            isInvalid={!!error}
            onChange={(e) => {
              setExpression(e.target.value);
              setError(null);
            }}
            placeholder="sum(bytes / 1024)"
          />
        </EuiCompressedFormRow>
        <EuiCompressedFormRow label="Name">
          <EuiCompressedFieldText data-test-subj="pplMetricName" value={metricName} onChange={(e) => setMetricName(e.target.value)} />
        </EuiCompressedFormRow>
        <EuiSpacer />
        <EuiFlexGroup justifyContent="flexEnd" gutterSize="m">
          <EuiFlexItem grow={false}>
            <EuiSmallButton data-test-subj="pplMetricCancel" fullWidth={false} onClick={() => closePopover()}>
              Cancel
            </EuiSmallButton>
          </EuiFlexItem>
          <EuiFlexItem grow={false}>
            <EuiSmallButton data-test-subj="pplMetricOk" fill fullWidth={false} onClick={onOk} style={{ minWidth: 55 }}>
              OK
            </EuiSmallButton>
          </EuiFlexItem>
        </EuiFlexGroup>
      </EuiForm>
    </EuiPanel>
  );
}
