/** Converts lean Mongoose docs (ObjectId, Date, Buffer) into plain JSON-safe objects. */
export function serialize<T>(doc: unknown): T {
  return JSON.parse(
    JSON.stringify(doc, (key, value) => {
      if (key === "__v") return undefined;
      if (key === "_id" && value && typeof value === "object") return String(value);
      return value;
    }),
  ) as T;
}
