const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const AI_DIR = path.join(__dirname, "../../ai_service");

function runPythonInference(moduleName, functionName, payload) {
  return new Promise((resolve, reject) => {
    const script = `
import sys, json, os
sys.path.append(r"${AI_DIR}")
from inference.${moduleName} import ${moduleName}_instance

data = json.loads(sys.stdin.read())
result = ${moduleName}_instance.${functionName}(**data)
print(json.dumps(result))
`;

    const py = spawn("python", ["-c", script]);
    let output = "";
    let errorOutput = "";

    py.stdin.write(JSON.stringify(payload));
    py.stdin.end();

    py.stdout.on("data", (data) => {
      output += data.toString();
    });

    py.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    py.on("close", (code) => {
      if (code !== 0) {
        return reject(new Error(`Python AI process failed with code ${code}: ${errorOutput}`));
      }
      try {
        const parsed = JSON.parse(output.trim());
        resolve(parsed);
      } catch (err) {
        reject(new Error(`Failed to parse AI output: ${output} (${err.message})`));
      }
    });
  });
}

module.exports = {
  runPythonInference
};
