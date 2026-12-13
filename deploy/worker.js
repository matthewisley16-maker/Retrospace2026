// Serves the built RetroSpace copy as static files from Workers Assets.
// spa: true in the manifest sends unknown paths to index.html, so client-side
// routes like /u/handle or /themes/<id> load without a 404.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
