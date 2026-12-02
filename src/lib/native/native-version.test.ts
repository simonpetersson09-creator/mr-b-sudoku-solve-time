import { describe, expect, it } from "vitest";
// @ts-expect-error plain ESM script without types
import { readNativeVersions } from "../../../scripts/native-version.mjs";

const gradle = (code: string, name: string) => `defaultConfig {\n        versionCode ${code}\n        versionName "${name}"\n}`;
const ios = (build: string, name: string, build2 = build, name2 = name) =>
  `CURRENT_PROJECT_VERSION = ${build};\nMARKETING_VERSION = ${name};\nCURRENT_PROJECT_VERSION = ${build2};\nMARKETING_VERSION = ${name2};`;

describe("native version verification", () => {
  it("accepts future releases without fixed numbers", () => {
    expect(readNativeVersions(gradle("7", "1.2.0"), ios("12", "1.2.0"))).toBe("Android 1.2.0 (7), iOS 1.2.0 (build 12)");
  });
  it("allows independent platform versions and builds", () => {
    expect(readNativeVersions(gradle("3", "1.0.2"), ios("9", "1.1.0"))).toBe("Android 1.0.2 (3), iOS 1.1.0 (build 9)");
  });
  it("rejects invalid Android numbers", () => {
    expect(() => readNativeVersions(gradle("0", "1.0.0"), ios("1", "1.0.0"))).toThrow(/versionCode/);
    expect(() => readNativeVersions(gradle("1", "1.0"), ios("1", "1.0"))).toThrow(/versionName/);
  });
  it("rejects invalid or mismatched iOS numbers", () => {
    expect(() => readNativeVersions(gradle("1", "1.0.0"), ios("x", "1.0.0"))).toThrow(/build/);
    expect(() => readNativeVersions(gradle("1", "1.0.0"), ios("2", "1.0.0", "3"))).toThrow(/differ/);
  });
});
