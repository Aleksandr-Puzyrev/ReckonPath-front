import { ApiError } from "./api-error";
import { readData } from "./read-data";

describe("readData", () => {
  test("returns the data of a successful response", () => {
    expect(readData({ data: { a: 1 }, response: new Response(null, { status: 200 }) })).toEqual({
      a: 1,
    });
  });

  test("keeps the status, error code and request ID of a failed response", () => {
    const read = () =>
      readData({
        error: { error: { code: "not_found" } },
        response: new Response(null, { status: 404, headers: { "X-Request-Id": "catalog-8f2a" } }),
      });

    expect(read).toThrow(ApiError);
    expect(read).toThrow(
      expect.objectContaining({ status: 404, code: "not_found", requestId: "catalog-8f2a" }),
    );
  });
});
