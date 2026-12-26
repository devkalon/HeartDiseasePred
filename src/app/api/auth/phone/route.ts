export function POST() {
  return Response.json({ error: "This sign-in method is unavailable. Sign in using the login page." }, { status: 410 });
}
