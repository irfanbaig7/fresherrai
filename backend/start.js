import { Worker } from "node:worker_threads";

if (!process.env.MONGODB_URL || !process.env.REDIS_URL) {
    throw new Error("MONGODB_URL and REDIS_URL are required to start the backend.");
}

const services = [
    { name: "auth", port: 6001, database: process.env.AUTH_DB_NAME || "user" },
    { name: "resume", port: 6002, database: "resume" },
    { name: "interview", port: 6003, database: "interview" },
    { name: "roadmap", port: 6004, database: "Roadmap" },
    { name: "billing", port: 6005, database: "Billing" },
];
const workers = new Set();
let shuttingDown = false;

function stop(exitCode) {
    if (shuttingDown) return;
    shuttingDown = true;
    process.exitCode = exitCode;
    for (const worker of workers) worker.terminate();
    setTimeout(() => process.exit(exitCode), 5000).unref();
}

function start(name, entryPoint, env) {
    const worker = new Worker(new URL(entryPoint, import.meta.url), {
        name,
        env: { ...process.env, ...env },
        resourceLimits: { maxYoungGenerationSizeMb: 8 },
    });
    workers.add(worker);
    worker.once("error", error => {
        console.error(`${name} service failed`, error.code ?? error.name);
        stop(1);
    });
    worker.once("exit", code => {
        workers.delete(worker);
        if (shuttingDown) return;
        console.error(`${name} service exited`, code);
        stop(1);
    });
}

process.once("SIGTERM", () => stop(0));
process.once("SIGINT", () => stop(0));

for (const { name, port, database } of services) {
    start(name, `./services/${name}/index.js`, {
        HOST: "127.0.0.1",
        PORT: String(port),
        MONGODB_DB_NAME: database,
    });
}

const upstreams = Object.fromEntries(services.map(({ name, port }) => [
    `${name.toUpperCase()}_SERVICE_URL`, `http://127.0.0.1:${port}`,
]));
start("gateway", "./gateway/index.js", { ...upstreams, PORT: process.env.PORT || "8000" });
