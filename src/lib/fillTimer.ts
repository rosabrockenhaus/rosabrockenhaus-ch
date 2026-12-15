/**
 * Starts measuring how long the visitor takes to fill in a form; the returned function gives the
 * milliseconds since. Sent with the form: the server ignores forms sent faster than a person can
 * type (bots). Use as `const [elapsed] = useState(startFillTimer)`, so it starts once, in the browser.
 */
export function startFillTimer(): () => number {
  const start = Date.now()
  return () => Date.now() - start
}
