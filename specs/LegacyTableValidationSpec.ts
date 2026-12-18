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

describe("Legacy table validation", function () {
  it("rejects negative feature table byteOffsets", function () {
    const featureTableJson = {
      POSITION: { byteOffset: -4 },
      NORMAL: { byteOffset: 12 },
    };
    const featureTableBinary = Buffer.alloc(24);
    const messages = validateFeatureTable(
      featureTableJson,
      featureTableBinary,
      1,
      featureTableSemantics
    );
    expect(messages).toEqual([
      'Feature table binary property "POSITION" byteOffset must be a non-negative integer.',
    ]);
  });

  it("rejects non-integer feature table byteOffsets", function () {
    const featureTableJson = {
      POSITION: { byteOffset: 1.5 },
    };
    const featureTableBinary = Buffer.alloc(12);
    const messages = validateFeatureTable(
      featureTableJson,
      featureTableBinary,
      1,
      featureTableSemantics
    );
    expect(messages).toEqual([
      'Feature table binary property "POSITION" byteOffset must be a non-negative integer.',
    ]);
  });

  it("rejects negative batch table byteOffsets", function () {
    const batchTableJson = {
      a: {
        byteOffset: -1,
        componentType: "UNSIGNED_BYTE",
        type: "SCALAR",
      },
    };
    const batchTableBinary = Buffer.alloc(4);
    const messages = validateBatchTable(batchTableJson, batchTableBinary, 4);
    expect(messages).toEqual([
      'Batch table binary property "a" byteOffset must be a non-negative integer.',
    ]);
  });

  it("rejects non-integer batch table byteOffsets", function () {
    const batchTableJson = {
      a: {
        byteOffset: 0.5,
        componentType: "UNSIGNED_BYTE",
        type: "SCALAR",
      },
    };
    const batchTableBinary = Buffer.alloc(4);
    const messages = validateBatchTable(batchTableJson, batchTableBinary, 4);
    expect(messages).toEqual([
      'Batch table binary property "a" byteOffset must be a non-negative integer.',
    ]);
  });

  it("collects multiple feature table errors", function () {
    const featureTableJson = {
      POSITION: { byteOffset: -4 },
      NORMAL: { byteOffset: 20 },
      UNKNOWN: 1,
    };
    const featureTableBinary = Buffer.alloc(24);
    const messages = validateFeatureTable(
      featureTableJson,
      featureTableBinary,
      1,
      featureTableSemantics
    );
    expect(messages).toEqual([
      'Feature table binary property "POSITION" byteOffset must be a non-negative integer.',
      'Feature table binary property "NORMAL" exceeds feature table binary byte length.',
      'Invalid feature table property "UNKNOWN".',
    ]);
  });

  it("collects multiple batch table errors", function () {
    const batchTableJson = {
      a: {
        byteOffset: -1,
        componentType: "UNSIGNED_BYTE",
        type: "SCALAR",
      },
      b: {
        byteOffset: 0,
        componentType: "UNSIGNED_BYTE",
      },
      c: [1, 2],
    };
    const batchTableBinary = Buffer.alloc(4);
    const messages = validateBatchTable(batchTableJson, batchTableBinary, 4);
    expect(messages).toEqual([
      'Batch table binary property "a" byteOffset must be a non-negative integer.',
      'Batch table binary property "b" must have a type.',
      'Batch table property "c" array length must equal features length 4.',
    ]);
  });
});
