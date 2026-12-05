import { defineConfig } from "vite";
import mkcert from "vite-plugin-mkcert";
import react from "@vitejs/plugin-react";
import { env } from "process";

export default defineConfig({
  plugins: [react(), mkcert()],
  base: "/fitmino-ui/",
  server: {
    watch: { ignored: ["!**/node_modules/**"] },
    open: "/",
    // https: {
    //   key: fs.readFileSync(path.resolve(__dirname + "/src/cert", "cert.key")),
    //   cert: fs.readFileSync(path.resolve(__dirname + "/src/cert", "cert.crt")),
    // },
    proxy: {
      "^/api": {
        // target: "",
        target: "https://localhost:7001",
        secure: false,
      },
    },
    port: 5174,
  },
});
