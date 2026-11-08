import assert from "node:assert/strict";
import { test } from "node:test";
import { hasHumanCommentAfterLabel } from "./sweep-comments.ts";

test("finds human activity on a later comments page", async () => {
  const requests: string[] = [];
  const request = async <T>(endpoint: string): Promise<T> => {
    requests.push(endpoint);
    const comments = endpoint.endsWith("page=1")
      ? Array.from({ length: 100 }, () => ({ user: { type: "Bot" } }))
      : [{ user: { type: "User" } }];
    return comments as T;
  };

  const found = await hasHumanCommentAfterLabel(
    request,
    "/repos/example/project/issues/1/comments",
    new Date("2026-02-17T12:34:56.000Z")
  );

  assert.equal(found, true);
  assert.equal(requests.length, 2);
  assert.match(requests[0], /since=2026-02-17T12%3A34%3A56\.000Z/);
  assert.match(requests[1], /page=2$/);
});

test("returns false after all pages contain only bot comments", async () => {
  let calls = 0;
  const request = async <T>(_endpoint: string): Promise<T> => {
    calls++;
    const comments = calls === 1
      ? Array.from({ length: 100 }, () => ({ user: { type: "Bot" } }))
      : [{ user: { type: "Bot" } }];
    return comments as T;
  };

  const found = await hasHumanCommentAfterLabel(
    request,
    "/repos/example/project/issues/1/comments",
    new Date("2026-02-17T12:34:56.000Z")
  );

  assert.equal(found, false);
  assert.equal(calls, 2);
});

test("stops requesting pages as soon as human activity is found", async () => {
  let calls = 0;
  const request = async <T>(_endpoint: string): Promise<T> => {
    calls++;
    const comments = Array.from({ length: 100 }, () => ({ user: { type: "User" } }));
    return comments as T;
  };

  const found = await hasHumanCommentAfterLabel(
    request,
    "/repos/example/project/issues/1/comments",
    new Date("2026-02-17T12:34:56.000Z")
  );

  assert.equal(found, true);
  assert.equal(calls, 1);
});
