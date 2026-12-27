const messages = {
  refusal: "The writer declined this request. Try different wording.",
  truncated: "The response was too long. Try a shorter paper.",
  schema: "The writer sent an incomplete answer. Please try again.",
  rate: "The writer is busy. Try again in a few minutes.",
  timeout: "Writing took too long. Try a shorter paper.",
  unavailable: "The writer is unavailable. Try again later.",
  sample: "This example has no second version, as papers are samples for now. Edit the question yourself, or choose another example.",
  limit: "Paper writing is paused. Try again later.",
};

export class WriterError extends Error {
  constructor(readonly kind: keyof typeof messages, readonly malformed = false) {
    super(messages[kind]);
  }
}
