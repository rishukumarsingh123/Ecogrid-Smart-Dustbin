const { app, startServer } = require("./server");
const { runTests } = require("./test_suite");
const mongoose = require("mongoose");

async function main() {
  console.log("[*] Starting EcoGrid server for verification testing...");
  
  // Connect and start listening
  await startServer();
  
  // Wait 1 second for listeners to settle
  await new Promise((r) => setTimeout(r, 1000));
  
  try {
    await runTests();
    console.log("[+] Verification testing completed successfully.");
    process.exit(0);
  } catch (err) {
    console.error("[!] Verification testing failed:", err);
    process.exit(1);
  }
}

main();
