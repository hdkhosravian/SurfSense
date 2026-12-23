import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import ts from "typescript";
import accepted from "./api-fields.json";

// The API refuses a request with one unknown field. This test reads every v2Client call in the interface and
// compares the fields it sends with api-fields.json, which the backend's own test keeps up to date.

const root = path.resolve(import.meta.dirname, "..");
const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile).config,
  ts.sys,
  root
);
const program = ts.createProgram(
  config.fileNames.filter((file) => !file.includes(".next")),
  { ...config.options, noEmit: true }
);
const checker = program.getTypeChecker();
const fieldsByRoute = new Map(
  Object.entries(accepted).map(([route, fields]) => [route.replace(/\{[^}]+\}/g, "{}"), new Set<string>(fields)])
);

function visit(node: ts.Node, each: (node: ts.Node) => void) {
  each(node);
  ts.forEachChild(node, (child) => visit(child, each));
}

function property(object: ts.ObjectLiteralExpression, name: string): ts.Node | undefined {
  const found = object.properties.find((p) => p.name?.getText() === name);
  return found && ts.isPropertyAssignment(found) ? found.initializer : found?.name;
}

/** For each client method: its route, and the body it sends or the number of the argument it passes on as the body. */
function clientMethods() {
  const methods = new Map<string, { route: string; body: ts.Node; argument: number }>();
  const client = program.getSourceFile(path.join(root, "lib/v2-client.ts"));
  assert.ok(client);
  visit(client, (node) => {
    if (!ts.isPropertyAssignment(node) || !ts.isArrowFunction(node.initializer)) return;
    const { parameters, body: code } = node.initializer;
    visit(code, (call) => {
      if (!ts.isCallExpression(call) || !/^v2(Fetch|StreamSse)$/.test(call.expression.getText())) return;
      const [address, options] = call.arguments;
      if (!options || !ts.isObjectLiteralExpression(options)) return;
      const body = property(options, "body");
      if (!body) return;
      const method = property(options, "method")?.getText().replace(/"/g, "");
      const route = `${method} ${address.getText().slice(1, -1).replace(/\$\{[^}]*\}/g, "{}")}`;
      const argument = parameters.findIndex((p) => p.name.getText() === body.getText());
      methods.set(node.name.getText(), { route, body, argument });
    });
  });
  return methods;
}

test("every request the interface sends uses only fields that the API accepts", () => {
  const methods = clientMethods();
  const problems: string[] = [];
  const check = (route: string, body: ts.Node) => {
    const fields = fieldsByRoute.get(route);
    if (!fields) return void problems.push(`${route}: no such route with a request body`);
    for (const { name } of checker.getTypeAtLocation(body).getProperties()) {
      if (!fields.has(name)) {
        const file = body.getSourceFile();
        const line = file.getLineAndCharacterOfPosition(body.getStart()).line + 1;
        problems.push(`${path.relative(root, file.fileName)}:${line} sends "${name}" to ${route}`);
      }
    }
  };
  let calls = 0;
  for (const { route, body, argument } of methods.values()) if (argument < 0) check(route, body);
  for (const file of program.getSourceFiles()) {
    if (file.isDeclarationFile || file.fileName.endsWith(".test.ts")) continue;
    visit(file, (node) => {
      if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return;
      if (node.expression.expression.getText() !== "v2Client") return;
      const method = methods.get(node.expression.name.text);
      if (!method || method.argument < 0) return;
      calls += 1;
      check(method.route, node.arguments[method.argument]);
    });
  }
  assert.ok(methods.size > 30 && calls > 20, `found only ${methods.size} methods and ${calls} calls`);
  assert.deepEqual(problems, []);
});
