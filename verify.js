'use strict';
// Each record contains a film title, source URL and credited deck names.
function verifyMovie(input, left, right) {
  const key = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const title = key(input);
  if (!title) return null;
  for (const [film, source, credits, aliases] of verifyMovie.records) {
    if (![film, ...aliases].some(name => key(name) === title)) continue;
    const has = person => credits.some(name => name.toLowerCase() === person.toLowerCase());
    if (has(left) && has(right)) return {film, source};
  }
  return null;
}
if (typeof module !== 'undefined') {
  verifyMovie.records = require('./films.json');
  module.exports = verifyMovie;
}
