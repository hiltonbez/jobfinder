// Starts the morning-brief clock when the server starts (Node.js only).
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.BRIEFS !== 'off') (await import('./brief-clock')).startBriefClock();
}
