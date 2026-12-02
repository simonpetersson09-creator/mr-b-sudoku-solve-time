// Validates native app versions from current platform configuration; no fixed release numbers.
export function readNativeVersions(gradle, ios) {
  const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
  const build = /^[1-9]\d{0,9}$/;
  const codes = [...gradle.matchAll(/^\s*versionCode\s+(\S+)\s*$/gm)].map((m) => m[1]);
  const names = [...gradle.matchAll(/^\s*versionName\s+"([^"]*)"\s*$/gm)].map((m) => m[1]);
  if (codes.length !== 1 || names.length !== 1) throw new Error("Android must declare exactly one versionCode and versionName");
  const [androidCode] = codes, [androidName] = names;
  if (!build.test(androidCode) || Number(androidCode) > 2100000000) throw new Error(`Invalid Android versionCode: ${androidCode}`);
  if (!semver.test(androidName)) throw new Error(`Invalid Android versionName: ${androidName}`);
  const iosBuilds = [...ios.matchAll(/CURRENT_PROJECT_VERSION = ([^;]+);/g)].map((m) => m[1].trim());
  const iosNames = [...ios.matchAll(/MARKETING_VERSION = ([^;]+);/g)].map((m) => m[1].trim());
  if (iosBuilds.length !== 2 || iosNames.length !== 2) throw new Error("iOS Debug and Release must both declare a build and marketing version");
  if (new Set(iosBuilds).size !== 1 || new Set(iosNames).size !== 1) throw new Error("iOS Debug and Release versions differ");
  const [iosBuild] = iosBuilds, [iosName] = iosNames;
  if (!build.test(iosBuild)) throw new Error(`Invalid iOS build number: ${iosBuild}`);
  if (!semver.test(iosName)) throw new Error(`Invalid iOS marketing version: ${iosName}`);
  if (iosName !== androidName) throw new Error(`App version differs between Android (${androidName}) and iOS (${iosName})`);
  return `Android ${androidName} (${androidCode}), iOS ${iosName} (build ${iosBuild})`;
}
