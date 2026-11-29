// Liga a API (porta 4000) e o site (porta 3000) juntos, num único comando: npm run dev
// Sem a API ligada, o pedido não é enviado (o site mostra "sistema fora do ar").
const { spawn } = require("child_process");

const isWin = process.platform === "win32";
const npm = isWin ? "npm.cmd" : "npm";
const procs = [];

function run(name, args, env = {}) {
    const child = spawn(npm, args, { stdio: "inherit", env: { ...process.env, ...env }, shell: isWin });
    child.on("exit", (code) => {
        if (!shuttingDown) {
            console.error(`\n[${name}] parou (código ${code}). Encerrando tudo.`);
            shutdown(code || 1);
        }
    });
    procs.push(child);
}

let shuttingDown = false;
function shutdown(code = 0) {
    shuttingDown = true;
    procs.forEach((p) => { try { p.kill("SIGTERM"); } catch { /* já encerrou */ } });
    setTimeout(() => process.exit(code), 300);
}
process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

console.log("Ligando a API da loja (http://localhost:4000) e o site (http://localhost:3000)...");
run("api", ["run", "server"]);
// Dá 2 s de vantagem para a API subir antes do site começar a receber pedidos.
setTimeout(() => run("site", ["start"], { BROWSER: "none" }), 2000);
