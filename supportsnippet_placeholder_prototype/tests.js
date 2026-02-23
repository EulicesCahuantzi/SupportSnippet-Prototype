import { extractPlaceholders, compileTemplate, validateValues } from "./core.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function testExtract() {
  const t = "Hi {{name}}, case {{caseId}}. Again {{name}}.";
  const keys = extractPlaceholders(t).sort();
  assert(keys.join(",") === "caseId,name", "extractPlaceholders should return unique keys");
}

function testValidateRequired() {
  const defs = [{key:"name", required:true}, {key:"optional", required:false}];
  const vals = { name: "  " };
  const res = validateValues(defs, vals);
  assert(res.ok === false, "validateValues should fail when required value missing");
  assert(res.missing[0] === "name", "validateValues should report missing key");
}

function testCompile() {
  const t = "Hello {{name}}!";
  const out = compileTemplate(t, { name: "Eulices" });
  assert(out === "Hello Eulices!", "compileTemplate should replace placeholder");
}

function run() {
  const tests = [testExtract, testValidateRequired, testCompile];
  for (const t of tests) t();
  console.log("All tests passed:", tests.length);
}

run();
