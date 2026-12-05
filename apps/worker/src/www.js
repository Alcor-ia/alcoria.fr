// www.alcoria.fr -> https://alcoria.fr, same path and query (301). Its own tiny Worker (wrangler.www.jsonc),
// because the main Worker serves static assets before any code runs and cannot redirect by host name.
export default {
  fetch(req) {
    const url = new URL(req.url);
    url.protocol = 'https:';
    url.hostname = 'alcoria.fr';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  },
};
