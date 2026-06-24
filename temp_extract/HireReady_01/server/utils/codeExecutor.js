const vm = require('vm');
const { NodeVM } = require('vm2');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * Executes JavaScript code safely using vm2.
 * @param {string} code - The source code submitted by the user.
 * @param {Array<{input:string, output:string, hidden:boolean}>} testCases
 * @param {number} timeoutMs - Execution timeout per test case.
 * @returns {Promise<Array<{caseId:number, passed:boolean, runtimeMs:number, memoryKb:number, error:string}>>}
 */
async function executeJavaScript(code, testCases, timeoutMs) {
  const results = [];
  const vm = new NodeVM({
    console: 'off',
    sandbox: {},
    timeout: timeoutMs,
    eval: false,
    wasm: false,
  });

  // Wrap user code in a function named `solution` if not already exported.
  const wrappedCode = `${code}\nmodule.exports = solution;`;
  let userFn;
  try {
    userFn = vm.run(wrappedCode, 'user_code.js');
  } catch (e) {
    // compilation error – mark all cases as failed with same error
    for (let i = 0; i < testCases.length; i++) {
      results.push({
        caseId: i + 1,
        passed: false,
        runtimeMs: 0,
        memoryKb: 0,
        error: `Compilation error: ${e.message}`,
      });
    }
    return results;
  }

  for (let i = 0; i < testCases.length; i++) {
    const { input, output } = testCases[i];
    const start = Date.now();
    let passed = false;
    let errMsg = '';
    try {
      // Assume input is JSON-parseable and the solution expects a single argument.
      const parsedInput = JSON.parse(input);
      const userResult = await Promise.resolve(userFn(parsedInput));
      const expected = JSON.parse(output);
      passed = JSON.stringify(userResult) === JSON.stringify(expected);
    } catch (e) {
      errMsg = e.message;
    }
    const duration = Date.now() - start;
    results.push({
      caseId: i + 1,
      passed,
      runtimeMs: duration,
      memoryKb: 0, // vm2 does not expose memory usage – placeholder for future.
      error: errMsg,
    });
  }
  return results;
}

/**
 * Executes Python code via a temporary file and `python3`.
 * For MVP this is a stub returning not‑supported error.
 */
async function executePython(/*code, testCases, timeoutMs*/) {
  return [];
}

/**
 * Executes Java code via `javac` and `java` – stub for MVP.
 */
async function executeJava(/*code, testCases, timeoutMs*/) {
  return [];
}

/**
 * Main dispatcher.
 * @param {{code:string, language:string, testCases:Array, timeoutMs:number}} params
 */
async function runCode({ code, language, testCases, timeoutMs }) {
  switch (language) {
    case 'javascript':
      return await executeJavaScript(code, testCases, timeoutMs);
    case 'python':
      // future implementation
      return await executePython();
    case 'java':
      // future implementation
      return await executeJava();
    default:
      throw new Error('Unsupported language');
  }
}

module.exports = { runCode };
