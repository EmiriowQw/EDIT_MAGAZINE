import { randomBytes, scryptSync } from "node:crypto";
import { readFile, rename, unlink, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const { stdin, stdout } = process;
if (!stdin.isTTY || !stdout.isTTY) {
  console.error("Откройте команду в интерактивном терминале.");
  process.exit(1);
}

let hidden = false;
const output = new Writable({
  write(chunk, encoding, callback) {
    if (hidden) callback();
    else stdout.write(chunk, encoding, callback);
  },
});
const prompt = createInterface({ input: stdin, output, terminal: true, historySize: 0 });
const path = new URL("../.env.local", import.meta.url);

try {
  const email = (await prompt.question("Почта владельца: ")).trim().toLowerCase();
  if (
    email.length > 254 ||
    !/^[a-z0-9.!#%&'*+_=?^\x60{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)
  ) {
    throw new Error("Введите корректный email.");
  }
  stdout.write("Пароль владельца (от 12 до 256 символов, скрыт): ");
  hidden = true;
  const password = await prompt.question("");
  stdout.write("\nПовторите пароль: ");
  const confirmation = await prompt.question("");
  stdout.write("\n");
  hidden = false;
  if (password.length < 12 || password.length > 256 || password !== confirmation) {
    throw new Error("Пароли должны совпадать. Длина пароля — от 12 до 256 символов.");
  }

  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  const old = await readFile(path, "utf8").catch((error) => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  const preserved = old
    .replace(/^[ \t]*(?:export\s+)?ADMIN_(?:EMAIL|PASSWORD_HASH)\s*=.*(?:\r?\n|$)/gm, "")
    .trimEnd();
  const config = `${preserved ? preserved + "\n" : ""}ADMIN_EMAIL=${JSON.stringify(email)}\nADMIN_PASSWORD_HASH=${salt.toString("hex")}:${hash.toString("hex")}\n`;
  const temp = new URL(`../.env.local.${randomBytes(8).toString("hex")}.tmp`, import.meta.url);
  await writeFile(temp, config, { mode: 0o600, flag: "wx" });
  try {
    await rename(temp, path);
  } finally {
    await unlink(temp).catch((error) => {
      if (error.code !== "ENOENT") throw error;
    });
  }
  stdout.write("Аккаунт настроен. Перезапустите сайт и откройте /admin.\n");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Ошибка настройки аккаунта.");
  process.exitCode = 1;
} finally {
  prompt.close();
}
