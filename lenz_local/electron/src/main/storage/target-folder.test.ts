import assert from "node:assert/strict"
import { posix, win32 } from "node:path"
import test from "node:test"

import { refusalForTarget, targetRoot } from "./target-folder.ts"

const occupied = { baseDir: "/home/me/.lenz", dataRoot: "/home/me/.lenz", modelsRoot: "/home/me/.lenz" }

test("the app makes its own folder, so a move never mixes with the user's files", () => {
  assert.equal(targetRoot("models", "/mnt/big", false, posix), "/mnt/big/LenzResearch-Models")
  assert.equal(targetRoot("data", "/mnt/big", false, posix), "/mnt/big/LenzResearch-Data")
})

test("picking the app's own folder, or one already marked, uses it as it is", () => {
  assert.equal(targetRoot("models", "/mnt/big/LenzResearch-Models", false, posix), "/mnt/big/LenzResearch-Models")
  assert.equal(targetRoot("models", "/mnt/big/old-name", true, posix), "/mnt/big/old-name")
})

test("a drive's root on Windows takes the subfolder too", () => {
  assert.equal(targetRoot("models", "D:\\", false, win32), "D:\\LenzResearch-Models")
})

test("a folder inside the current data folder is refused: the move would copy into itself", () => {
  const refusal = refusalForTarget({
    kind: "models",
    root: "/home/me/.lenz/sub/LenzResearch-Models",
    ...occupied,
    appFolder: "/opt/LenzResearch",
    paths: posix,
  })
  assert.equal(refusal, "inside_current")
})

test("a folder inside the app is refused: an update would delete it", () => {
  const refusal = refusalForTarget({
    kind: "models",
    root: "/opt/LenzResearch/resources/LenzResearch-Models",
    ...occupied,
    appFolder: "/opt/LenzResearch",
    paths: posix,
  })
  assert.equal(refusal, "inside_app")
})

test("the folder it already uses is not a move", () => {
  const refusal = refusalForTarget({
    kind: "models",
    root: "/mnt/big/LenzResearch-Models",
    baseDir: "/home/me/.lenz",
    dataRoot: "/home/me/.lenz",
    modelsRoot: "/mnt/big/LenzResearch-Models",
    appFolder: "/opt/LenzResearch",
    paths: posix,
  })
  assert.equal(refusal, "same_folder")
})

test("a sibling with a shared prefix is a different folder", () => {
  const refusal = refusalForTarget({
    kind: "models",
    root: "/home/me/.lenz-other/LenzResearch-Models",
    ...occupied,
    appFolder: "/opt/LenzResearch",
    paths: posix,
  })
  assert.equal(refusal, null)
})

test("Windows paths compare without regard to case", () => {
  const refusal = refusalForTarget({
    kind: "models",
    root: "c:\\USERS\\me\\.LENZ\\sub\\LenzResearch-Models",
    baseDir: "C:\\Users\\me\\.lenz",
    dataRoot: "C:\\Users\\me\\.lenz",
    modelsRoot: "C:\\Users\\me\\.lenz",
    appFolder: "C:\\Program Files\\LenzResearch",
    paths: win32,
  })
  assert.equal(refusal, "inside_current")
})

test("a network share is refused for the data folder, whose databases need local locks", () => {
  const base = { baseDir: "C:\\s", dataRoot: "C:\\s", modelsRoot: "C:\\s", appFolder: "C:\\a", paths: win32 }
  assert.equal(refusalForTarget({ ...base, kind: "data", root: "\\\\nas\\share\\LenzResearch-Data" }), "network_drive")
  assert.equal(refusalForTarget({ ...base, kind: "models", root: "\\\\nas\\share\\LenzResearch-Models" }), null)
})
