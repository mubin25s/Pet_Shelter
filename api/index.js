import app, { ensureConnected } from '../server/index.js';

export default async function handler(req, res) {
  await ensureConnected();
  return app(req, res);
}
