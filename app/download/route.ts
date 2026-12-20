import { downloadResponse } from "../../lib/release";

export function GET(request: Request) {
  return downloadResponse(request);
}
