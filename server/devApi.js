import { loadEnv } from "vite";

/* Runs the functions of `api/` inside `npm run dev`, as Vercel does online. */
export function devApi() {
  return {
    name: "dev-api",
    apply: "serve",
    configureServer(server) {
      const env = loadEnv("development", server.config.root, "");
      for (const name of ["ADMIN_PASSWORD", "BREVO_API_KEY"]) if (env[name]) process.env[name] ??= env[name];
      server.middlewares.use(async (req, res, next) => {
        const route = /^\/api\/([a-z]+)(?:\?|$)/.exec(req.url)?.[1];
        if (!route) return next();
        try {
          const handler = (await server.ssrLoadModule(`/api/${route}.js`))[req.method];
          if (!handler) return res.writeHead(405).end();
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const response = await handler(new Request(`http://localhost${req.url}`, {
            method: req.method,
            headers: req.headers,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          }));
          res.writeHead(response.status, Object.fromEntries(response.headers));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
