// Parses req.body / req.query with a zod schema; the parsed (trimmed,
// coerced, unknown-keys-stripped) value replaces the raw input.
export const body = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body ?? {});
  next();
};

export const query = (schema) => (req, res, next) => {
  req.validQuery = schema.parse(req.query ?? {});
  next();
};
