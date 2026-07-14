import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.drougri.app",
  appName: "Drougri",
  webDir: "www",
  server: {
    url: "https://ton-site.com",
    cleartext: false,
  },
};

export default config;