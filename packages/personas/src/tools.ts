/** Tool definitions the persona LLM can call. Executed by the Media Streams handler. */
export type ToolCall =
  | { name: "send_sms"; args: { to: string; body: string } }
  | { name: "call_family"; args: { to: string; summary: string } }
  | { name: "request_transfer"; args: { reason: string } }
  | { name: "end_call"; args: { reason: string } }
  | { name: "log_scam_signal"; args: { signal_type: string; payload: Record<string, unknown> } };

export const TOOL_SCHEMAS = [
  { type: "function", function: { name: "send_sms", description: "Send an SMS summary to the user.",
    parameters: { type: "object", properties: { to: { type: "string" }, body: { type: "string" } }, required: ["to", "body"] } } },
  { type: "function", function: { name: "call_family", description: "Outbound-call the family contact with a spoken summary.",
    parameters: { type: "object", properties: { to: { type: "string" }, summary: { type: "string" } }, required: ["to", "summary"] } } },
  { type: "function", function: { name: "request_transfer", description: "Warm-transfer to a human volunteer.",
    parameters: { type: "object", properties: { reason: { type: "string" } }, required: ["reason"] } } },
  { type: "function", function: { name: "end_call", description: "End the call gracefully.",
    parameters: { type: "object", properties: { reason: { type: "string" } }, required: ["reason"] } } },
  { type: "function", function: { name: "log_scam_signal", description: "Append a classified scam signal to the record.",
    parameters: { type: "object", properties: { signal_type: { type: "string" }, payload: { type: "object" } }, required: ["signal_type", "payload"] } } },
];
