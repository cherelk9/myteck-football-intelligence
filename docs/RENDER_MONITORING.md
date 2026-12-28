# Render service monitoring

The repository includes `scripts/monitor_render.py`, a dependency-free HTTP health checker.

## Configuration

Set `RENDER_HEALTH_URL` to the deployed service's public health endpoint, or pass it with `--url`.

Run one check:

```bash
python scripts/monitor_render.py --url https://YOUR-SERVICE.onrender.com/health
```

Repeat checks every 30 minutes:

```bash
python scripts/monitor_render.py --watch
```

The interval can be changed with `--interval` (minimum 60 seconds). Each check emits one JSON line with the timestamp, HTTP status, latency, and result. The script uses only Python's standard library.

## Important free-tier behavior

- This is monitoring, not a keep-alive guarantee.
- Do not run it as the web service's start command or from inside the same service it monitors. A sleeping service cannot reliably wake itself.
- A periodic external request can affect inactivity-based sleeping, but deliberately pinging every few minutes consumes the workspace's shared free instance hours. This script defaults to a 30-minute interval and does not promise to keep a service awake.
- The Myteck Football Intelligence Render project currently has no dedicated web service, so there is no live URL to configure yet.
- Once a web service and a real health endpoint exist, set the URL to that endpoint. Do not monitor a fabricated URL or use the homepage if a dedicated health route is available.

Monitoring does not replace application logs, deployment health checks, or Render's own metrics.
