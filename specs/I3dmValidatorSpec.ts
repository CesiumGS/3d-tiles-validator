import fs from "fs";

import { ResourceResolvers } from "3d-tiles-tools";

import { ValidationContext } from "../src/validation/ValidationContext";
import { I3dmValidator } from "../src/tileFormats/I3dmValidator";

const fixtureDirectory = "specs/data/tilesets/tiles/i3dm/i3dmWithUri";
const fixtureData = fs.readFileSync(`${fixtureDirectory}/i3dmWithUri.i3dm`);

function withoutInstancesLength(input: Buffer): Buffer {
  const featureTableJsonByteLength = input.readUInt32LE(12);
  const jsonStart = 32;
  const jsonEnd = jsonStart + featureTableJsonByteLength;
  const featureTableJson = JSON.parse(
    input.subarray(jsonStart, jsonEnd).toString("utf8")
  );
  delete featureTableJson.INSTANCES_LENGTH;
  const jsonString = JSON.stringify(featureTableJson);
  const jsonByteLength = Buffer.byteLength(jsonString, "utf8");
  const paddedByteLength = jsonByteLength + ((8 - (jsonByteLength % 8)) % 8);
  const paddedJson = jsonString + " ".repeat(paddedByteLength - jsonByteLength);
  const newJson = Buffer.from(paddedJson, "utf8");
  const result = Buffer.concat([
    input.subarray(0, 32),
    newJson,
    input.subarray(jsonEnd),
  ]);
  result.writeUInt32LE(newJson.length, 12);
  result.writeUInt32LE(result.length, 8);
  return result;
}

describe("I3dmValidator", function () {
  it("accepts a valid I3DM tile", async function () {
    const resolver = ResourceResolvers.createFileResourceResolver(fixtureDirectory);
    const context = new ValidationContext(".", resolver);
    const validator = new I3dmValidator();
    expect(await validator.validateObject("test.i3dm", fixtureData, context)).toBeTrue();
  });

  it("rejects an I3DM tile without INSTANCES_LENGTH", async function () {
    const resolver = ResourceResolvers.createFileResourceResolver(fixtureDirectory);
    const context = new ValidationContext(".", resolver);
    const validator = new I3dmValidator();
    const input = withoutInstancesLength(fixtureData);
    expect(await validator.validateObject("test.i3dm", input, context)).toBeFalse();
  });
});
