# API contract

Status: proposed v1 contract; no endpoints are implemented. JSON uses camelCase. Development API origin is `http://localhost:8000`; frontend origin is `http://localhost:5173`.

## Common behavior

Server generates a request ID for every request and returns `X-Request-Id`. Body `requestId` matches it. API Gateway IDs may be logged separately. JSON responses use `Content-Type: application/json` and `Cache-Control: no-store`. Reject unsupported methods with 405 and an Allow header. Unmatched paths return 404.

CORS allows only configured frontend origins, GET/POST/OPTIONS, and Content-Type. Expose X-Request-Id and Retry-After to the browser. OPTIONS does not consume quota. Do not enable credentialed CORS for V1. Gateway-generated errors must also have appropriate CORS configuration and need separate deployment tests; errors occurring before Lambda may use gateway-specific shapes.

## GET /api/v1/health

Liveness response, HTTP 200:

```json
{"requestId":"server-generated-uuid","status":"ok","service":"portfolio-api"}
```

No model inference, quota charge, or dependency probe. This endpoint confirms the handler is reachable, not that all dependencies are healthy. Keep deployment details and secrets out of its response.

## POST /api/v1/chat

Request Content-Type must be application/json. No streaming or server-side conversation persistence in V1.

```json
{
  "sessionId": "4c4fa9b4-20df-4ce5-a8d3-ceba44977f42",
  "message": "What architecture decisions are documented?",
  "history": [
    {"role":"user","content":"Which projects can I explore?"},
    {"role":"assistant","content":"I can help you explore the approved project descriptions."}
  ]
}
```

| Field | Validation |
| --- | --- |
| sessionId | Required valid UUID; continuity hint only, never an identity or quota key |
| message | Required string; trim outer whitespace; 1–2,000 characters afterwards |
| history | Required array; may be empty; at most 10 entries; user/assistant roles only |
| history[].content | Nonempty string, at most 2,000 characters; total history at most 8,000 characters |

Reject unknown fields and coercion from non-string values. Maximum request body is 32 KiB measured before JSON parsing; handle encoded Lambda bodies safely. Reject malformed JSON and system/tool roles. History excludes the current message and remains untrusted; no alternation guarantee is required. Apply server-side context/token limits before inference.

HTTP 200 response (illustrative IDs and prose, not actual owner content):

```json
{
  "requestId": "7b040fd6-ccae-47eb-af0b-09670035aeac",
  "sessionId": "4c4fa9b4-20df-4ce5-a8d3-ceba44977f42",
  "answer": "The approved case study describes its architecture decisions.",
  "sources": [
    {"id":"project-example-architecture","title":"Example architecture","url":"/projects/example#architecture"}
  ],
  "suggestedProjects": [
    {"id":"example","title":"Example project","url":"/projects/example"}
  ]
}
```

`answer` is a nonempty string, capped at 8,000 characters in addition to inference token limits. `sources` contains at most 6 distinct approved references; `suggestedProjects` contains at most 3 distinct approved projects. IDs, titles, and public URLs come from the manifest, with a maximum 200-character title and 2,048-character URL. Unknown or unsafe references are never echoed. Arrays may be empty for greetings or honest unsupported-answer responses. A factual portfolio answer must resolve to approved supporting sources or be replaced with a limitation. `sessionId` echoes the validated request value.

## Error envelope

```json
{
  "requestId":"7b040fd6-ccae-47eb-af0b-09670035aeac",
  "error": {
    "code":"RATE_LIMITED",
    "message":"Chat request limit reached. Please try again later.",
    "retryAfterSeconds":60
  }
}
```

`retryAfterSeconds` is present only when a meaningful retry delay is available; it matches the integer Retry-After header for 429. Never expose stack traces, prompts, credentials, visitor keys, or raw dependency exceptions.

| HTTP | Code | Meaning |
| --- | --- | --- |
| 400 | INVALID_JSON | Malformed request JSON |
| 404 | NOT_FOUND | Unknown route |
| 405 | METHOD_NOT_ALLOWED | Unsupported route method |
| 413 | PAYLOAD_TOO_LARGE | Request body exceeds limit |
| 415 | UNSUPPORTED_MEDIA_TYPE | Request is not JSON |
| 422 | VALIDATION_ERROR | Request schema or field limits invalid |
| 429 | RATE_LIMITED | One or more application quota windows exhausted |
| 502 | INVALID_MODEL_RESPONSE | Model response cannot be safely validated |
| 503 | DEPENDENCY_UNAVAILABLE | Quota, content, or inference dependency unavailable, or AI disabled |
| 504 | UPSTREAM_TIMEOUT | Application deadline exceeded while awaiting a dependency |
| 500 | INTERNAL_ERROR | Unexpected server failure |

For 429 choose the latest reset among the exhausted windows so retry is not suggested while another known quota still blocks admission. Invalid requests do not consume quota. Valid admitted requests consume all three counters even if inference later fails. New browser submissions can consume quota again; automatic POST retries are disabled. API-level throttling and upstream failures may occur before this application contract and must be handled generically by the frontend.
