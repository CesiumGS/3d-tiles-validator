import { validateFeatureTable } from "../src/tileFormats/legacy/validateFeatureTable";
import { validateBatchTable } from "../src/tileFormats/legacy/validateBatchTable";

const featureTableSemantics = {
  POSITION: {
    global: false,
    type: "VEC3",
    componentType: "FLOAT",
  },
  NORMAL: {
    global: false,
    type: "VEC3",
    componentType: "FLOAT",
  },
};

describe("Binary table overlap validation", function () {
  it("accepts non-overlapping feature table binary properties", function () {
    const featureTableJson = {
      POSITION: { byteOffset: 0 },
      NORMAL: { byteOffset: 12 },
    };
    const featureTableBinary = Buffer.alloc(24);
    const message = validateFeatureTable(
      featureTableJson,
      featureTableBinary,
      1,
      featureTableSemantics
    );
    expect(message).toBeUndefined();
  });

  it("rejects overlapping feature table binary properties", function () {
    const featureTableJson = {
      POSITION: { byteOffset: 0 },
      NORMAL: { byteOffset: 8 },
    };
    const featureTableBinary = Buffer.alloc(24);
    const message = validateFeatureTable(
      featureTableJson,
      featureTableBinary,
      1,
      featureTableSemantics
    );
    expect(message).toEqual(
      'Feature table binary property "NORMAL" overlaps with "POSITION".'
    );
  });

  it("accepts non-overlapping batch table binary properties", function () {
    const batchTableJson = {
      a: { byteOffset: 0, componentType: "UNSIGNED_BYTE", type: "SCALAR" },
      b: { byteOffset: 4, componentType: "UNSIGNED_BYTE", type: "SCALAR" },
    };
    const batchTableBinary = Buffer.alloc(8);
    const message = validateBatchTable(batchTableJson, batchTableBinary, 4);
    expect(message).toBeUndefined();
  });

  it("rejects overlapping batch table binary properties", function () {
    const batchTableJson = {
      a: { byteOffset: 0, componentType: "UNSIGNED_BYTE", type: "SCALAR" },
      b: { byteOffset: 2, componentType: "UNSIGNED_BYTE", type: "SCALAR" },
    };
    const batchTableBinary = Buffer.alloc(8);
    const message = validateBatchTable(batchTableJson, batchTableBinary, 4);
    expect(message).toEqual(
      'Batch table binary property "b" overlaps with "a".'
    );
  });
});
